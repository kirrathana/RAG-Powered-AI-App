'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Sparkles,
  Bot,
  User,
  FileText,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Trash2,
  Globe,
  Image as ImageIcon,
  Code2,
  Mic,
  ArrowUpRight,
  BookOpen,
  Plus,
  PenTool,
  BarChart3,
  Lightbulb,
  Cpu,
  Layers,
  ArrowRight
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ChatMessage } from '@/types';

interface ChatWorkspaceProps {
  messages: ChatMessage[];
  onSendMessage: (msg: string) => Promise<void>;
  isLoading: boolean;
  onClearChat: () => void;
  totalIndexedDocuments: number;
  totalIndexedChunks: number;
  onNavigateTab?: (tab: string) => void;
}

export default function ChatWorkspace({
  messages,
  onSendMessage,
  isLoading,
  onClearChat,
  totalIndexedDocuments,
  totalIndexedChunks,
  onNavigateTab
}: ChatWorkspaceProps) {
  const [inputText, setInputText] = useState('');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [expandedSources, setExpandedSources] = useState<Record<number, boolean>>({});
  const [activeFilter, setActiveFilter] = useState<'all' | 'rag' | 'code' | 'ideas'>('all');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    const msg = inputText;
    setInputText('');
    await onSendMessage(msg);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const copyToClipboard = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const toggleSource = (msgIdx: number) => {
    setExpandedSources(prev => ({
      ...prev,
      [msgIdx]: !prev[msgIdx]
    }));
  };

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 overflow-hidden bg-slate-50/60 dark:bg-slate-950/60 transition-colors">
      {/* Scrollable Center Canvas */}
      <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6 space-y-6">
        {messages.length === 0 ? (
          /* Welcome Hero Canvas matching the uploaded Zynovate reference image */
          <div className="w-full max-w-none space-y-8 pt-4 pb-8 flex flex-col items-center text-center px-2 sm:px-6 md:px-12 lg:px-16">
            
            {/* Glowing 3D Iridescent Orb Visual */}
            <div className="relative my-2">
              <div className="w-24 h-24 md:w-28 md:h-28 rounded-full bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-400 p-0.5 shadow-2xl shadow-purple-500/40 relative flex items-center justify-center orb-glow animate-pulse-slow">
                {/* 3D Sphere Specular Highlight */}
                <div className="w-full h-full rounded-full bg-gradient-to-br from-white/90 via-purple-300/40 to-indigo-900/80 backdrop-blur-sm relative overflow-hidden flex items-center justify-center">
                  <div className="absolute top-2 left-3 w-8 h-4 rounded-full bg-white/70 blur-[2px] transform -rotate-30" />
                  <Sparkles className="w-8 h-8 text-white/90 animate-pulse" />
                </div>
              </div>
            </div>

            {/* Hero Heading and Tagline */}
            <div className="space-y-2">
              <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Welcome to <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 dark:from-indigo-400 dark:via-purple-400 dark:to-pink-400 bg-clip-text text-transparent">Khlyro</span>
              </h1>
              <h2 className="text-xl md:text-2xl font-bold text-slate-800 dark:text-slate-100">
                Intelligence, Connected.
              </h2>
              <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 max-w-lg mx-auto font-normal leading-relaxed pt-1">
                AI-Powered Knowledge Intelligence Platform engineered for document-grounded reasoning, enterprise vector retrieval, and automated intelligence.
              </p>
            </div>

            {/* Prominent White Floating Input Card in Hero */}
            <div className="w-full bg-white dark:bg-slate-900 rounded-3xl p-3 md:p-4 shadow-xl shadow-indigo-100/70 dark:shadow-black/40 border border-slate-200/90 dark:border-slate-800 text-left transition-all focus-within:shadow-2xl focus-within:border-purple-300 dark:focus-within:border-purple-500/60">
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask me anything..."
                rows={2}
                className="w-full bg-transparent p-2 text-sm md:text-base text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none resize-none font-normal"
              />

              {/* Bottom Control Bar inside Input Card */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-1.5 md:gap-2">
                  <button 
                    type="button" 
                    className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center transition-colors"
                    title="Add attachment"
                  >
                    <Plus className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveFilter(activeFilter === 'rag' ? 'all' : 'rag')}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-all ${
                      activeFilter === 'rag'
                        ? 'bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-200 border border-purple-200 dark:border-purple-700'
                        : 'bg-slate-100/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60'
                    }`}
                  >
                    <Globe className="w-3.5 h-3.5 text-blue-500" />
                    <span>RAG Knowledge</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveFilter(activeFilter === 'ideas' ? 'all' : 'ideas')}
                    className={`hidden sm:flex px-3 py-1.5 rounded-full text-xs font-medium items-center gap-1.5 transition-all ${
                      activeFilter === 'ideas'
                        ? 'bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-200 border border-purple-200 dark:border-purple-700'
                        : 'bg-slate-100/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60'
                    }`}
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-pink-500" />
                    <span>Image</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveFilter(activeFilter === 'code' ? 'all' : 'code')}
                    className={`hidden sm:flex px-3 py-1.5 rounded-full text-xs font-medium items-center gap-1.5 transition-all ${
                      activeFilter === 'code'
                        ? 'bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-200 border border-purple-200 dark:border-purple-700'
                        : 'bg-slate-100/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60'
                    }`}
                  >
                    <Code2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Code</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    type="button" 
                    className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    title="Voice input"
                  >
                    <Mic className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSubmit()}
                    disabled={!inputText.trim() || isLoading}
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                      !inputText.trim() || isLoading
                        ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                        : 'bg-[#5b4df6] hover:bg-[#4d3fe3] text-white shadow-md shadow-indigo-500/30 transform active:scale-95'
                    }`}
                  >
                    <ArrowUpRight className="w-5 h-5 stroke-[2.5]" />
                  </button>
                </div>
              </div>
            </div>

            {/* 2x2 Action Cards matching the reference image */}
            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-2 text-left">
              <div
                onClick={() => onSendMessage("What is an LLM and how does its decoder-only attention mechanism operate?")}
                className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-purple-300 dark:hover:border-purple-500/50 hover:shadow-lg hover:shadow-purple-500/5 transition-all cursor-pointer group flex items-center justify-between"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-100 dark:border-purple-800/60 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                    <PenTool className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 group-hover:text-purple-700 dark:group-hover:text-purple-400 transition-colors">
                      Write & Create
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Generate content, blogs, marketing copy and more.
                    </p>
                  </div>
                </div>
                <div className="w-7 h-7 rounded-full bg-slate-50 dark:bg-slate-800 group-hover:bg-purple-100 dark:group-hover:bg-purple-900/60 text-slate-400 group-hover:text-purple-700 dark:group-hover:text-purple-300 flex items-center justify-center transition-colors">
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>

              <div
                onClick={() => onSendMessage("What chunk size and overlap does our RAG documentation recommend?")}
                className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-purple-300 dark:hover:border-purple-500/50 hover:shadow-lg hover:shadow-purple-500/5 transition-all cursor-pointer group flex items-center justify-between"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-100 dark:border-blue-800/60 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                    <BarChart3 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                      Analyze Data
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Find insights, create reports and visualize data.
                    </p>
                  </div>
                </div>
                <div className="w-7 h-7 rounded-full bg-slate-50 dark:bg-slate-800 group-hover:bg-blue-100 dark:group-hover:bg-blue-900/60 text-slate-400 group-hover:text-blue-700 dark:group-hover:text-blue-300 flex items-center justify-center transition-colors">
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>

              <div
                onClick={() => onSendMessage("Explain how semantic similarity search works with ChromaDB and all-MiniLM-L6-v2 embeddings.")}
                className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-purple-300 dark:hover:border-purple-500/50 hover:shadow-lg hover:shadow-purple-500/5 transition-all cursor-pointer group flex items-center justify-between"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-100 dark:border-amber-800/60 text-amber-600 dark:text-amber-400 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                    <Lightbulb className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors">
                      Build Ideas
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Turn your ideas into step-by-step plans and product concepts.
                    </p>
                  </div>
                </div>
                <div className="w-7 h-7 rounded-full bg-slate-50 dark:bg-slate-800 group-hover:bg-amber-100 dark:group-hover:bg-amber-900/60 text-slate-400 group-hover:text-amber-700 dark:group-hover:text-amber-300 flex items-center justify-center transition-colors">
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>

              <div
                onClick={() => onNavigateTab ? onNavigateTab('reviewer') : onSendMessage("Review this code for potential SQL injection vulnerabilities")}
                className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-purple-300 dark:hover:border-purple-500/50 hover:shadow-lg hover:shadow-purple-500/5 transition-all cursor-pointer group flex items-center justify-between"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-100 dark:border-purple-800/60 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                    <Code2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 group-hover:text-purple-700 dark:group-hover:text-purple-400 transition-colors">
                      Create & Develop
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Get help with code, UI/UX, apps and digital products.
                    </p>
                  </div>
                </div>
                <div className="w-7 h-7 rounded-full bg-slate-50 dark:bg-slate-800 group-hover:bg-purple-100 dark:group-hover:bg-purple-900/60 text-slate-400 group-hover:text-purple-700 dark:group-hover:text-purple-300 flex items-center justify-center transition-colors">
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>

            {/* Bottom Highlights Row matching the bottom cards in reference image */}
            <div className="w-full pt-6 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-2 md:grid-cols-4 gap-3 text-left">
              <div className="p-3.5 rounded-2xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800 shadow-sm">
                <span className="text-xl">💬</span>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-100 mt-1">Smart Conversations</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">Get clear, relevant and actionable answers.</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800 shadow-sm">
                <span className="text-xl">📋</span>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-100 mt-1">Boost Productivity</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">Save time and do more with AI.</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800 shadow-sm">
                <span className="text-xl">📊</span>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-100 mt-1">Better Decisions</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">Analyze and plan with confidence.</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800 shadow-sm">
                <span className="text-xl">⚙️</span>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-100 mt-1">Build What&apos;s Next</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">From ideas to real digital products.</p>
              </div>
            </div>

          </div>
        ) : (
          /* Rendered Message List */
          <div className="w-full max-w-none space-y-6 pt-2 pb-6 px-2 sm:px-4 md:px-8">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-3 md:gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {/* Assistant Avatar */}
                {msg.role === 'assistant' && (
                  <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center shadow-md shadow-purple-500/20 flex-shrink-0 mt-1 text-white">
                    <Bot className="w-5 h-5" />
                  </div>
                )}

                {/* Message Bubble Card */}
                <div
                  className={`relative w-auto max-w-[88%] md:max-w-[80%] rounded-3xl p-4 md:p-6 shadow-md transition-all ${
                    msg.role === 'user'
                      ? 'bg-[#5b4df6] text-white shadow-indigo-500/20 ml-8'
                      : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 shadow-slate-100 dark:shadow-black/30 border border-slate-200/70 dark:border-slate-800 mr-8'
                  }`}
                >
                  {/* Assistant Header: Copy & Badges */}
                  {msg.role === 'assistant' && (
                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-slate-800 text-xs text-slate-400">
                      <span className="font-bold text-purple-700 dark:text-purple-400 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                        Khlyro Grounded Response
                      </span>
                      <button
                        onClick={() => copyToClipboard(msg.content, idx)}
                        className="flex items-center gap-1 hover:text-slate-800 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                        title="Copy answer"
                      >
                        {copiedIndex === idx ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-[11px]">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span className="text-[11px]">Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}

                  {/* Markdown Content */}
                  <div className={`prose prose-sm max-w-none leading-relaxed ${
                    msg.role === 'user' 
                      ? 'text-white prose-invert prose-headings:text-white prose-p:text-white prose-strong:text-white' 
                      : 'text-slate-800 dark:text-slate-200 dark:prose-invert prose-headings:text-slate-900 dark:prose-headings:text-white prose-strong:text-purple-900 dark:prose-strong:text-purple-300'
                  }`}>
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {msg.content}
                    </ReactMarkdown>
                  </div>

                  {/* Retrieved Sources Citation Accordion */}
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                      <button
                        onClick={() => toggleSource(idx)}
                        className="flex items-center justify-between w-full text-xs font-bold text-purple-700 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300 transition-colors py-1"
                      >
                        <span className="flex items-center gap-1.5">
                          <BookOpen className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                          Retrieved Sources ({msg.sources.length} Cited Passages)
                        </span>
                        {expandedSources[idx] ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>

                      {expandedSources[idx] && (
                        <div className="mt-3 space-y-2.5">
                          {msg.sources.map((src, sIdx) => (
                            <div
                              key={sIdx}
                              className="p-3.5 rounded-2xl bg-purple-50/60 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-800/50 text-xs space-y-1.5 shadow-sm"
                            >
                              <div className="flex items-center justify-between font-semibold text-slate-800 dark:text-slate-100">
                                <span className="flex items-center gap-1.5 text-purple-800 dark:text-purple-300 truncate max-w-[240px] md:max-w-[320px]">
                                  <FileText className="w-3.5 h-3.5 flex-shrink-0 text-purple-600 dark:text-purple-400" />
                                  {src.document_name}
                                </span>
                                <div className="flex items-center gap-2">
                                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-purple-100 dark:border-purple-800/60 font-medium">
                                    Page {src.page_number || 1}
                                  </span>
                                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-200 dark:bg-purple-900/70 text-purple-800 dark:text-purple-200 font-mono font-bold">
                                    Sim: {typeof src.similarity_score === 'number' ? src.similarity_score.toFixed(3) : '0.000'}
                                  </span>
                                </div>
                              </div>
                              <p className="text-slate-600 dark:text-slate-300 font-mono text-[11px] leading-relaxed line-clamp-3 bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-purple-100/80 dark:border-slate-800">
                                &ldquo;{((src as any).content || (src as any).relevant_passage || (src as any).text || '').trim() || 'Referenced technical passage.'}&rdquo;
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* User Avatar */}
                {msg.role === 'user' && (
                  <div className="w-9 h-9 rounded-2xl bg-slate-900 dark:bg-slate-700 text-white flex items-center justify-center flex-shrink-0 mt-1 shadow-sm">
                    <User className="w-5 h-5" />
                  </div>
                )}
              </div>
            ))}

            {/* Loading Indicator */}
            {isLoading && (
              <div className="flex gap-3 justify-start">
                <div className="w-9 h-9 rounded-2xl bg-purple-600 text-white flex items-center justify-center flex-shrink-0 mt-1 shadow-sm animate-pulse">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-purple-100 dark:border-purple-800/60 shadow-md flex items-center gap-3 text-sm text-purple-900 dark:text-purple-200">
                  <div className="flex space-x-1.5">
                    <div className="w-2 h-2 rounded-full bg-purple-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 rounded-full bg-pink-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Retrieving vector chunks and synthesizing grounded answer...
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Persistent Bottom Chat Input Bar (visible when messages exist) */}
      {messages.length > 0 && (
        <div className="p-3 md:p-4 bg-white/95 dark:bg-slate-900/95 border-t border-slate-200/80 dark:border-slate-800 backdrop-blur-md">
          <form onSubmit={handleSubmit} className="w-full max-w-none px-2 sm:px-4 md:px-8 flex items-end gap-2 md:gap-3">
            <button
              type="button"
              onClick={onClearChat}
              className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
              title="Clear current conversation"
            >
              <Trash2 className="w-5 h-5" />
            </button>

            <div className="flex-1 relative rounded-2xl bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700 focus-within:border-purple-400 dark:focus-within:border-purple-500 focus-within:bg-white dark:focus-within:bg-slate-800 focus-within:shadow-md transition-all overflow-hidden">
              <textarea
                ref={textareaRef}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask a technical question about the AI Engineering Knowledge Base..."
                rows={1}
                className="w-full bg-transparent px-4 py-3 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none resize-none max-h-32"
                style={{ minHeight: '44px' }}
              />
            </div>

            <button
              type="submit"
              disabled={!inputText.trim() || isLoading}
              className={`p-3 rounded-2xl flex items-center justify-center transition-all ${
                !inputText.trim() || isLoading
                  ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                  : 'bg-[#5b4df6] hover:bg-[#4d3fe3] text-white shadow-md shadow-indigo-500/25 active:scale-95'
              }`}
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
