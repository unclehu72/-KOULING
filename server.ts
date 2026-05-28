/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

interface MessageItem {
  id: string;
  senderId: string;
  payload: string;
  iv: string;
  timestamp: number;
  burnAfterRead: boolean;
  burnDelay?: number;
  burnTriggeredAt?: number;
}

interface SharedNote {
  encryptedContent: string;
  iv: string;
  lastUpdated: number;
  updatedBy: string;
}

interface SpaceState {
  spaceId: string;
  messages: MessageItem[];
  sharedNote?: SharedNote;
  wipeHash?: string; // Derived hash of the passcode, stored to authorize wipe requests
  lastActive: number;
  status?: 'active' | 'wiped';
}

// Global in-memory storage for encrypted spaces.
// In-memory ensures maximum privacy since no persistent files remain on the server,
// acting as a secure RAM-only buffer.
const spaces: Record<string, SpaceState> = {};

// Background routine to prune vacant/idle spaces and expired burned messages
setInterval(() => {
  const now = Date.now();
  for (const spaceId in spaces) {
    const space = spaces[spaceId];
    
    // 1. Delete messages whose countdown timers have expired
    const originalCount = space.messages.length;
    space.messages = space.messages.filter(msg => {
      if (msg.burnAfterRead && msg.burnDelay && msg.burnTriggeredAt) {
        const elapsed = now - msg.burnTriggeredAt;
        return elapsed < (msg.burnDelay * 1000);
      }
      return true;
    });

    if (space.messages.length !== originalCount) {
      space.lastActive = now;
    }

    // 2. Prune entirely inactive spaces (idle for empty spaces over 12 hours)
    if (now - space.lastActive > 12 * 60 * 60 * 1000) {
      delete spaces[spaceId];
    }
  }
}, 3000); // Check every 3 seconds for precise message burning

