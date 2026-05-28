import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Terminal, 
  EyeOff, 
  Zap, 
  Key, 
  Trash2, 
  Compass, 
  HelpCircle, 
  TrendingUp, 
  Search,
  Sparkles,
  Lock,
  ArrowLeft,
  Flame,
  Binary
} from 'lucide-react';
import { motion } from 'motion/react';
import { deriveSpaceId, deriveEncrypterKey } from '../utils/crypto';

interface MasterCypherProps {
  onBack: () => void;
  onSelectPasscode: (pass: string) => void;
}

export default function MasterCypher({ onBack, onSelectPasscode }: MasterCypherProps) {
  const [activeTab, setActiveTab] = useState<'crypto' | 'stego' | 'burn' | 'decoy'>('crypto');
  
  // Tab 1 States: Interactive SHA-256 Mapper
  const [demoPass, setDemoPass] = useState('MySecretKey123');
  const [derivedSpace, setDerivedSpace] = useState('');
  const [derivedKey, setDerivedKey] = useState('');

  // Tab 3 States: Detonation Countdown Mockup
  const [detonateActive, setDetonateActive] = useState(false);
  const [detonateCountdown, setDetonateCountdown] = useState(10);
  const [isBlasted, setIsBlasted] = useState(false);

  // Auto update mapping simulation
  useEffect(() => {
    if (demoPass.trim()) {
      try {
        setDerivedSpace(deriveSpaceId(demoPass));
        setDerivedKey(deriveEncrypterKey(demoPass).substring(0, 32));
      } catch (e) {
        // Fallback
      }
    } else {
      setDerivedSpace('');
      setDerivedKey('');
    }
  }, [demoPass]);

  // Handle detonation timeline
  useEffect(() => {
    if (!detonateActive) return;
    if (detonateCountdown <= 0) {
      setIsBlasted(true);
      setDetonateActive(false);
      return;
    }
    const timer = setTimeout(() => {
      setDetonateCountdown(prev => prev - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [detonateActive, detonateCountdown]);

  const handleResetDetonation = () => {
    setDetonateActive(false);
    setDetonateCountdown(10);
    setIsBlasted(false);
  };

  return (
    <div id="master-cypher-page" className="flex-grow flex flex-col bg-[#0A0B0E] text-slate-300 relative overflow-y-auto">
      {/* Decorative neon quantum mesh pattern */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Cyber Panel Container */}
      <div className="max-w-4xl w-full mx-auto p-4 sm:p-8 flex-1 flex flex-col justify-between">
        
        {/* Header telemetry and navigations */}
        <div className="space-y-4 mb-8">
          <div className="flex items-center justify-between border-b border-white/5 pb-4">
            <button 
              id="back-to-main-btn"
              onClick={onBack}
              className="flex items-center space-x-2 text-xs font-mono tracking-wider font-bold text-emerald-400 hover:text-emerald-300 transition-colors bg-emerald-500/5 hover:bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20 shadow-md"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>返回安全密道入口</span>
            </button>
            <div className="flex items-center space-x-3 text-[10px] text-gray-500 font-mono">
              <span className="flex items-center"><Terminal className="w-3 h-3 text-cyan-400 mr-1" /> 核心控制台: 加密活跃中</span>
              <span className="hidden sm:inline">|</span>
              <span className="hidden sm:inline">标准算法: 高保真对称加密 AES-256</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-emerald-400 animate-pulse" />
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-widest uppercase">
                玩转口令 · 宇宙未来感加密指南
              </h1>
            </div>
            <p className="text-xs text-gray-400 max-w-2xl leading-relaxed">
              为您揭开「口令密道」核心底层科技的面纱。这里包含实时的密匙衍生调试器、像素隐写科普矩阵，以及阅后自毁的激光裂解模拟系统。交互操作，极速畅玩！
            </p>
          </div>
        </div>

        {/* Sci-fi Tab Controller */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-6">
          <button
            id="tab-crypto"
            onClick={() => setActiveTab('crypto')}
            className={`py-3 px-4 border text-left rounded-xl transition-all ${
              activeTab === 'crypto' 
                ? 'bg-emerald-500/10 border-emerald-500/40 text-white shadow-lg shadow-emerald-500/5' 
                : 'bg-white/2 hover:bg-white/5 border-white/5 text-gray-400 hover:text-gray-200'
            }`}
          >
            <div className="flex items-center space-x-2">
              <ShieldCheck className={`w-4 h-4 ${activeTab === 'crypto' ? 'text-emerald-400' : 'text-gray-500'}`} />
              <span className="text-xs font-bold font-mono">1. 离线哈希映射</span>
            </div>
            <p className="text-[10px] text-gray-500 mt-1 truncate">密码衍生的空间安全域</p>
          </button>

          <button
            id="tab-stego"
            onClick={() => setActiveTab('stego')}
            className={`py-3 px-4 border text-left rounded-xl transition-all ${
              activeTab === 'stego' 
                ? 'bg-emerald-500/10 border-emerald-500/40 text-white shadow-lg shadow-emerald-500/5' 
                : 'bg-white/2 hover:bg-white/5 border-white/5 text-gray-400 hover:text-gray-200'
            }`}
          >
            <div className="flex items-center space-x-2">
              <Binary className={`w-4 h-4 ${activeTab === 'stego' ? 'text-emerald-400' : 'text-gray-500'}`} />
              <span className="text-xs font-bold font-mono">2. 最低有效位隐写</span>
            </div>
            <p className="text-[10px] text-gray-500 mt-1 truncate">把暗语织入图片像素</p>
          </button>

          <button
            id="tab-burn"
            onClick={() => setActiveTab('burn')}
            className={`py-3 px-4 border text-left rounded-xl transition-all ${
              activeTab === 'burn' 
                ? 'bg-emerald-500/10 border-emerald-500/40 text-white shadow-lg shadow-emerald-500/5' 
                : 'bg-white/2 hover:bg-white/5 border-white/5 text-gray-400 hover:text-gray-200'
            }`}
          >
            <div className="flex items-center space-x-2">
              <Flame className={`w-4 h-4 ${activeTab === 'burn' ? 'text-emerald-400' : 'text-gray-500'}`} />
              <span className="text-xs font-bold font-mono">3. 核裂自毁装置</span>
            </div>
            <p className="text-[10px] text-gray-500 mt-1 truncate">多端同步阅后即焚</p>
          </button>

          <button
            id="tab-decoy"
            onClick={() => setActiveTab('decoy')}
            className={`py-3 px-4 border text-left rounded-xl transition-all ${
              activeTab === 'decoy' 
                ? 'bg-emerald-500/10 border-emerald-500/40 text-white shadow-lg shadow-emerald-500/5' 
                : 'bg-white/2 hover:bg-white/5 border-white/5 text-gray-400 hover:text-gray-200'
            }`}
          >
            <div className="flex items-center space-x-2">
              <EyeOff className={`w-4 h-4 ${activeTab === 'decoy' ? 'text-emerald-400' : 'text-gray-500'}`} />
              <span className="text-xs font-bold font-mono">4. 伪装掩护外壳</span>
            </div>
            <p className="text-[10px] text-gray-500 mt-1 truncate">学者工作服防追踪</p>
          </button>
        </div>

        {/* Tab Contents */}
        <div className="flex-1 bg-[#0D0F14]/70 border border-white/5 p-4 sm:p-6 rounded-2xl relative mb-6">
          
          {/* Tab 1: Offline Hash derivation */}
          {activeTab === 'crypto' && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-emerald-400 font-mono">【口令哈希运算与离线密匙衍生演示】</h3>
                <span className="text-[10px] text-emerald-500 font-mono p-1 px-2 rounded-md bg-emerald-500/10">SHA-256 ZERO-KNOWLEDGE</span>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed font-sans">
                当您在框内输入“口令”时，算法直接在您手头的<strong>浏览器本地</strong>将口令转化为两种形态。真实的密码绝对不会提交给云服务器。云服务器甚至不知道你的实际密码是什么！
              </p>

              {/* Mapper playground */}
              <div className="space-y-4 bg-black/40 p-4 sm:p-5 rounded-xl border border-white/5">
                <div>
                  <label className="block text-[10px] text-gray-500 font-mono uppercase mb-1.5">输入您的自定义口令并开始测试：</label>
                  <input
                    id="guide-pass-input"
                    type="text"
                    value={demoPass}
                    onChange={(e) => setDemoPass(e.target.value)}
                    className="w-full bg-[#0D0F14] border border-white/10 rounded-lg py-2.5 px-3 text-xs text-emerald-400 focus:outline-none focus:border-emerald-500/50 font-mono"
                  />
                </div>

                <div className="space-y-3.5 text-xs">
                  <div className="space-y-1">
                    <span className="text-[10px] text-gray-500 font-mono block">1. 衍生会话空间 Space ID (作为云端定位标记，绝不上报密码)</span>
                    <div className="p-2 bg-[#0A0B0E] border border-white/5 rounded font-mono text-[10px] text-cyan-400 break-all select-all">
                      {derivedSpace || '正在生成...'}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-gray-500 font-mono block">2. 衍生对称加解密密钥 Encrypter Key (在浏览器本地作为钥匙，不上传服务器)</span>
                    <div className="p-2 bg-[#0A0B0E] border border-white/5 rounded font-mono text-[10px] text-emerald-400 break-all select-all">
                      {derivedKey ? `${derivedKey}********************************` : '正在生成...'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-3.5 bg-emerald-950/10 border border-emerald-500/10 rounded-xl text-xs flex items-start space-x-2 text-slate-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div className="leading-relaxed font-sans">
                  <strong>安全结论</strong>：正因为如此，在云数据库里，我们仅依据 Space ID 进行归档并传输高度扭曲的高熵密文块。任何人（甚至是云服务提供商）一旦没有这一串<strong>本地对称密钥</strong>，在超级电脑上要暴力拆解您的消息也需要耗费数亿亿年之久。
                </div>
              </div>

              {/* Try trigger from guide */}
              <div className="text-right">
                <button
                  id="use-guide-pass-btn"
                  onClick={() => {
                    onSelectPasscode(demoPass);
                  }}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-xs transition-colors"
                >
                  直接使用此口令极速进入通道
                </button>
              </div>
            </motion.div>
          )}

          {/* Tab 2: LSB Steganography Details */}
          {activeTab === 'stego' && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-blue-400 font-mono">【像素最低有效位（LSB）隐写原理】</h3>
                <span className="text-[10px] text-blue-400 font-mono p-1 px-2 rounded-md bg-blue-500/10">LSB PIXEL MATRIX</span>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed font-sans">
                当您想在公开的网络渠道安全传递密信、或者保存凭证，可以使用我们提供的<strong>隐写器</strong>。它将文本的数据流拆成二进制的零和一，悄悄插进图片各像素点
                <code className="text-blue-400 font-mono bg-blue-500/5 px-1 ml-1 rounded">Red / Green / Blue</code> 的二进制最低一位。
              </p>

              {/* LSB Demonstration matrix */}
              <div className="bg-black/40 p-4 sm:p-5 rounded-xl border border-blue-500/15 space-y-4">
                <div className="text-[11px] text-slate-300 font-mono">
                  🔬 <strong>微观像素重绘模拟 (肉眼极难觉察)</strong>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-[#0A0B0E] p-3 rounded-lg border border-white/5 space-y-2 text-center">
                    <span className="text-[10px] text-gray-500 uppercase block font-mono">普通未隐写像素 (RGB)</span>
                    <div className="w-10 h-10 bg-[#e11d48] rounded mx-auto border border-white/20"></div>
                    <div className="text-[10px] font-mono space-y-0.5 text-gray-400">
                      <div>R: <span className="text-rose-500">225</span> (1110000<strong className="text-white">1</strong>)</div>
                      <div>G: <span className="text-emerald-500">29</span> (0001110<strong className="text-white">1</strong>)</div>
                      <div>B: <span className="text-blue-500">72</span> (0010010<strong className="text-white">0</strong>)</div>
                    </div>
                  </div>

                  <div className="bg-[#0A0B0E] p-3 rounded-lg border border-white/5 space-y-2 text-center">
                    <span className="text-[10px] text-[#ffb400] uppercase block font-mono">已织入比特 “信信” 像素流</span>
                    <div className="w-10 h-10 bg-[#e11d47] rounded mx-auto border border-emerald-500/30"></div>
                    <div className="text-[10px] font-mono space-y-0.5 text-gray-400">
                      <div>R: <span className="text-rose-500">225</span> (1110000<strong className="text-[#38bdf8]">1</strong>) <span className="text-blue-400">[H]</span></div>
                      <div>G: <span className="text-emerald-500">29</span> (0001110<strong className="text-[#38bdf8]">1</strong>) <span className="text-blue-400">[I]</span></div>
                      <div>B: <span className="text-blue-500">71</span> (0010010<strong className="text-[#38bdf8]">1</strong>) <span className="text-[#a3e635]">[D]*</span></div>
                    </div>
                  </div>
                </div>

                <p className="text-[10px] text-gray-500 text-center italic">
                  * 仅改变了最低 1 位数（Blue 颜色偏差仅仅 1 / 255 亮度分量），生成出的 PNG 具有无视平台审查、肉眼绝对一致的极强隐匿性。
                </p>
              </div>

              <div className="p-3 bg-blue-950/10 border border-blue-500/10 rounded-xl text-xs space-y-1 text-slate-300 font-sans">
                <strong>玩转玩法</strong>:
                <ol className="list-decimal list-inside space-y-1 text-[11px] text-gray-400">
                  <li>在侧边栏点击 <strong className="text-white">图片水印暗语隐写器</strong>，挑选一张好看的图片上传。</li>
                  <li>键入您要掩护的信息（如交易口令、秘钥口令等），然后一键合成生成并下载安全隐写后的 PNG。</li>
                  <li>您可以随意将此 PNG 发给别人，接收人用相同工具解析便可原原本本剥离提取出文字。</li>
                </ol>
              </div>
            </motion.div>
          )}

          {/* Tab 3: Burn Mechanism Detonator */}
          {activeTab === 'burn' && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-orange-400 font-mono">【云内存原子级：阅后即焚自毁演示】</h3>
                <span className="text-[10px] text-orange-400 font-mono p-1 px-2 rounded-md bg-orange-500/10 font-bold">THERMAL DETONATION</span>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed font-sans">
                对于敏感度绝高、见光即死的短期命令或绝密口令，我们提供云服务器<strong>同步原子级销毁机制</strong>。当任意一端终端打开消息后，自毁倒数自动多段设备、云端缓存同步触发销毁！
              </p>

              {/* Burning Live Simulation */}
              <div className="bg-black/40 p-5 rounded-xl border border-orange-500/20 text-center space-y-4">
                <span className="text-[10px] text-gray-500 font-mono block uppercase">焚化自毁模拟沙箱 (Interactive Sandbox)</span>
                
                <div className="relative max-w-sm mx-auto bg-[#14161F] border border-white/5 p-4 rounded-xl shadow-lg">
                  {!isBlasted ? (
                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-[9px] text-slate-500 font-mono">
                        <span className="text-amber-500 animate-pulse font-bold">● CLAS-A SECURE_BURNABLE</span>
                        <span>TX_ID: 108420-W</span>
                      </div>
                      <div className="text-xs text-slate-200 bg-black/30 p-2.5 rounded border border-white/5 break-all font-mono">
                        绝密口令: <span className="text-rose-400 font-bold">VERNAM_CIPHER_CORE_2026</span>
                      </div>
                      
                      {detonateActive ? (
                        <div className="bg-red-500/10 text-red-400 py-1 cursor-not-allowed border border-red-500/20 text-[10px] rounded font-bold animate-pulse text-center">
                          ⚠️ 触发正在裂解... 剩余倒数: {detonateCountdown}s
                        </div>
                      ) : (
                        <button
                          id="trigger-guide-burn-btn"
                          onClick={() => setDetonateActive(true)}
                          className="w-full py-1 text-[10px] bg-red-600/25 hover:bg-red-600 border border-red-500/30 text-rose-100 hover:text-white font-bold rounded transition-all transform hover:scale-102"
                        >
                          🔥 立即触发模拟阅读（开始10s自毁）
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="py-4 space-y-2 animate-pulse">
                      <div className="text-red-500 font-mono text-xs font-bold font-black">💥 MESSAGE_ incinerated</div>
                      <div className="text-[10px] text-gray-600 font-mono select-none">
                        CLOUD_DATA_CLEARED_OVERWRITTEN_WITH_ENTROPY
                      </div>
                      <button
                        id="reset-guide-burn-btn"
                        onClick={handleResetDetonation}
                        className="mt-2 text-[9px] text-[#22c55e] border border-[#22c55e]/20 bg-emerald-500/5 hover:bg-emerald-500/15 p-1 px-2.5 rounded"
                      >
                        [ 重载模拟沙盒 ]
                      </button>
                    </div>
                  )}

                  {/* Cyber Laser shredder visual effect indicator */}
                  {detonateActive && (
                    <div className="absolute left-0 right-0 h-[2px] bg-red-500 animate-ping opacity-60" style={{ top: `${(10 - detonateCountdown) * 10}%` }}></div>
                  )}
                </div>
              </div>

              <div className="p-3 bg-orange-950/10 border border-orange-500/10 rounded-xl leading-relaxed text-xs text-slate-300">
                <strong>绝对物理湮灭</strong>: 云端数据库绝不保留自毁历史归档，一旦倒计时到达零，内存将立刻发生彻底重度内存覆写（RAM Scrubbing），无法发生任何系统级反格式化找回，坚如磐石。
              </div>
            </motion.div>
          )}

          {/* Tab 4: Decoy Info */}
          {activeTab === 'decoy' && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#A3E635] font-mono">【隐蔽防物理核查：伪装学者外壳】</h3>
                <span className="text-[10px] text-[#A3E635] font-mono p-1 px-2 rounded-md bg-lime-500/10 font-bold">INTELLIGENT INTEGRAL SHELL</span>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed font-sans">
                如果在公众场合、或临时面临物理抽查，需要打开手机/电脑网页，直接输入您的涉密高能暗语是一件高危行为。为了您的生存生存安全，我们特别开发了<strong>学者伪态工作面</strong>。
              </p>

              {/* Informative Grid for Decoy */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-[#0A0B0E] p-3 rounded-xl border border-white/5 hover:border-lime-500/20 transition-all font-mono space-y-2">
                  <span className="text-[11px] text-lime-400 font-bold">1. 口令【todo】</span>
                  <p className="text-[10px] text-gray-500 leading-relaxed">
                    输入此口令，将跳转到高仿真度的「学者任务TODO看板」，支持真实的任务增加、分类过滤和删除，极其逼真，宛如一个纯净的个人成长网站。
                  </p>
                </div>

                <div className="bg-[#0A0B0E] p-3 rounded-xl border border-white/5 hover:border-lime-500/20 transition-all font-mono space-y-2">
                  <span className="text-[11px] text-lime-400 font-bold">2. 口令【notes】</span>
                  <p className="text-[10px] text-gray-500 leading-relaxed">
                    输入此口令将开启一个支持导出成富文本、自动保存功能的「草稿记事本」，在表面看完全没有涉密交友通道的任何痕迹。
                  </p>
                </div>

                <div className="bg-[#0A0B0E] p-3 rounded-xl border border-white/5 hover:border-lime-500/20 transition-all font-mono space-y-2">
                  <span className="text-[11px] text-lime-400 font-bold">3. 口令【123456】</span>
                  <p className="text-[10px] text-gray-500 leading-relaxed">
                    打开一个极其古典且完美精确的科学计算器工具。点击数字、算术平方根等一律给出百分之百精准回执。
                  </p>
                </div>
              </div>

              <div className="p-3 bg-lime-950/10 border border-lime-500/10 rounded-xl leading-relaxed text-xs text-slate-300">
                💡 <strong>回退密道热键</strong>: 如果您在伪装面板里想要重度退回到真实的暗语登录大门，我们专门埋藏了物理双击。在任何伪装面板里的<strong>最底部版本水印处进行迅速的双击</strong>，将秒级闪电注销，退回网关。
              </div>

              <div className="flex justify-center pt-2">
                <button
                  id="try-decoy-todo-btn"
                  onClick={() => {
                    onSelectPasscode('todo');
                  }}
                  className="px-5 py-2.5 bg-lime-750/30 hover:bg-lime-750 border border-lime-500/30 text-lime-300 hover:text-white font-bold rounded-xl text-xs transition-all animate-bounce"
                >
                  🚀 体验伪装“待办事项(todo)”密道
                </button>
              </div>
            </motion.div>
          )}

        </div>

        {/* Dynamic telemetry grid footer */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-emerald-500/5 rounded-xl border border-emerald-500/10 font-mono text-[10px] text-gray-400">
          <div className="space-y-0.5">
            <span className="text-slate-500 block">量子加密算法:</span>
            <span className="text-emerald-400 font-bold">对称流式 VERNAM</span>
          </div>
          <div className="space-y-0.5">
            <span className="text-slate-500 block">像素隐写引擎:</span>
            <span className="text-emerald-400 font-bold">最低有效位 LSB-8B</span>
          </div>
          <div className="space-y-0.5">
            <span className="text-slate-500 block">会话销毁技术:</span>
            <span className="text-cyan-400 font-bold">原子擦除即时覆写</span>
          </div>
          <div className="space-y-0.5">
            <span className="text-slate-500 block">WAP同步信道:</span>
            <span className="text-cyan-400 font-bold">极速抗丢包分流</span>
          </div>
        </div>

      </div>
    </div>
  );
}
