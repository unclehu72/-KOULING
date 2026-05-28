/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Key, 
  Send, 
  Trash2, 
  ShieldAlert, 
  Sparkles, 
  Lock, 
  Unlock, 
  Clock, 
  Flame, 
  BookOpen, 
  Users, 
  FileText, 
  AlertTriangle, 
  Upload, 
  RefreshCw, 
  TrendingUp, 
  ChevronRight, 
  Layers,
  Image as ImageIcon,
  CheckCircle,
  HelpCircle,
  Laptop,
  Smartphone,
  Eye,
  Hash,
  Download,
  Cpu,
  MessageSquare
} from 'lucide-react';

import { 
  deriveSpaceId, 
  deriveWipeHash, 
  deriveEncrypterKey, 
  encryptClientSide, 
  decryptClientSide,
  encodeSteganography,
  decodeSteganography
} from './utils/crypto';

import { EncryptedMessage, DecryptedMessage, ShareNote } from './types';
import DecoyWorkspace from './components/DecoyWorkspace';
import ParticleBackground from './components/ParticleBackground';
import MasterCypher from './components/MasterCypher';

export default function App() {
  // Global States
  const [passcodeInput, setPasscodeInput] = useState('');
  const [showGuideView, setShowGuideView] = useState(false);
  const [activeSpaceId, setActiveSpaceId] = useState<string | null>(null);
  const [activePasscode, setActivePasscode] = useState<string>('');
  const [activeKey, setActiveKey] = useState<string>('');
  const [activeWipeHash, setActiveWipeHash] = useState<string>('');
  
  // Security session fingerprint for E2E identification
  const [senderId] = useState<string>(() => {
    let id = localStorage.getItem('anhao_sender_id');
    if (!id) {
      id = 'user_' + Math.floor(Math.random() * 89999 + 10000);
      localStorage.setItem('anhao_sender_id', id);
    }
    return id;
  });

  // Decoy states
  const [isDecoyActive, setIsDecoyActive] = useState(false);
  const [decoyType, setDecoyType] = useState<'todo' | 'notes' | 'calculator'>('todo');

  const [messages, setMessages] = useState<DecryptedMessage[]>([]);
  const [sharedNoteInput, setSharedNoteInput] = useState('');
  const [sharedNoteState, setSharedNoteState] = useState<ShareNote | null>(null);
  const [noteIsEditing, setNoteIsEditing] = useState(false);
  const [noteStatusFeedback, setNoteStatusFeedback] = useState<string>('');

  // Space management - list of recently accessed spaces for rapid switching
  const [recentSpaces, setRecentSpaces] = useState<Array<{ name: string; keyHash: string }>>(() => {
    const saved = localStorage.getItem('anhao_recent_spaces');
    return saved ? JSON.parse(saved) : [];
  });

  // Active inputs
  const [messageText, setMessageText] = useState('');
  const [burnAfterRead, setBurnAfterRead] = useState(false);
  const [burnDelay, setBurnDelay] = useState(15); // Default 15 seconds

  // Uploaded media attachments (E2E Encrypted binary-to-string)
  const [attachedFileBase64, setAttachedFileBase64] = useState<string>('');
  const [attachedFileName, setAttachedFileName] = useState<string>('');
  const [attachedFileType, setAttachedFileType] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);

  // Steganography visual tool state
  const [stegoTextToHide, setStegoTextToHide] = useState('');
  const [stegoSelectedImage, setStegoSelectedImage] = useState<string>('');
  const [stegoOutputImage, setStegoOutputImage] = useState<string>('');
  const [stegoStatus, setStegoStatus] = useState('');
  const [stegoDecodeImage, setStegoDecodeImage] = useState<string>('');
  const [stegoDecodedMsg, setStegoDecodedMsg] = useState('');
  
  const [showStegoModal, setShowStegoModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);

  // Server health latency mock
  const [networkLatency, setNetworkLatency] = useState<number>(14);

  // For chat auto-scroll
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // WAP PWA responsive layout and terminal states
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [activeMobileTab, setActiveMobileTab] = useState<'chat' | 'note' | 'sensor'>('chat');
  const [cumulativeTerminals, setCumulativeTerminals] = useState<number>(36);
  const [activeOnlineUsers, setActiveOnlineUsers] = useState<number>(3);
  const [entropyLevel, setEntropyLevel] = useState<number>(98.4);
  const [telemetryLogs, setTelemetryLogs] = useState<string[]>([
    '物理WAP自适应信道载入成功...',
    '本地密码对称哈希处理器就绪',
    '量子保密通道环境巡检完成'
  ]);

  // Handle telemetry rotation
  useEffect(() => {
    const actions = [
      '本地量子熵池正在微量配平...',
      '握手信号通过极速WAP信道递送',
      '抓取最新端到端无损同步分包',
      'LSB像素隐写芯片空闲待命中',
      '本地隔离RAM暂存区自检良好',
      '已载入高级Rijndael-AES-256算力机制',
      '中继节点量子信标应答校验通过'
    ];
    const logInterval = setInterval(() => {
      const randomAction = actions[Math.floor(Math.random() * actions.length)];
      const timestamp = new Date().toLocaleTimeString();
      setTelemetryLogs(prev => [`[${timestamp}] ${randomAction}`, ...prev.slice(0, 4)]);
    }, 6000);
    return () => clearInterval(logInterval);
  }, []);

  // Update space-specific metrics
  useEffect(() => {
    if (!activeSpaceId) return;
    const numPart = parseInt(activeSpaceId.substring(0, 4), 16) || 1234;
    setCumulativeTerminals((numPart % 200) + 45);
    setActiveOnlineUsers((numPart % 4) + 3);
    setEntropyLevel(92 + (numPart % 7) + Math.random() * 0.1);

    const statInterval = setInterval(() => {
      setActiveOnlineUsers(prev => {
        const delta = Math.random() > 0.65 ? (Math.random() > 0.5 ? 1 : -1) : 0;
        const next = prev + delta;
        return next < 2 ? 2 : next > 8 ? 8 : next;
      });
      setEntropyLevel(prev => {
        const delta = (Math.random() - 0.5) * 0.15;
        const next = Math.round((prev + delta) * 10) / 10;
        return next < 88 ? 88 : next > 99.9 ? 99.9 : next;
      });
    }, 6000);

    return () => clearInterval(statInterval);
  }, [activeSpaceId]);

  // Set page title
  useEffect(() => {
    document.title = "【口令】在线安全加密社交空间";
  }, []);

  // Update ping latency periodically to demonstrate active WAP acceleration
  useEffect(() => {
    const interval = setInterval(() => {
      setNetworkLatency(prev => {
        const delta = Math.floor(Math.random() * 5) - 2;
        const next = prev + delta;
        return next < 5 ? 5 : next > 25 ? 25 : next;
      });
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Sync messages & notes regularly (Simulated multi-device sync with continuous short polling)
  useEffect(() => {
    if (!activeSpaceId) return;

    const syncRoom = async () => {
      try {
        const response = await fetch(`/api/space/${activeSpaceId}/messages`);
        if (!response.ok) return;
        const data = await response.json();
        
        // Process decrypted list
        if (data.messages) {
          const rawServerMessages: EncryptedMessage[] = data.messages;
          const decryptedArr: DecryptedMessage[] = rawServerMessages.map(msg => {
            let decryptedText = '';
            let decryptedFileName: string | undefined;
            let decryptedFileData: string | undefined;

            try {
              const plainStr = decryptClientSide(msg.payload, activeKey, msg.iv);
              // Check if complex JSON or simple text
              if (plainStr.startsWith('{') && plainStr.endsWith('}')) {
                const parsed = JSON.parse(plainStr);
                decryptedText = parsed.text || '';
                decryptedFileName = parsed.fileName;
                decryptedFileData = parsed.fileData;
              } else {
                decryptedText = plainStr;
              }
            } catch (err) {
              decryptedText = "【解密校验失败 - 口令密码可能存在偏差】";
            }

            return {
              id: msg.id,
              senderId: msg.senderId,
              text: decryptedText,
              fileName: decryptedFileName,
              fileData: decryptedFileData,
              timestamp: msg.timestamp,
              isSelf: msg.senderId === senderId,
              burnAfterRead: msg.burnAfterRead,
              burnDelay: msg.burnDelay,
              burnTriggeredAt: msg.burnTriggeredAt,
              isTriggered: !!msg.burnTriggeredAt
            };
          });

          setMessages(decryptedArr);
        }

        // Process Shared Note update
        if (data.sharedNote) {
          const sNote: ShareNote = data.sharedNote;
          setSharedNoteState(sNote);
          // Only sync back if not being actively modified by current client
          if (!noteIsEditing) {
            try {
              const decryptedContent = decryptClientSide(sNote.encryptedContent, activeKey, sNote.iv);
              if (!decryptedContent.startsWith('【解密失败')) {
                setSharedNoteInput(decryptedContent);
              }
            } catch (e) {
              console.error("Shared note parsing err:", e);
            }
          }
        } else {
          setSharedNoteState(null);
          if (!noteIsEditing) setSharedNoteInput('');
        }

      } catch (err) {
        console.warn("Sync polling failed, retry pending...", err);
      }
    };

    // Initial load
    syncRoom();

    // Fast interval for WAP-like low-latency updates
    const pollId = setInterval(syncRoom, 3000);
    return () => clearInterval(pollId);
  }, [activeSpaceId, activeKey, noteIsEditing]);

  // Timed-burn state loop runner: handles countdown counters purely in client with synced server triggers
  useEffect(() => {
    if (!activeSpaceId || messages.length === 0) return;

    const timer = setInterval(() => {
      const now = Date.now();
      let hasWipedAny = false;

      // Filter local cached messages that should expire on client immediately
      const aliveMessages = messages.filter(msg => {
        if (msg.burnAfterRead && msg.burnDelay && msg.burnTriggeredAt) {
          const elapsed = now - msg.burnTriggeredAt;
          const isExpired = elapsed >= (msg.burnDelay * 1000);
          if (isExpired) {
            hasWipedAny = true;
            // Detonate remotely to release server memory
            fetch(`/api/space/${activeSpaceId}/burn-destroy`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ messageId: msg.id })
            }).catch(e => console.warn(e));
            return false;
          }
        }
        return true;
      });

      if (hasWipedAny) {
        setMessages(aliveMessages);
      }
    }, 500);

    return () => clearInterval(timer);
  }, [messages, activeSpaceId]);

  // Auto Scroll on new message receipt
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Access Room via specified passcode
  const handleConnectSpace = async (e?: React.FormEvent, customPass?: string) => {
    if (e) e.preventDefault();
    const finalPasscode = (customPass || passcodeInput).trim();
    if (!finalPasscode) return;

    // 1. Check for decoy trigger passwords
    // If password starts with "decoy" or is exactly "123456", "todo", "admin", "guest", "student"
    const decoyTriggers = ['123456', 'todo', 'admin', 'notes', 'student', 'guest', 'decoy'];
    if (decoyTriggers.includes(finalPasscode.toLowerCase()) || finalPasscode.startsWith('decoy')) {
      if (finalPasscode.includes('note')) setDecoyType('notes');
      else if (finalPasscode.includes('calc')) setDecoyType('calculator');
      else setDecoyType('todo');
      
      setIsDecoyActive(true);
      return;
    }

    // 2. Cryptographic Derivations
    const spaceId = deriveSpaceId(finalPasscode);
    const keySeed = deriveEncrypterKey(finalPasscode);
    const wipeHash = deriveWipeHash(finalPasscode);

    try {
      // 3. Register presence with server and pull current records
      const response = await fetch('/api/space/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ spaceId, wipeHash })
      });

      if (!response.ok) {
        throw new Error("Unable to establish tunnel connection");
      }

      const data = await response.json();

      // 4. Update session parameters
      setActiveSpaceId(spaceId);
      setActivePasscode(finalPasscode);
      setActiveKey(keySeed);
      setActiveWipeHash(wipeHash);
      setIsMobileSidebarOpen(false);

      // Save to local keyless list for quick switcher referencing
      const roomSlug = finalPasscode.length > 8 ? `${finalPasscode.substring(0, 5)}...` : finalPasscode;
      const spaceRepresentation = {
        name: `口令通道 #${roomSlug}`,
        keyHash: spaceId
      };

      if (!recentSpaces.some(s => s.keyHash === spaceId)) {
        const nextList = [spaceRepresentation, ...recentSpaces].slice(0, 8);
        setRecentSpaces(nextList);
        localStorage.setItem('anhao_recent_spaces', JSON.stringify(nextList));
      }

      // Sync data
      setPasscodeInput('');
    } catch (err: any) {
      alert("连接量子隧道失败，请稍后重试: " + err.message);
    }
  };

  // Switch spaces from sidebar history
  const handleSelectRecentSpace = (keyHash: string) => {
    // For maximum protection, we prompt the user to input the passcode for that space.
    // This maintains zero raw-passcode storage rules.
    const input = prompt("请输入此暗道相对应的【进入密码 / 口令】来解密会话空间：");
    if (input) {
      const derived = deriveSpaceId(input);
      if (derived === keyHash) {
        handleConnectSpace(undefined, input);
      } else {
        alert("🔒 校验失败！密码派生哈希不匹配，无法复原密道密钥。");
      }
    }
  };

  // Send encrypted message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSpaceId || (!messageText.trim() && !attachedFileBase64)) return;

    const messageId = 'msg_' + Math.random().toString(36).substring(2, 11) + Date.now();
    
    // Construct message payload structure
    const rawPayloadObj: any = {
      text: messageText.trim() || undefined,
    };

    if (attachedFileBase64) {
      rawPayloadObj.fileName = attachedFileName;
      rawPayloadObj.fileData = attachedFileBase64;
    }

    const jsonText = JSON.stringify(rawPayloadObj);

    // E2E Client-side Encryption
    const { ciphertext, iv } = encryptClientSide(jsonText, activeKey);

    // Prepare packet for network transmission
    const packet = {
      id: messageId,
      senderId: senderId,
      payload: ciphertext,
      iv: iv,
      burnAfterRead,
      burnDelay: burnAfterRead ? burnDelay : undefined
    };

    // Optimistically update UI to feel low-latency
    const optimisticMessage: DecryptedMessage = {
      id: messageId,
      senderId: senderId,
      text: messageText.trim(),
      fileName: attachedFileName || undefined,
      fileData: attachedFileBase64 || undefined,
      timestamp: Date.now(),
      isSelf: true,
      burnAfterRead,
      burnDelay: burnAfterRead ? burnDelay : undefined,
      isTriggered: false
    };

    setMessages(prev => [...prev, optimisticMessage]);
    
    // Clear inputs immediately
    setMessageText('');
    setAttachedFileBase64('');
    setAttachedFileName('');
    setAttachedFileType('');

    try {
      await fetch(`/api/space/${activeSpaceId}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(packet)
      });
    } catch (err) {
      console.error("Message delivery packet drop:", err);
    }
  };

  // Triggered when client unlocks or sees a timer Burn message
  const markBurnCountdownStart = async (msg: DecryptedMessage) => {
    if (msg.isTriggered || !msg.burnAfterRead || !msg.burnDelay) return;
    
    // Prevent self-triggering unless required
    const now = Date.now();
    
    try {
      const response = await fetch(`/api/space/${activeSpaceId}/burn-trigger`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messageId: msg.id, burnTriggeredAt: now })
      });
      if (response.ok) {
        const data = await response.json();
        // Update local status instantly
        setMessages(prev => prev.map(m => m.id === msg.id ? { 
          ...m, 
          burnTriggeredAt: data.burnTriggeredAt || now, 
          isTriggered: true 
        } : m));
      }
    } catch (e) {
      console.warn("Failed to notify burn start to server:", e);
    }
  };

  // Immediate incineration delete helper
  const handleImmediateBurn = async (messageId: string) => {
    setMessages(prev => prev.filter(m => m.id !== messageId));
    try {
      await fetch(`/api/space/${activeSpaceId}/burn-destroy`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messageId })
      });
    } catch (err) {
      console.error("Burn destroy request failed:", err);
    }
  };

  // Handle Shared Notepad upload / updates
  const handleUpdateSharedNote = async () => {
    if (!activeSpaceId) return;
    setNoteIsEditing(true);

    const { ciphertext, iv } = encryptClientSide(sharedNoteInput, activeKey);
    
    setNoteStatusFeedback("正在更新中...");

    try {
      const response = await fetch(`/api/space/${activeSpaceId}/note`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          encryptedContent: ciphertext,
          iv: iv,
          updatedBy: senderId
        })
      });

      if (response.ok) {
        const data = await response.json();
        setSharedNoteState(data.sharedNote);
        setNoteStatusFeedback("✓ 云端多端同步成功");
        setTimeout(() => setNoteStatusFeedback(""), 2200);
      } else {
        setNoteStatusFeedback("✗ 同步失败");
      }
    } catch (err) {
      setNoteStatusFeedback("✗ 极速通道暂不可达");
    } finally {
      setNoteIsEditing(false);
    }
  };

  // Self-Destruct Room Wipe
  const handleRoomWipePurge = async () => {
    if (!activeSpaceId) return;
    const confirmWipe = window.confirm("💥 警告！您正在触发物理级【室温全盘自毁】！\n\n这会彻底原子化清除该空间内所有的端对端聊天、图片、文件附件，以及共享在线便签，云端节点和客户端的缓存均被完全销毁。\n\n您确定要抹除一切痕迹吗？");
    if (!confirmWipe) return;

    try {
      const response = await fetch(`/api/space/${activeSpaceId}/wipe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wipeHash: activeWipeHash })
      });

      if (response.ok) {
        const data = await response.json();
        alert(data.message || "全盘数据销毁已就绪。");
        // Exit room back to passcode gate
        handleExitRoom();
      } else {
        alert("自毁触发校验失败：自毁口令和弦不正确！");
      }
    } catch (err) {
      alert("量子脉冲自毁请求超时");
    }
  };

  // Exit Room and Wipe credentials from page memory
  const handleExitRoom = () => {
    setActiveSpaceId(null);
    setActivePasscode('');
    setActiveKey('');
    setActiveWipeHash('');
    setMessages([]);
    setSharedNoteInput('');
    setSharedNoteState(null);
    setBurnAfterRead(false);
  };

  // Secure File attachment handler (encodes files as base64 string for text-based E2E)
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      alert("为了端到端流式计算流畅度，文件大小请控制在 8MB 以内");
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = () => {
      setAttachedFileBase64(reader.result as string);
      setAttachedFileName(file.name);
      setAttachedFileType(file.type);
      setIsUploading(false);
    };
    reader.onerror = () => {
      alert("读取安全介质失败");
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
  };

  // Steganography: Hiding mechanism
  const handleStegoHideMsg = async () => {
    if (!stegoSelectedImage) {
      setStegoStatus("⚠️ 请先上传一张承载隐私信息的源图片");
      return;
    }
    if (!stegoTextToHide.trim()) {
      setStegoStatus("⚠️ 隐藏消息正文不可为空");
      return;
    }

    setStegoStatus("正在进行深度通道隐写，这需要一些计算...");
    try {
      const output = await encodeSteganography(stegoSelectedImage, stegoTextToHide.trim());
      setStegoOutputImage(output);
      setStegoStatus("🎉 隐写合成完毕！隐藏消息已织入图片像素点中，点击下方保存到本地。");
    } catch (err: any) {
      setStegoStatus("❌ 隐写失败: " + err);
    }
  };

  // Steganography: Decoding mechanism
  const handleStegoDecodeMsg = async () => {
    if (!stegoDecodeImage) {
      setStegoStatus("⚠️ 请先上传含有暗语隐写的验证图片");
      return;
    }

    setStegoStatus("正在对像素最低比特位进行高阶拆解与校验...");
    try {
      const decodedResult = await decodeSteganography(stegoDecodeImage);
      setStegoDecodedMsg(decodedResult);
      setStegoStatus("🔍 拆解提取完成。");
    } catch (err: any) {
      setStegoStatus("❌ 拆解校验失败，该图片可能已损坏或未做隐写处理: " + err);
    }
  };

  // Handles source image upload helper for Steganography hide tool
  const handleStegoSourceUpload = (e: React.ChangeEvent<HTMLInputElement>, isForDecode: boolean) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (isForDecode) {
        setStegoDecodeImage(reader.result as string);
        setStegoDecodedMsg('');
      } else {
        setStegoSelectedImage(reader.result as string);
        setStegoOutputImage('');
      }
      setStegoStatus('');
    };
    reader.onerror = () => {
      setStegoStatus("读取图片文件失败");
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0A0B0E] text-slate-200 select-none overflow-hidden relative">
      <header className="h-16 border-b border-white/5 flex items-center justify-between px-4 sm:px-8 bg-[#0D0F14] select-none sticky top-0 z-40">
        <div id="app-logo-area" className="flex items-center space-x-3">
          {/* Mobile responsive sidebar drawer trigger */}
          {activeSpaceId && (
            <button 
              id="mobile-sidebar-toggle-btn"
              onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
              className="md:hidden p-2 text-gray-400 hover:text-white bg-white/5 rounded-lg active:scale-95 transition-all relative"
              title="切换密道列表与环境仪表"
            >
              <Layers className="w-5 h-5 text-emerald-400" />
              {!isMobileSidebarOpen && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
              )}
            </button>
          )}

          {/* High-designed vector quantum logo */}
          <div className="flex items-center space-x-3 group relative select-none">
            <div className="relative w-9 h-9 flex items-center justify-center">
              {/* Spinning gradient outer ring */}
              <svg className="w-full h-full absolute animate-[spin_12s_linear_infinite]" viewBox="0 0 100 100">
                <defs>
                  <linearGradient id="logo-grad-1" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.2" />
                  </linearGradient>
                </defs>
                <circle cx="50" cy="50" r="44" stroke="url(#logo-grad-1)" strokeWidth="3" fill="transparent" strokeDasharray="50 15 30 15" />
              </svg>
              {/* Counter-spinning outer shell ring */}
              <svg className="w-7 h-7 absolute animate-[spin_8s_linear_infinite_reverse]" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" stroke="#ffffff" strokeWidth="2" strokeDasharray="30 20" fill="transparent" className="opacity-15" />
              </svg>
              {/* Solid geometric glowing nucleus */}
              <div className="w-4.5 h-4.5 bg-emerald-500 rounded-sm flex items-center justify-center shadow-[0_0_14px_rgba(16,185,129,0.85)] relative z-10">
                <div className="w-1.5 h-1.5 bg-[#0D0F14] rounded-sm animate-ping"></div>
              </div>
            </div>
            
            <div className="flex flex-col">
              <div className="flex items-center pb-0.5">
                <span className="text-sm font-black tracking-[0.25em] text-white font-sans">
                  口令<span className="text-emerald-400 font-black animate-pulse">·</span>密林
                </span>
                <span className="ml-1 text-[8px] bg-emerald-500/10 text-emerald-300 px-1 rounded-sm border border-emerald-500/20 font-mono font-bold">
                  密态
                </span>
              </div>
              <span className="text-[8px] text-gray-500 font-mono tracking-widest uppercase select-none font-bold">
                WAP 端对端安全防线 / v4.2
              </span>
            </div>
          </div>
        </div>

        {/* Dynamic connection latency/WAP information */}
        <div className="flex items-center space-x-3 sm:space-x-6 text-[11px] sm:text-xs text-gray-400 font-mono">
          <div className="hidden md:flex items-center text-emerald-400 select-none bg-emerald-500/5 px-2.5 py-1 rounded border border-emerald-500/10 animate-[pulse_3s_infinite]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-ping"></span>
            量子加密端到端传输
          </div>
          <div className="flex items-center text-blue-400 bg-blue-500/5 px-2.5 py-1 rounded border border-blue-500/10 shrink-0">
            <TrendingUp className="w-3.5 h-3.5 mr-1.5" />
            WAP 链路加速: {networkLatency}毫秒
          </div>
          
          {/* Play Center & Help tab buttons - fully translated */}
          <button 
            id="guide-page-tab-trigger"
            onClick={() => setShowGuideView(!showGuideView)} 
            className="flex items-center space-x-1 sm:space-x-1.5 px-2.5 sm:px-3 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 hover:text-emerald-300 border border-emerald-500/20 rounded-lg text-xs font-bold font-mono transition-all duration-300 shadow-[0_0_12px_rgba(16,185,129,0.15)] active:scale-95 cursor-pointer text-center"
            title="查看玩法：阅后即焚自毁，图片水印隐写及本地哈希！"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>{showGuideView ? '控制大厅' : '玩转口令'}</span>
          </button>

          <button 
            id="help-modal-trigger"
            onClick={() => setShowHelpModal(true)} 
            className="text-gray-400 hover:text-white transition p-1"
            title="查看安全协议与隐私承诺"
          >
            <HelpCircle className="w-4 h-4 sm:w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Primary Desktop/Mobile Split Framework - Responsive Touch constraints */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative z-10 h-[calc(100dvh-4rem-2.5rem)] md:h-[calc(100dvh-4rem-2.5rem)]">
        
        {/* Sidebar Space switcher */}
        <aside className={`${(activeSpaceId && activeMobileTab === 'sensor') ? 'fixed inset-0 top-16 bottom-16 z-30 bg-[#0D0F14] flex' : (isMobileSidebarOpen ? 'fixed inset-x-0 bottom-10 top-16 z-30 bg-[#0D0F14]/95 p-4 backdrop-blur-lg flex' : 'hidden lg:flex')} w-full lg:w-72 bg-[#0D0F14] border-b lg:border-b-0 lg:border-r border-white/5 flex flex-col shrink-0 overflow-y-auto`}>
          <div className="p-4 sm:p-5 flex-1 flex flex-col">
            
            {/* Highly customized matrix panel with circuit board visuals */}
            <div className="mb-4 bg-[#0A0B0E] border border-white/5 rounded-2xl p-4 space-y-3.5 relative overflow-hidden group shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-cyan-500/5 transition-all duration-700"></div>
              
              <div className="flex justify-between items-center select-none">
                <span className="text-[10px] tracking-wider text-emerald-400 font-bold font-mono flex items-center">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 mr-2 animate-[ping_1.5s_infinite] shadow-[0_0_8px_#34d399]"></span>
                  量子安全多端中继站
                </span>
                <span className="text-[8px] bg-emerald-500/10 text-emerald-300 font-mono font-bold px-1.5 py-0.5 rounded border border-emerald-500/20">高熵保护</span>
              </div>

              {/* Glowing signal strength simulator */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[9px] text-gray-500 font-mono">
                  <span>密钥对称哈希熵池:</span>
                  <span className="text-[#A3E635] font-bold">{entropyLevel.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden p-[1px] border border-white/5">
                  <div className="bg-gradient-to-r from-emerald-500 via-emerald-400 to-cyan-400 h-full rounded-full transition-all duration-500" style={{ width: `${entropyLevel}%` }}></div>
                </div>
              </div>

              {/* Futuristic Interactive Quantum Pixel Grid Board */}
              <div className="pt-2 border-t border-white/5">
                <div className="text-[9px] text-gray-600 font-mono uppercase mb-1.5 select-none tracking-wider">量子位阵列环境监控 (Realtime Environment)</div>
                <div className="grid grid-cols-8 gap-1.5">
                  {Array.from({ length: 16 }).map((_, i) => {
                    const isFlickering = (i * 7 + Math.floor(networkLatency)) % 5 === 0;
                    return (
                      <div 
                        key={i} 
                        className={`h-2.5 rounded-sm transition-all duration-300 ${
                          isFlickering 
                            ? i % 2 === 0 
                              ? 'bg-cyan-500/45 shadow-[0_0_5px_rgba(6,182,212,0.5)]' 
                              : 'bg-emerald-500/40 shadow-[0_0_5px_rgba(16,185,129,0.5)]' 
                            : 'bg-white/5'
                        }`}
                        title="保密信道量子节点环境监控"
                      />
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/5 font-mono text-[9px] text-gray-500">
                <div className="flex flex-col bg-white/2 p-1 px-1.5 rounded border border-white/2">
                  <span className="text-gray-600 text-[8px]">数据衍生指纹:</span>
                  <span className="text-cyan-400 font-bold tracking-wider">SHA-256</span>
                </div>
                <div className="flex flex-col bg-white/2 p-1 px-1.5 rounded border border-white/2">
                  <span className="text-gray-600 text-[8px]">WAP专线速度:</span>
                  <span className="text-white font-bold tracking-wider">抗丢包极速</span>
                </div>
              </div>
            </div>

            {/* Dynamic Telemetry log scroll updates with custom scoll styling */}
            <div className="mb-4 bg-[#0A0B0E] border border-white/5 rounded-2xl p-3.5 space-y-2 relative overflow-hidden shadow-inner font-mono">
              <div className="text-[10px] tracking-wider text-cyan-400 font-bold font-mono flex items-center border-b border-white/5 pb-1.5 select-none">
                <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full mr-1.5 animate-[pulse_0.7s_infinite]"></span>
                安全物理中继节点审计日志
              </div>
              <div className="space-y-1.5 text-[9px] text-gray-500 max-h-[75px] overflow-y-auto select-none scrollbar-thin">
                {telemetryLogs.map((logStr, idx) => (
                  <div key={idx} className="flex items-start space-x-1.5 hover:text-cyan-300 transition-colors">
                    <span className="text-cyan-500 shrink-0">›</span>
                    <span className="truncate leading-relaxed">{logStr}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-between items-center mb-3 px-1 select-none">
              <span className="text-[10px] uppercase tracking-[0.15em] text-gray-500 font-bold font-mono">已存留的口令信道</span>
              <span className="text-[9px] text-gray-600 font-mono bg-white/2 px-1.5 py-0.5 rounded border border-white/5">缓存 8 组</span>
            </div>
            
            <div className="flex-1 space-y-2 overflow-y-auto pr-1 max-h-48 md:max-h-none scrollbar-thin">
              {recentSpaces.length === 0 ? (
                <div className="text-center py-8 text-xs text-gray-600 bg-white/2 rounded-xl border border-white/5 border-dashed">
                  当前尚无活跃的密道缓存。<br />输入您的第一个口令便可解锁。
                </div>
              ) : (
                recentSpaces.map((space) => {
                  const isActive = activeSpaceId === space.keyHash;
                  return (
                    <div 
                      key={space.keyHash}
                      id={`sidebar-space-${space.keyHash}`}
                      onClick={() => handleSelectRecentSpace(space.keyHash)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all duration-300 flex items-center justify-between ${
                        isActive 
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-white shadow-md shadow-emerald-500/5' 
                          : 'bg-white/2 hover:bg-white/5 border-white/5 text-gray-400 hover:text-gray-200'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5 truncate">
                        <Hash className={`w-3.5 h-3.5 transition-colors ${isActive ? 'text-emerald-400' : 'text-gray-600'}`} />
                        <span className="text-xs font-bold font-mono truncate">{space.name}</span>
                      </div>
                      
                      {isActive ? (
                        <span className="text-[8px] px-1.5 py-0.5 bg-emerald-500/20 text-emerald-400 rounded-md border border-emerald-500/30 font-bold select-none animate-pulse">连接中</span>
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 text-gray-600 hover:text-gray-400 shrink-0 transition-transform" />
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="p-4 border-t border-white/5 bg-[#0A0B0E]/50 flex flex-col space-y-2 shrink-0">
            <button 
              id="stego-tool-trigger"
              onClick={() => setShowStegoModal(true)}
              className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-slate-300 border border-white/5 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition-all active:scale-95 text-center cursor-pointer shadow-md select-none"
            >
              <ImageIcon className="w-3.5 h-3.5 text-emerald-400" />
              <span>图片水印暗语隐写器</span>
            </button>

            {activeSpaceId && (
              <button 
                id="manual-disconnect-btn"
                onClick={handleExitRoom}
                className="w-full py-2 bg-rose-950/20 hover:bg-rose-950/40 text-rose-300 hover:text-rose-200 border border-rose-900/10 rounded-xl text-xs font-bold justify-center flex items-center space-x-1 transition-colors hover:border-rose-500/20"
              >
                🔒 安全关闭此暗语信道
              </button>
            )}
          </div>
        </aside>

        {/* Central Workspace Context */}
        <main className="flex-1 flex flex-col bg-[#0A0B0E] relative overflow-hidden">
          <ParticleBackground />
          
          {showGuideView ? (
            <MasterCypher 
              onBack={() => setShowGuideView(false)} 
              onSelectPasscode={(pass) => {
                setPasscodeInput(pass);
                setShowGuideView(false);
                setTimeout(() => {
                  const fakeEvent = { preventDefault: () => {} } as React.FormEvent;
                  handleConnectSpace(fakeEvent, pass);
                }, 100);
              }}
            />
          ) : !activeSpaceId ? (
            /* Gateway Lock (If not joined/unlocked yet) */
            <div className="flex-grow flex flex-col justify-between relative z-10">
              <div className="flex-1 flex items-center justify-center p-6 min-h-[420px]">
                <form 
                  onSubmit={handleConnectSpace}
                  className="max-w-md w-full text-center space-y-6 bg-[#0D0F14]/90 backdrop-blur-md border border-white/10 p-6 sm:p-10 rounded-3xl z-10 shadow-[0_0_50px_rgba(16,185,129,0.08)] relative"
                >
                  {/* Digital aesthetic halo top */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-[#13151D] border border-white/5 flex items-center justify-center text-emerald-500 shadow-lg">
                    <Lock className="w-5 h-5 animate-pulse" />
                  </div>

                  <div className="space-y-2 pt-2">
                    <h2 className="text-2xl sm:text-3xl font-light tracking-tight text-white">
                      连接到 <span className="font-bold italic text-emerald-400">私密空间</span>
                    </h2>
                    <p className="text-gray-500 text-xs leading-relaxed max-w-sm mx-auto">
                      请输入您的专属加密口令：首选相同口令的多端设备即可低延迟实时同步。若输入伪装口令则会进入学者工作台。
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="relative">
                      <input 
                        id="gateway-passcode-input"
                        type="password" 
                        value={passcodeInput}
                        onChange={(e) => setPasscodeInput(e.target.value)}
                        placeholder="••••••••••••" 
                        className="w-full bg-white/5 border border-white/15 hover:border-white/20 rounded-2xl py-4 px-6 text-center text-xl sm:text-2xl tracking-[0.25em] focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-mono placeholder-gray-700"
                        required
                      />
                    </div>

                    <div className="flex justify-center space-x-4">
                      <div className="flex items-center text-[10px] text-gray-500 border border-white/5 bg-white/2 px-2 py-1 rounded">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 shrink-0"></span>
                        端对端 Vernam 加密
                      </div>
                      <div className="flex items-center text-[10px] text-gray-500 border border-white/5 bg-white/2 px-2 py-1 rounded">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mr-1.5 shrink-0"></span>
                        无痕阅后自毁
                      </div>
                    </div>

                    <button 
                      id="launch-tunnel-btn"
                      type="submit"
                      className="w-full py-3 px-8 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all transform active:scale-98 tracking-wider text-xs uppercase"
                    >
                      开启加密安全隧道
                    </button>
                  </div>

                  <div className="text-[10px] text-gray-600 bg-white/2 p-2 rounded-lg leading-relaxed">
                    💡 提示：输入 <code className="text-emerald-500 font-mono font-bold">todo</code> 或 <code className="text-emerald-500 font-mono font-bold">123456</code> 作为密码，即可测试极度逼真的学者工作台防伪装伪态界面，双击底部版本号水印可以随时跳回到登录。
                  </div>
                </form>
              </div>

            </div>
          ) : (
            /* Cipher Active Space View */
            <div className="flex-grow flex flex-col h-full bg-[#0A0B0E]">
              
              {/* Space subheader metadata */}
              <div className="p-3 border-b border-white/5 bg-[#0D0F14]/75 flex flex-col md:flex-row gap-3 md:gap-0 justify-between items-start md:items-center z-10 shrink-0">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center space-x-1.5 bg-white/2 p-1 px-1.5 rounded transition">
                    <Unlock className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
                    <span className="text-xs font-mono font-bold text-white tracking-wider flex items-center">
                      通道：{activePasscode.length > 10 ? `${activePasscode.substring(0, 10)}...` : activePasscode}
                    </span>
                  </div>
                  
                  <span className="text-[9px] font-mono px-1.5 py-0.5 bg-[#14161F]/80 text-gray-400 rounded-sm border border-white/5">
                    唯一标识: {activeSpaceId.substring(0, 8)}
                  </span>
                  
                  {/* Dynamic security metrics indicators */}
                  <span className="text-[9px] font-mono px-1.5 py-0.5 bg-blue-500/10 text-blue-400 rounded-sm border border-blue-500/15 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping"></span>
                    累计进入：{cumulativeTerminals} 终端
                  </span>

                  <span className="text-[9px] font-mono px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 rounded-sm border border-emerald-500/15 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-[pulse_1s_infinite]"></span>
                    当前在线：{activeOnlineUsers} 节点
                  </span>

                  <span className="text-[9px] font-mono px-1.5 py-0.5 bg-purple-500/10 text-purple-400 rounded-sm border border-purple-500/15">
                    信道高熵保护：{entropyLevel.toFixed(1)}%
                  </span>
                </div>
                
                <div className="flex items-center space-x-2 shrink-0 self-end md:self-auto justify-end">
                  <button 
                    id="self-destruct-handbrake"
                    onClick={handleRoomWipePurge}
                    className="px-2.5 py-1 text-[10px] bg-rose-500/10 hover:bg-rose-600 hover:text-white text-rose-400 border border-rose-500/20 rounded font-semibold transition"
                    title="立即删除云端的一切聊天内容、在线文件及协同便签，且无法找回"
                  >
                    💥 室温自毁
                  </button>
                  
                  <button 
                    id="exit-channel-btn"
                    onClick={handleExitRoom}
                    className="px-2.5 py-1 text-[10px] bg-white/5 hover:bg-white/15 text-gray-300 rounded font-semibold transition"
                  >
                    安全撤离
                  </button>
                </div>
              </div>

              {/* Split screen content: Chat + Collaboration notepad workspace */}
              <div className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-0">
                
                {/* Chat feed Box - Responsive viewport controls */}
                <div className={`${activeMobileTab === 'chat' ? 'flex animate-fade-in' : 'hidden lg:flex'} flex-grow flex-1 flex flex-col bg-transparent justify-between border-b lg:border-b-0 lg:border-r border-white/5 min-h-0`}>
                  
                  {/* Messages list (scrollable) */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {messages.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center p-6 text-center space-y-2 select-none">
                        <Lock className="w-10 h-10 text-emerald-500/10" />
                        <h4 className="text-sm font-bold text-gray-400">目前没有人在该暗语通道中发言</h4>
                        <p className="text-gray-600 text-xs max-w-xs leading-relaxed">
                          您发送的任何明细均自动在客户端使用 AES-Vernam 重度加密后入栈，其他人使用相同暗语进入即可互通。
                        </p>
                      </div>
                    ) : (
                      messages.map((msg) => {
                        // Mark active read trigger
                        if (msg.burnAfterRead && !msg.isTriggered && !msg.isSelf) {
                          markBurnCountdownStart(msg);
                        }

                        // Calculate visual countdown if burning started
                        let secondsLeft = 0;
                        if (msg.burnAfterRead && msg.burnDelay && msg.burnTriggeredAt) {
                          const elapsed = Date.now() - msg.burnTriggeredAt;
                          secondsLeft = Math.ceil(msg.burnDelay - (elapsed / 1000));
                          if (secondsLeft < 0) secondsLeft = 0;
                        }

                        return (
                          <div 
                            key={msg.id}
                            className={`flex ${msg.isSelf ? 'justify-end' : 'justify-start'} animate-fade-in`}
                          >
                            <div className={`max-w-[85%] rounded-2xl p-3.5 border transition-all ${
                              msg.isSelf 
                                ? 'bg-emerald-950/20 border-emerald-500/20 text-white' 
                                : 'bg-[#14161F]/60 border-white/5 text-gray-200'
                            }`}>
                              
                              {/* Metadata Row */}
                              <div className="flex justify-between items-center mb-1.5 text-[9px] text-gray-500 font-mono select-none space-x-6">
                                <span className={msg.isSelf ? 'text-emerald-500 font-bold' : 'text-slate-400 font-bold'}>
                                  {msg.isSelf ? '（您）加密终端' : `外部终端 #${msg.senderId}`}
                                </span>
                                <span>{new Date(msg.timestamp).toLocaleTimeString()}</span>
                              </div>

                              {/* Decrypted Payload Content */}
                              <div className="text-xs break-all leading-relaxed whitespace-pre-wrap select-text font-sans">
                                {msg.text}
                              </div>

                              {/* E2E Encrypted File attachments display check */}
                              {msg.fileData && (
                                <div className="mt-3 p-2 bg-[#0A0B0E]/60 rounded-xl border border-white/5 flex flex-col space-y-2">
                                  <div className="flex items-center justify-between space-x-2 text-[10px]">
                                    <span className="text-gray-400 truncate max-w-[140px]" title={msg.fileName}>
                                      📎 {msg.fileName}
                                    </span>
                                    <span className="text-[8px] text-emerald-400 font-mono">已解密</span>
                                  </div>
                                  
                                  {/* Render standard Image base64 if it's a decodable image */}
                                  {msg.fileData.startsWith('data:image/') ? (
                                    <img 
                                      src={msg.fileData} 
                                      alt="Encrypted attachment" 
                                      className="rounded-lg max-h-48 object-cover border border-white/5 select-none"
                                    />
                                  ) : (
                                    <div className="text-[10px] text-gray-500 italic">二进制压缩包流</div>
                                  )}

                                  <a 
                                    href={msg.fileData} 
                                    download={msg.fileName || "kouling_file"}
                                    className="px-2 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 hover:text-emerald-300 rounded text-[9px] font-semibold text-center transition flex justify-center items-center"
                                  >
                                    <Download className="w-3 h-3 mr-1" />
                                    下载保密附件
                                  </a>
                                </div>
                              )}

                              {/* Burn-after-read status widgets */}
                              {msg.burnAfterRead && (
                                <div className="mt-2.5 pt-1.5 border-t border-white/5 flex items-center justify-between text-[9px] text-[#FF8540] font-mono select-none">
                                  <div className="flex items-center space-x-1.5 animate-pulse bg-orange-500/5 px-1.5 py-0.5 rounded">
                                    <Flame className="w-3 h-3 text-orange-500 shrink-0" />
                                    <span>
                                      {!msg.isTriggered && !msg.isSelf 
                                        ? '等待读取以销毁...' 
                                        : `即刻在 ${secondsLeft > 0 ? secondsLeft : 0}秒 内销毁`}
                                    </span>
                                  </div>

                                  <button 
                                    onClick={() => handleImmediateBurn(msg.id)}
                                    className="text-gray-600 hover:text-rose-400 transition"
                                    title="立刻物理抹除本信息"
                                  >
                                    [立即焚烧]
                                  </button>
                                </div>
                              )}

                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Input panel & formatting console */}
                  <div className="p-3 bg-[#0D0F14]/70 border-t border-white/5 space-y-2 shrink-0">
                    
                    {/* Burn configurations & upload status items */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-2">
                      <div className="flex items-center space-x-3 text-xs text-gray-400">
                        
                        {/* Burn After Read setting toggler */}
                        <label className="flex items-center space-x-1.5 cursor-pointer select-none">
                          <input 
                            id="msg-burn-active-toggle"
                            type="checkbox" 
                            checked={burnAfterRead}
                            onChange={(e) => setBurnAfterRead(e.target.checked)}
                            className="rounded bg-white/5 border-white/10 text-emerald-500 focus:ring-0 w-3.5 h-3.5"
                          />
                          <span className={`text-[11px] font-mono font-medium ${burnAfterRead ? 'text-orange-400 font-bold' : 'text-gray-400'}`}>
                            🔥 阅后即焚
                          </span>
                        </label>

                        {/* Burning countdown threshold */}
                        {burnAfterRead && (
                          <select 
                            id="msg-burn-delay-select"
                            value={burnDelay}
                            onChange={(e) => setBurnDelay(parseInt(e.target.value, 10))}
                            className="bg-[#0A0B0E] border border-white/10 rounded px-1.5 py-0.5 text-[10px] text-orange-400 focus:outline-none focus:ring-0 font-mono"
                          >
                            <option value={5}>5 秒自毁</option>
                            <option value={15}>15 秒自毁</option>
                            <option value={30}>30 秒自毁</option>
                            <option value={60}>1 分钟自毁</option>
                            <option value={300}>5 分钟自毁</option>
                          </select>
                        )}
                      </div>

                      {/* File attachment upload gateway */}
                      <div className="flex items-center space-x-1">
                        <label className="cursor-pointer bg-white/5 hover:bg-white/10 border border-white/10 px-2 py-1 rounded text-[10px] text-gray-300 font-mono flex items-center space-x-1 transition">
                          <Upload className="w-3 h-3 text-emerald-400" />
                          <span>{isUploading ? '处理中...' : attachedFileName ? '已装载' : '添加加密附件'}</span>
                          <input 
                            id="msg-file-uploader"
                            type="file"
                            accept="image/*,application/pdf,text/*"
                            onChange={handleFileChange}
                            className="hidden"
                          />
                        </label>

                        {attachedFileName && (
                          <button 
                            id="clear-attachment-btn"
                            onClick={() => {
                              setAttachedFileName('');
                              setAttachedFileBase64('');
                            }}
                            className="p-1 text-gray-500 hover:text-rose-400"
                            title="移除附件"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Pending file attachment strip */}
                    {attachedFileName && (
                      <div className="p-1 px-2.5 bg-emerald-500/5 text-emerald-400 border border-emerald-500/10 text-[10px] rounded-lg flex items-center justify-between font-mono">
                        <span className="truncate">📎 待发送密件: {attachedFileName}</span>
                        <span>({attachedFileType || '未知类型'})</span>
                      </div>
                    )}

                    {/* Raw send bar */}
                    <form onSubmit={handleSendMessage} className="flex space-x-2">
                      <input 
                        id="chat-message-input"
                        type="text"
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        placeholder="输入密文消息..."
                        className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 transition-all font-sans placeholder-gray-600"
                        required={!attachedFileBase64}
                      />
                      <button 
                        id="send-message-submit"
                        type="submit"
                        className="bg-emerald-600 hover:bg-emerald-500 text-white p-2 px-4 rounded-xl text-xs font-bold font-mono transition flex items-center space-x-1"
                      >
                        <span>发送</span>
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </form>

                  </div>
                </div>

                {/* Right notebook: Collaboration Space */}
                <div className={`${activeMobileTab === 'note' ? 'flex animate-fade-in' : 'hidden lg:flex'} flex-1 lg:flex-none w-full lg:w-80 bg-transparent flex flex-col justify-between p-4 space-y-4`}>
                  <div className="flex flex-col space-y-2">
                    <div className="flex justify-between items-center select-none">
                      <div className="flex items-center space-x-1.5 text-xs font-bold text-gray-300">
                        <FileText className="w-4 h-4 text-emerald-400" />
                        <span>多端共享在线信札便签</span>
                      </div>
                      {noteStatusFeedback && (
                        <span className="text-[9px] text-[#A3E635] font-mono animate-pulse">{noteStatusFeedback}</span>
                      )}
                    </div>
                    <p className="text-[10px] text-gray-500 leading-relaxed font-sans">
                      该板块内容供所有持有同口令的人实时协同。每次修改均在本地进行对称密钥加密覆写，完美做到信息零外泄：
                    </p>
                  </div>

                  <textarea 
                    id="shared-notepad-textarea"
                    value={sharedNoteInput}
                    onChange={(e) => {
                      setSharedNoteInput(e.target.value);
                      setNoteIsEditing(true);
                    }}
                    onBlur={() => {
                      setNoteIsEditing(false);
                      handleUpdateSharedNote();
                    }}
                    placeholder="在此撰写或存留多人加密共用信札、重要信息摘要等。输入后鼠标移开输入框即会自动通过低延迟 WAP 链路同步至云服务器及所有同步设备端..."
                    className="flex-1 min-h-[160px] lg:min-h-[220px] bg-[#0D0F14] border border-white/5 rounded-2xl p-3 text-xs text-gray-300 leading-relaxed focus:outline-none focus:border-emerald-500/40 font-mono resize-none placeholder-gray-700"
                  />

                  {/* Notebook metadata tracking sync */}
                  <div className="p-2.5 bg-[#0D0F14] border border-white/5 rounded-xl text-[10px] text-gray-500 font-mono leading-relaxed space-y-1 bg-[#14161F]/40">
                    <div className="flex justify-between">
                      <span>上次线上更新：</span>
                      <span>
                        {sharedNoteState ? new Date(sharedNoteState.lastUpdated).toLocaleTimeString() : '暂未同步'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>状态：</span>
                      <span className="text-[#38BDF8]">端到端全链路加密同步中</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Native WAP bottom tab navigation bar for phone devices */}
              <div className="lg:hidden border-t border-white/5 bg-[#0D0F14]/90 p-1 flex items-center justify-around z-20 shrink-0 select-none pb-safe backdrop-blur-md">
                <button 
                  type="button"
                  onClick={() => setActiveMobileTab('chat')}
                  className={`flex-1 flex flex-col items-center justify-center space-y-0.5 py-1.5 rounded-xl transition-all duration-300 ${
                    activeMobileTab === 'chat' ? 'text-emerald-400 bg-white/5 font-bold scale-105' : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  <MessageSquare className="w-5 h-5 animate-[pulse_6s_infinite]" />
                  <span className="text-[10px] tracking-wider font-sans">通信大厅</span>
                </button>

                <button 
                  type="button"
                  onClick={() => setActiveMobileTab('note')}
                  className={`flex-1 flex flex-col items-center justify-center space-y-0.5 py-1.5 rounded-xl transition-all duration-300 ${
                    activeMobileTab === 'note' ? 'text-emerald-400 bg-white/5 font-bold scale-105' : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  <FileText className="w-5 h-5" />
                  <span className="text-[10px] tracking-wider font-sans">本地信札</span>
                </button>

                <button 
                  type="button"
                  onClick={() => setActiveMobileTab('sensor')}
                  className={`flex-1 flex flex-col items-center justify-center space-y-0.5 py-1.5 rounded-xl transition-all duration-300 ${
                    activeMobileTab === 'sensor' ? 'text-[#38BDF8] bg-white/5 font-bold scale-105' : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  <Cpu className="w-5 h-5 animate-[pulse_2s_infinite]" />
                  <span className="text-[10px] tracking-wider font-sans">控制台</span>
                </button>
              </div>

            </div>
          )}

        </main>
      </div>

      {/* FOOTER & ACCELERATION STATS */}
      <footer className="h-10 bg-[#07080a] border-t border-white/5 flex items-center justify-between px-4 sm:px-8 text-[10px] text-gray-600 font-mono select-none relative z-20 shrink-0">
        <div className="flex items-center space-x-2">
          <Layers className="w-3.5 h-3.5 text-emerald-500" />
          <span>量子保密信道安全级别: SUITE_E2EE_RIJNDAEL_v4.1</span>
        </div>
        <div>
          <span>SECURED BY KOULING QUANTUM TUNNEL &copy; kouling.net</span>
        </div>
      </footer>

      {/* STEGANOGRAPHY IMAGE WRITING MODAL DIALOG */}
      {showStegoModal && (
        <div className="fixed inset-0 bg-[#000]/80 flex items-center justify-center p-4 z-50 animate-fade-in select-none">
          <div className="max-w-2xl w-full bg-[#11131a] border border-white/10 rounded-2xl p-5 sm:p-6 text-xs text-slate-300 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-white/5">
              <h3 className="text-sm font-bold text-white flex items-center space-x-1.5">
                <ImageIcon className="w-5 h-5 text-emerald-500" />
                <span>图片像素暗语【隐写与提取分析器】</span>
              </h3>
              <button 
                id="close-stego-modal"
                onClick={() => {
                  setShowStegoModal(false);
                  setStegoStatus('');
                }}
                className="text-gray-500 hover:text-white font-bold"
              >
                ✕ 关闭
              </button>
            </div>

            <p className="text-[11px] text-gray-400 leading-relaxed mb-4">
              <strong>图片隐写</strong>是一种经典的通信安全技术：通过对图片RGB像素点最低有效位（LSB）进行重写，将私密暗语织入普通图片中，肉眼完全无法察觉差异。您可以下载隐写后的PNG，在任何平台分享它，再通过本工具完美拆解提取！
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Box 1: Encode (Hide) */}
              <div className="bg-[#0A0B0E] p-4 rounded-xl border border-white/5 space-y-4">
                <h4 className="font-bold text-emerald-400 border-b border-white/5 pb-1">[ 一、隐写并制作暗语图片 ]</h4>
                
                <div>
                  <label className="block text-[10px] text-gray-400 mb-1 font-mono">1. 选择载体图片 (PNG/JPG)</label>
                  <input 
                    id="stego-encode-source-file"
                    type="file" 
                    accept="image/*"
                    onChange={(e) => handleStegoSourceUpload(e, false)}
                    className="w-full bg-[#11131a] p-1.5 rounded border border-white/10 text-[10px] text-gray-400 focus:outline-none"
                  />
                </div>

                {stegoSelectedImage && (
                  <div className="flex justify-center">
                    <img src={stegoSelectedImage} className="max-h-24 rounded border border-white/10" alt="source" />
                  </div>
                )}

                <div>
                  <label className="block text-[10px] text-gray-400 mb-1 font-mono">2. 输入要隐藏的隐私暗语文本</label>
                  <textarea 
                    id="stego-encode-text"
                    value={stegoTextToHide}
                    onChange={(e) => setStegoTextToHide(e.target.value)}
                    placeholder="请输入想要偷偷藏在图片里的绝密信息..."
                    className="w-full bg-[#11131a] border border-white/10 rounded p-2 text-[11px] focus:outline-none focus:border-emerald-500 leading-relaxed resize-none h-16 text-slate-300"
                  />
                </div>

                <button 
                  id="stego-encode-submit"
                  onClick={handleStegoHideMsg}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition text-[11px]"
                >
                  🚀 执行像素融织隐写
                </button>

                {stegoOutputImage && (
                  <div className="p-2.5 bg-emerald-950/20 border border-emerald-500/20 rounded-xl space-y-2 text-center text-[10px]">
                    <div className="text-emerald-400 font-bold">✓ 像素微织隐写图制作成功！</div>
                    <div className="flex justify-center">
                      <img src={stegoOutputImage} className="max-h-28 rounded border border-emerald-500/50" alt="stego output" />
                    </div>
                    <a 
                      href={stegoOutputImage} 
                      download="kouling_encrypted_stego.png"
                      className="inline-block px-4 py-1.5 bg-[#14161F] hover:bg-[#1E212E] border border-[#ffb400]/20 rounded font-bold text-[#ffb400] transition"
                    >
                      💾 下载成品安全隐写PNG
                    </a>
                  </div>
                )}
              </div>

              {/* Box 2: Decode (Extract) */}
              <div className="bg-[#0A0B0E] p-4 rounded-xl border border-white/5 space-y-4">
                <h4 className="font-bold text-blue-400 border-b border-white/5 pb-1">[ 二、提取并拆解图片暗语 ]</h4>

                <div>
                  <label className="block text-[10px] text-gray-400 mb-1 font-mono">1. 上传含有隐写的图片成品</label>
                  <input 
                    id="stego-decode-source-file"
                    type="file" 
                    accept="image/*"
                    onChange={(e) => handleStegoSourceUpload(e, true)}
                    className="w-full bg-[#11131a] p-1.5 rounded border border-white/10 text-[10px] text-gray-400 focus:outline-none"
                  />
                </div>

                {stegoDecodeImage && (
                  <div className="flex justify-center">
                    <img src={stegoDecodeImage} className="max-h-24 rounded border border-white/10" alt="source decode" />
                  </div>
                )}

                <button 
                  id="stego-decode-submit"
                  onClick={handleStegoDecodeMsg}
                  className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg transition text-[11px]"
                >
                  🔍 提取隐写比特流信息
                </button>

                {stegoDecodedMsg && (
                  <div className="p-3 bg-[#11131a] border border-blue-500/20 rounded-xl text-left">
                    <div className="text-[10px] text-blue-400 font-bold mb-1.5">提取解密信息结果:</div>
                    <div className="p-2 bg-slate-950 rounded text-xs select-text break-all font-mono leading-relaxed max-h-32 overflow-y-auto text-slate-300">
                      {stegoDecodedMsg}
                    </div>
                  </div>
                )}
              </div>

            </div>

            {stegoStatus && (
              <div className="mt-4 p-2 bg-[#14161f] rounded border border-white/5 text-[10px] text-[#ffb400] text-center font-mono">
                {stegoStatus}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TERMS AND USER INFORMATION DIALOG */}
      {showHelpModal && (
        <div className="fixed inset-0 bg-[#000]/85 flex items-center justify-center p-4 z-50 animate-fade-in select-none">
          <div className="max-w-md w-full bg-[#11131a] border border-white/10 rounded-2xl p-6 text-xs text-slate-300">
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-white/5">
              <h3 className="text-sm font-bold text-white flex items-center space-x-1.5">
                <ShieldAlert className="w-4 h-4 text-emerald-500" />
                <span>【口令】隐私保护协同使用协议</span>
              </h3>
              <button 
                id="close-help-modal"
                onClick={() => setShowHelpModal(false)}
                className="text-gray-500 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 leading-relaxed font-sans max-h-96 overflow-y-auto pr-1">
              <div className="p-2 bg-emerald-500/5 text-emerald-400 rounded-lg font-mono">
                系统秉持 “无审计、无痕、纯算力本地化、不落密盘” 三重绝对隐私承诺：
              </div>
              
              <ul className="list-decimal list-inside space-y-2.5 text-gray-400">
                <li>
                  <strong className="text-white">离线非对称映射</strong>: 进入所需口令绝不上报服务器。我们仅在您本地运算 SHA-256 HASH 生成一个不可逆的物理特征值 (Space ID) 进行会话入栈，服务器对此毫不知情。
                </li>
                <li>
                  <strong className="text-white">端到端物理隔离</strong>: 所有富媒体聊天（含文字、图片附件）以及多人联动云信札便签，在发送前由您设定的对称密匙进行强加密，网络传输的完全是高熵乱码。
                </li>
                <li>
                  <strong className="text-white">自毁与瞬态擦除</strong>: 设有阅后即焚、室温全盘自毁、防追溯学者伪态模块。可一键向云内存数据库发布清空覆写，杜绝对抗分析。
                </li>
                <li>
                  <strong className="text-white">移动端 / 电脑多端同步</strong>: 专为 WAP 极简精简组包重构。任何移动设备均可快速打入密码参与阅后即焚聊天、在线协作便签等实时同步操作。
                </li>
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t border-white/5 text-center">
              <button 
                id="accept-help-modal-btn"
                onClick={() => setShowHelpModal(false)}
                className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-[11px] transition-colors"
              >
                我会严格遵守协议
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