async function bootstrapServer() {
  const app = express();
  const PORT = 3000;

  // Custom limit of 15MB to allow E2E encrypted photos to transfer smooth
  app.use(express.json({ limit: "15mb" }));
  app.use(express.urlencoded({ limit: "15mb", extended: true }));

  // API Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "all-systems-operational", uptime: process.uptime() });
  });

  // REST endpoints for [口令] Spaces
  
  // 1. Join / Initialize an anonymous private chat room
  app.post("/api/space/join", (req, res) => {
    const { spaceId, wipeHash } = req.body;
    if (!spaceId) {
      return res.status(400).json({ error: "spaceId is required" });
    }

    if (!spaces[spaceId]) {
      spaces[spaceId] = {
        spaceId,
        messages: [],
        wipeHash: wipeHash || "",
        lastActive: Date.now()
      };
    } else {
      // If the space exists but has no wipeHash stored, store it now
      if (!spaces[spaceId].wipeHash && wipeHash) {
        spaces[spaceId].wipeHash = wipeHash;
      }
    }

    const space = spaces[spaceId];
    space.lastActive = Date.now();

    // Clean up any finished countdown timers immediately
    const now = Date.now();
    space.messages = space.messages.filter(msg => {
      if (msg.burnAfterRead && msg.burnDelay && msg.burnTriggeredAt) {
        const elapsed = now - msg.burnTriggeredAt;
        return elapsed < (msg.burnDelay * 1000);
      }
      return true;
    });

    res.json({
      success: true,
      spaceId: space.spaceId,
      messages: space.messages,
      sharedNote: space.sharedNote || null
    });
  });

  // 2. Fetch and synchronize encrypted message feed
  app.get("/api/space/:spaceId/messages", (req, res) => {
    const { spaceId } = req.params;
    const space = spaces[spaceId];
    if (!space) {
      return res.json({ messages: [], sharedNote: null });
    }

    space.lastActive = Date.now();
    const now = Date.now();

    // Prune messages whose timers expired before sending response
    space.messages = space.messages.filter(msg => {
      if (msg.burnAfterRead && msg.burnDelay && msg.burnTriggeredAt) {
        const elapsed = now - msg.burnTriggeredAt;
        return elapsed < (msg.burnDelay * 1000);
      }
      return true;
    });

    res.json({
      messages: space.messages,
      sharedNote: space.sharedNote || null
    });
  });

  // 3. Post a message to the code space (E2E Encrypted payload)
  app.post("/api/space/:spaceId/message", (req, res) => {
    const { spaceId } = req.params;
    const { id, senderId, payload, iv, burnAfterRead, burnDelay } = req.body;

    if (!spaceId || !payload || !iv || !senderId) {
      return res.status(400).json({ error: "Invalid dynamic message payload" });
    }

    if (!spaces[spaceId]) {
      return res.status(404).json({ error: "口令空间未初始化" });
    }

    const space = spaces[spaceId];
    space.lastActive = Date.now();

    const newMessage: MessageItem = {
      id,
      senderId,
      payload,
      iv,
      timestamp: Date.now(),
      burnAfterRead: !!burnAfterRead,
      burnDelay: burnDelay ? parseInt(burnDelay, 10) : undefined
    };

    // Prevent duplicated inserts
    if (!space.messages.some(m => m.id === id)) {
      space.messages.push(newMessage);
    }

    res.json({ success: true, message: newMessage });
  });

  // 4. Trigger countdown sequence for a self-destruct message
  // Emitted by a reader when a timed-burn message is first decrypted/displayed.
  app.post("/api/space/:spaceId/burn-trigger", (req, res) => {
    const { spaceId } = req.params;
    const { messageId, burnTriggeredAt } = req.body;

    const space = spaces[spaceId];
    if (!space) return res.status(404).json({ error: "Space not found" });

    space.lastActive = Date.now();
    const msg = space.messages.find(m => m.id === messageId);
    
    if (msg && msg.burnAfterRead && msg.burnDelay) {
      // Set the start time if not already marked. This ensures both desktop & mobile
      // display the exact same timer synced in real-time.
      if (!msg.burnTriggeredAt) {
        msg.burnTriggeredAt = burnTriggeredAt || Date.now();
      }
      return res.json({ success: true, burnTriggeredAt: msg.burnTriggeredAt });
    }

    res.status(400).json({ error: "Message does not support burn countdown" });
  });

  // 5. Instantly incinerate/burn a message
  // (Triggered for immediate-burn messages or when client-side countdown reaches zero)
  app.post("/api/space/:spaceId/burn-destroy", (req, res) => {
    const { spaceId } = req.params;
    const { messageId } = req.body;

    const space = spaces[spaceId];
    if (!space) return res.status(404).json({ error: "Space not found" });

    space.lastActive = Date.now();
    const originalLen = space.messages.length;
    space.messages = space.messages.filter(m => m.id !== messageId);

    res.json({ success: true, deleted: space.messages.length < originalLen });
  });

  // 6. Save or update Shared Notebook (Secure Canvas / Pad)
  app.post("/api/space/:spaceId/note", (req, res) => {
    const { spaceId } = req.params;
    const { encryptedContent, iv, updatedBy } = req.body;

    const space = spaces[spaceId];
    if (!space) return res.status(404).json({ error: "Space not found" });

    space.lastActive = Date.now();
    space.sharedNote = {
      encryptedContent,
      iv,
      lastUpdated: Date.now(),
      updatedBy: updatedBy || "anonymous"
    };

    res.json({ success: true, sharedNote: space.sharedNote });
  });

  // 7. Purge/Wipe out all records and notes inside a space immediately
  // Triggered when typing the Self-Destruct Passcode or via manual force-wipe.
  app.post("/api/space/:spaceId/wipe", (req, res) => {
    const { spaceId } = req.params;
    const { wipeHash } = req.body;

    const space = spaces[spaceId];
    if (!space) {
      return res.json({ success: true, message: "空间本身已空，自毁就绪" });
    }

    // Verify authorized wipe:
    // Some rooms might be created older with no wipeHash; we allow wipe for usability.
    // If wipeHash exists, we verify it matches for data protection.
    if (space.wipeHash && space.wipeHash !== wipeHash) {
      return res.status(401).json({ error: "自毁和弦核对失败，无法擦除" });
    }

    // Direct memory erase
    space.messages = [];
    delete space.sharedNote;
    space.status = 'wiped';
    space.lastActive = Date.now();

    res.json({ success: true, message: "该口令空间内所有历史聊天、多媒体以及便签已原子级清空，无法找回。" });
  });

  // Vite middleware for development vs static asset delivery in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`【口令】服务器启动，监听 0.0.0.0:${PORT} [ENV: ${process.env.NODE_ENV || 'development'}]`);
  });
}

bootstrapServer().catch((err) => {
  console.error("Failed to start fullstack server:", err);
  process.exit(1);
});
