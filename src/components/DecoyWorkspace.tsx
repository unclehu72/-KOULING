/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  CheckSquare, 
  Square, 
  Trash2, 
  Plus, 
  BookOpen, 
  CheckCircle, 
  Clock, 
  Search, 
  Sliders, 
  Calendar, 
  FileText, 
  ChevronRight,
  Sparkles,
  Info
} from 'lucide-react';

interface Todo {
  id: string;
  text: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
}

interface Note {
  id: string;
  title: string;
  content: string;
  category: string;
  updatedAt: string;
}

interface DecoyWorkspaceProps {
  decoyType: 'todo' | 'notes' | 'calculator';
  onExit: () => void;
}

export default function DecoyWorkspace({ decoyType, onExit }: DecoyWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<'plan' | 'notes' | 'settings'>('plan');
  
  // Simulated State for Todo
  const [todos, setTodos] = useState<Todo[]>(() => {
    const saved = localStorage.getItem('decoy_todos');
    if (saved) return JSON.parse(saved);
    return [
      { id: '1', text: '完成本周读书笔记与摘要', completed: true, priority: 'medium' },
      { id: '2', text: '整理下学期学术课程大纲', completed: false, priority: 'high' },
      { id: '3', text: '备份实验室基础物理演练数据', completed: false, priority: 'low' },
      { id: '4', text: '给台式电脑进行磁盘清理及系统升级', completed: false, priority: 'low' }
    ];
  });

  // Simulated State for Notes
  const [notes, setNotes] = useState<Note[]>(() => {
    const saved = localStorage.getItem('decoy_notes');
    if (saved) return JSON.parse(saved);
    return [
      { id: '1', title: '《全球通史》第三章阅读随笔', content: '文明的发展是多源头并进的。在两河流域、尼罗河流域、印度河流域以及黄河流域，由于地理气候条件的独特性变迁，滋养了各自具有顽强生命力的古代原生礼仪和政治架构。核心在于水利系统的统筹规划与管理机制。', category: '历史人文', updatedAt: '2026-05-18 14:32' },
      { id: '2', title: '高能物理与宏观宇宙常数假设', content: '爱因斯坦宇宙项最初是为了维持静水压平衡引出的，其物理属性与真空极化能密度吻合。近期超新星红移演测数据提示暗能量密度在大尺度上具有动力学波动可能，值得持续关注。', category: '科普研究', updatedAt: '2026-05-24 09:15' },
      { id: '3', title: '日常待办与生活管理方案备忘', content: '周一去图书馆还书；周三给绿植浇透水；每月10号缴纳电费。减少过度碎片化阅读，保证晚上23:00前入睡以养护精力。', category: '生活计划', updatedAt: '2026-05-28 12:00' }
    ];
  });

  // Editor states
  const [newTodoText, setNewTodoText] = useState('');
  const [selectedTodoPriority, setSelectedTodoPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [selectedNote, setSelectedNote] = useState<Note | null>(notes[0] || null);
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [noteTitleInput, setNoteTitleInput] = useState('');
  const [noteContentInput, setNoteContentInput] = useState('');
  const [noteCategoryInput, setNoteCategoryInput] = useState('个人记录');

  // Sync to local storage for authentic persistence
  useEffect(() => {
    localStorage.setItem('decoy_todos', JSON.stringify(todos));
  }, [todos]);

  useEffect(() => {
    localStorage.setItem('decoy_notes', JSON.stringify(notes));
  }, [notes]);

  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodoText.trim()) return;
    const newTodo: Todo = {
      id: Date.now().toString(),
      text: newTodoText.trim(),
      completed: false,
      priority: selectedTodoPriority
    };
    setTodos([newTodo, ...todos]);
    setNewTodoText('');
  };

  const toggleTodo = (id: string) => {
    setTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter(t => t.id !== id));
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitleInput.trim() || !noteContentInput.trim()) return;

    if (isAddingNote) {
      const newNote: Note = {
        id: Date.now().toString(),
        title: noteTitleInput.trim(),
        content: noteContentInput.trim(),
        category: noteCategoryInput,
        updatedAt: new Date().toISOString().substring(0, 16).replace('T', ' ')
      };
      setNotes([newNote, ...notes]);
      setSelectedNote(newNote);
      setIsAddingNote(false);
    } else if (selectedNote) {
      const updated = notes.map(n => n.id === selectedNote.id ? {
        ...n,
        title: noteTitleInput.trim(),
        content: noteContentInput.trim(),
        category: noteCategoryInput,
        updatedAt: new Date().toISOString().substring(0, 16).replace('T', ' ')
      } : n);
      setNotes(updated);
      setSelectedNote(updated.find(n => n.id === selectedNote.id) || null);
    }
  };

  const startNewNote = () => {
    setIsAddingNote(true);
    setNoteTitleInput('');
    setNoteContentInput('');
    setNoteCategoryInput('读书随感');
    setSelectedNote(null);
  };

  const selectNoteForEdit = (note: Note) => {
    setIsAddingNote(false);
    setSelectedNote(note);
    setNoteTitleInput(note.title);
    setNoteContentInput(note.content);
    setNoteCategoryInput(note.category);
  };

  const deleteNote = (id: string) => {
    const remaining = notes.filter(n => n.id !== id);
    setNotes(remaining);
    if (selectedNote?.id === id) {
      setSelectedNote(remaining[0] || null);
    }
  };

  // Exit trigger with safety confirmation: double click watermark
  const [clickCount, setClickCount] = useState(0);
  const handleExitClicks = () => {
    const next = clickCount + 1;
    if (next >= 4) {
      onExit(); // Exit back to standard secret login screen
      setClickCount(0);
    } else {
      setClickCount(next);
      // Auto reset click counts after 3s
      setTimeout(() => setClickCount(0), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-slate-200">
      {/* Decoy Navigation Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <BookOpen className="w-5 h-5 text-emerald-600" />
          <span className="font-semibold text-slate-800 tracking-tight">学者空间 · 效率工具 v2.4.1</span>
        </div>
        <div className="flex space-x-1">
          <button 
            id="decoy-tab-plan"
            onClick={() => setActiveTab('plan')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${
              activeTab === 'plan' 
                ? 'bg-emerald-50 text-emerald-700' 
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            日常日志
          </button>
          <button 
            id="decoy-tab-notes"
            onClick={() => setActiveTab('notes')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${
              activeTab === 'notes' 
                ? 'bg-emerald-50 text-emerald-700' 
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            阅读专栏
          </button>
          <button 
            id="decoy-tab-settings"
            onClick={() => setActiveTab('settings')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${
              activeTab === 'settings' 
                ? 'bg-emerald-50 text-emerald-700' 
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            关于
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex flex-col max-w-4xl w-full mx-auto p-4 md:py-6">
        
        {/* Dynamic Inner Tab: Plan */}
        {activeTab === 'plan' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1">
            {/* Left Box: Dashboard Widget */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col space-y-4 h-fit">
              <div className="flex items-center space-x-3 text-slate-700">
                <Calendar className="w-4 h-4 text-emerald-600" />
                <h3 className="font-semibold text-sm">今日工作摘要</h3>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs text-slate-500">
                  <span>总计进度</span>
                  <span>
                    {todos.length > 0 ? Math.round((todos.filter(t => t.completed).length / todos.length) * 100) : 0}%
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-emerald-500 h-full transition-all duration-300"
                    style={{ width: `${todos.length > 0 ? (todos.filter(t => t.completed).length / todos.length) * 100 : 0}%` }}
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2 text-center">
                <div className="p-2 bg-slate-50 rounded-lg">
                  <div className="text-sm font-bold text-slate-700">{todos.length}</div>
                  <div className="text-[10px] text-slate-400">总任务</div>
                </div>
                <div className="p-2 bg-slate-50 rounded-lg">
                  <div className="text-sm font-bold text-emerald-600">{todos.filter(t => t.completed).length}</div>
                  <div className="text-[10px] text-slate-400">已完成</div>
                </div>
                <div className="p-2 bg-slate-50 rounded-lg">
                  <div className="text-sm font-bold text-amber-500">{todos.filter(t => !t.completed).length}</div>
                  <div className="text-[10px] text-slate-400">进行中</div>
                </div>
              </div>
              <div className="text-[11px] text-slate-400 pt-1 leading-relaxed">
                * 本地学者笔记本仅支持离线记录，所有数据储存于沙盒沙箱中，安全环保。
              </div>
            </div>

            {/* Right Box: App Todo manager */}
            <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col h-[520px]">
              <h2 className="text-base font-bold text-slate-800 mb-4 flex items-center">
                <CheckSquare className="w-4 h-4 text-emerald-600 mr-2" />
                日常待办事项
              </h2>

              <form onSubmit={handleAddTodo} className="flex gap-2 mb-4">
                <input 
                  id="decoy-todo-input"
                  type="text"
                  placeholder="添加新的学术任务..."
                  value={newTodoText}
                  onChange={(e) => setNewTodoText(e.target.value)}
                  className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-slate-50"
                />
                <select 
                  id="decoy-todo-priority"
                  value={selectedTodoPriority}
                  onChange={(e) => setSelectedTodoPriority(e.target.value as any)}
                  className="px-2 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:outline-none text-slate-600"
                >
                  <option value="high">高优先级</option>
                  <option value="medium">中优先级</option>
                  <option value="low">低优先级</option>
                </select>
                <button 
                  id="decoy-todo-add"
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-xl text-xs font-semibold flex items-center shrink-0 transition"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" /> 添加
                </button>
              </form>

              {/* Scrollable Todo list */}
              <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                {todos.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 text-xs">
                    暂学无事，惬意轻松。
                  </div>
                ) : (
                  todos.map(todo => (
                    <div 
                      key={todo.id}
                      className={`p-3 rounded-xl border flex items-center justify-between transition ${
                        todo.completed 
                          ? 'bg-slate-50/50 border-slate-100/80 text-slate-400' 
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center space-x-3 flex-1 min-w-0">
                        <button
                          id={`toggle-todo-${todo.id}`}
                          type="button" 
                          onClick={() => toggleTodo(todo.id)}
                          className="text-slate-400 hover:text-emerald-600 shrink-0"
                        >
                          {todo.completed ? (
                            <CheckCircle className="w-5 h-5 text-emerald-500" />
                          ) : (
                            <Square className="w-5 h-5 text-slate-300" />
                          )}
                        </button>
                        <span className={`text-sm tracking-wide truncate ${todo.completed ? 'line-through' : 'text-slate-700'}`}>
                          {todo.text}
                        </span>
                        {!todo.completed && (
                          <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase shrink-0 ${
                            todo.priority === 'high' 
                              ? 'bg-rose-50 text-rose-600' 
                              : todo.priority === 'medium'
                                ? 'bg-amber-50 text-amber-600'
                                : 'bg-slate-100 text-slate-500'
                          }`}>
                            {todo.priority === 'high' ? '高' : todo.priority === 'medium' ? '中' : '低'}
                          </span>
                        )}
                      </div>
                      <button 
                        id={`delete-todo-${todo.id}`}
                        onClick={() => deleteTodo(todo.id)}
                        className="text-slate-300 hover:text-rose-500 p-1 rounded-lg transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Dynamic Inner Tab: Notes */}
        {activeTab === 'notes' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1 h-[530px]">
            {/* Note list menu */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col h-full">
              <div className="flex justify-between items-center mb-4">
                <span className="font-bold text-sm text-slate-700">阅读笔记 ({notes.length})</span>
                <button 
                  id="decoy-note-new"
                  onClick={startNewNote}
                  className="p-1 px-2.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold transition"
                >
                  撰写笔记
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-1 pr-1">
                {notes.map(note => (
                  <div 
                    key={note.id}
                    onClick={() => selectNoteForEdit(note)}
                    className={`p-3 rounded-xl text-left cursor-pointer transition ${
                      selectedNote?.id === note.id 
                        ? 'bg-emerald-50 border border-emerald-200' 
                        : 'border border-transparent hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-xs font-bold text-slate-500">{note.category}</span>
                      <span className="text-[10px] text-slate-400">{note.updatedAt.split(' ')[0]}</span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-800 truncate mb-1">{note.title}</h4>
                    <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{note.content}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Note editor form */}
            <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 h-full flex flex-col">
              {(isAddingNote || selectedNote) ? (
                <form onSubmit={handleSaveNote} className="flex-1 flex flex-col justify-between">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 mb-1">分类名称</label>
                      <input 
                        id="decoy-note-category"
                        type="text"
                        value={noteCategoryInput}
                        onChange={(e) => setNoteCategoryInput(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs border border-slate-200 bg-slate-50 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        placeholder="例如：历史研究、古典文学"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 mb-1">文章标题</label>
                      <input 
                        id="decoy-note-title"
                        type="text"
                        value={noteTitleInput}
                        onChange={(e) => setNoteTitleInput(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-200 font-semibold bg-slate-50 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        placeholder="请输入笔记标题..."
                        required
                      />
                    </div>
                    <div className="flex-1">
                      <label className="block text-[11px] font-bold text-slate-400 mb-1">随想正文 (Markdown)</label>
                      <textarea 
                        id="decoy-note-content"
                        value={noteContentInput}
                        onChange={(e) => setNoteContentInput(e.target.value)}
                        className="w-full h-56 px-3 py-2 text-xs border border-slate-200 bg-slate-50 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 leading-relaxed resize-none"
                        placeholder="在此输入您的文学札记或读书体会..."
                        required
                      />
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                    {selectedNote && !isAddingNote ? (
                      <button 
                        id="decoy-note-delete"
                        type="button"
                        onClick={() => deleteNote(selectedNote.id)}
                        className="px-3 py-2 text-xs text-rose-500 hover:bg-rose-50 rounded-xl transition flex items-center font-medium"
                      >
                        <Trash2 className="w-3.5 h-3.5 mr-1" /> 删除笔记
                      </button>
                    ) : <div />}
                    <div className="flex space-x-2">
                      <button 
                        id="decoy-note-cancel"
                        type="button"
                        onClick={() => {
                          setIsAddingNote(false);
                          if (notes.length > 0) {
                            selectNoteForEdit(notes[0]);
                          }
                        }}
                        className="px-3 py-2 text-xs text-slate-500 hover:bg-slate-100 rounded-xl transition font-medium"
                      >
                        取消
                      </button>
                      <button 
                        id="decoy-note-submit"
                        type="submit"
                        className="px-4 py-2 text-xs bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition font-semibold"
                      >
                        保存记录
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                <div className="text-center py-24 text-slate-400 text-xs flex flex-col items-center justify-center space-y-2 flex-grow">
                  <FileText className="w-8 h-8 text-slate-200" />
                  <span>请选择一篇笔记进行阅读或点击上方新增。</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Dynamic Inner Tab: Settings (About / Developer info) */}
        {activeTab === 'settings' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs max-w-xl mx-auto w-full">
            <h2 className="text-base font-bold text-slate-800 mb-4 flex items-center">
              <Sparkles className="w-4 h-4 text-emerald-600 mr-2" />
              关于效率工具系统
            </h2>
            <div className="prose prose-slate text-xs text-slate-500 leading-relaxed space-y-4">
              <p>
                本系统是一款旨在协助学者、研究员及独立阅读工作者，整理宏观历史大图景、日常工作代办、文献追踪和跨学科随想而开发的轻量沙盒软件。
              </p>
              <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-start space-x-2">
                <Info className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <p className="text-[11px] text-slate-600">
                  <strong>离线无极加密</strong>：本模块数据仅储存在您当前终端浏览器的 <code>localStorage</code> 用户配置块中。没有任何数据会上报、同步或传输到外网。完全保护个人的阅读隐私和随想笔录。
                </p>
              </div>
              <p>
                系统完美支持 WAP 端与 PC 桌面端的高密度流式排版，具有不可磨灭的数据纯真性。感谢您一如既往的支持！
              </p>
              
              <div className="pt-6 border-t border-slate-200 text-center flex flex-col items-center space-y-2">
                <div 
                  onClick={handleExitClicks}
                  className="text-[10px] text-slate-300 font-mono tracking-wider cursor-pointer hover:text-slate-400 transition select-none py-1.5 px-3 bg-slate-50 rounded-md"
                >
                  学术套件版本: BUILD_WAPSECURE_v2.4.1 ({clickCount}/4 验证码)
                </div>
                <p className="text-[10px] text-slate-300">
                  © 2026 Academic Lab Tools Group. All rights reserved.
                </p>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
