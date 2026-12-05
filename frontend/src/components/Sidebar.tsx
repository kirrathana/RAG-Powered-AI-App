'use client';

import React, { useState } from 'react';
import {
  Compass,
  BookOpen,
  Folder,
  Sparkles,
  Code2,
  Settings,
  Plus,
  Search,
  X,
  MessageSquare,
  Trash2,
  MoreVertical,
  ChevronRight,
  Database,
  User,
  ShieldCheck,
  PanelLeftClose
} from 'lucide-react';
import { ConversationSummary } from '@/types';

interface SidebarProps {
  activeTab: 'chat' | 'knowledge' | 'prompts' | 'reviewer' | 'settings';
  setActiveTab: (tab: 'chat' | 'knowledge' | 'prompts' | 'reviewer' | 'settings') => void;
  conversations: ConversationSummary[];
  currentConvId?: string;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onDeleteConversation: (id: string, e: React.MouseEvent) => void;
  totalIndexedChunks: number;
  mobileMenuOpen?: boolean;
  setMobileMenuOpen?: (open: boolean) => void;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  conversations,
  currentConvId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  totalIndexedChunks,
  mobileMenuOpen = false,
  setMobileMenuOpen = () => {}
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredConversations = conversations.filter(c => 
    (c.title || 'Untitled Session').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {mobileMenuOpen && (
        <div 
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar Panel */}
      <aside 
        className={`fixed lg:static inset-y-0 left-0 z-50 w-72 flex-shrink-0 flex flex-col bg-white/95 dark:bg-slate-900/95 lg:bg-white/80 lg:dark:bg-slate-900/80 backdrop-blur-xl border-r border-slate-200/80 dark:border-slate-800 transition-all duration-300 ease-in-out ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* macOS Window Dots & Brand Header */}
        <div className="p-5 pb-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Geometric K Logo Symbol */}
            <div className="w-9 h-9 rounded-xl bg-[#0b0f19] border border-slate-800/80 flex items-center justify-center shadow-md shadow-indigo-500/10">
              <svg className="w-5 h-5" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="sb-k-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="50%" stopColor="#8b5cf6" />
                    <stop offset="100%" stopColor="#d946ef" />
                  </linearGradient>
                  <linearGradient id="sb-k-accent" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#4f46e5" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                </defs>
                <rect x="7" y="6.5" width="4" height="19" rx="1.5" fill="url(#sb-k-grad)" />
                <path d="M11 16 L18.5 7.5 H24 L14.5 18 Z" fill="url(#sb-k-accent)" />
                <path d="M12.5 14.5 L20.5 25.5 H25 L16 13 Z" fill="url(#sb-k-grad)" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white">
                  Khlyro
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium tracking-tight">Intelligence, Connected.</p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {/* Mobile Close Button */}
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
            <button 
              className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Toggle Sidebar"
            >
              <Sparkles className="w-4 h-4 text-purple-500" />
            </button>
          </div>
        </div>

        {/* Primary Action: + New Chat Button (Deep vibrant purple like reference) */}
        <div className="px-4 pt-4 pb-2">
          <button
            onClick={onNewChat}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-[#5b4df6] hover:bg-[#4d3fe3] text-white font-semibold text-sm shadow-md shadow-indigo-500/25 transition-all transform active:scale-[0.98]"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>New chat</span>
          </button>
        </div>

        {/* Search Input Bar */}
        <div className="px-4 py-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-full pl-8 pr-7 py-2 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/70 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:bg-white dark:focus:bg-slate-800 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Navigation Section */}
        <div className="px-3 py-2 space-y-0.5 border-b border-slate-100 dark:border-slate-800">
          <button
            onClick={() => setActiveTab('chat')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'chat'
                ? 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 font-bold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/70'
            }`}
          >
            <Compass className={`w-4 h-4 ${activeTab === 'chat' ? 'text-purple-600 dark:text-purple-400' : 'text-slate-400'}`} />
            <span>Explore (AI Chat)</span>
          </button>

          <button
            onClick={() => setActiveTab('knowledge')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'knowledge'
                ? 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 font-bold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/70'
            }`}
          >
            <div className="flex items-center gap-3">
              <BookOpen className={`w-4 h-4 ${activeTab === 'knowledge' ? 'text-purple-600 dark:text-purple-400' : 'text-slate-400'}`} />
              <span>Library (Knowledge)</span>
            </div>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-purple-100 dark:bg-purple-900/70 text-purple-700 dark:text-purple-300 font-mono font-bold">
              {totalIndexedChunks}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('prompts')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'prompts'
                ? 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 font-bold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/70'
            }`}
          >
            <Sparkles className={`w-4 h-4 ${activeTab === 'prompts' ? 'text-purple-600 dark:text-purple-400' : 'text-slate-400'}`} />
            <span>Prompt Lab (AI-2)</span>
          </button>

          <button
            onClick={() => setActiveTab('reviewer')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'reviewer'
                ? 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 font-bold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/70'
            }`}
          >
            <Code2 className={`w-4 h-4 ${activeTab === 'reviewer' ? 'text-purple-600 dark:text-purple-400' : 'text-slate-400'}`} />
            <span>Code Reviewer (AI-4)</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'settings'
                ? 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 font-bold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/70'
            }`}
          >
            <Settings className={`w-4 h-4 ${activeTab === 'settings' ? 'text-purple-600 dark:text-purple-400' : 'text-slate-400'}`} />
            <span>Settings & Diagnostics</span>
          </button>
        </div>

        {/* Recent Chats Section */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          <div className="px-2 pb-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>Recent chats</span>
            <span className="text-[10px] text-purple-600 dark:text-purple-400 font-medium cursor-pointer hover:underline">
              {filteredConversations.length} total
            </span>
          </div>

          {filteredConversations.length === 0 ? (
            <div className="px-3 py-6 text-center text-xs text-slate-400">
              No chats found. Click + New chat to start!
            </div>
          ) : (
            filteredConversations.map((conv) => (
              <div
                key={conv.id}
                onClick={() => onSelectConversation(conv.id)}
                className={`group flex items-center justify-between px-3 py-2 rounded-xl text-xs cursor-pointer transition-all ${
                  currentConvId === conv.id
                    ? 'bg-purple-50 dark:bg-purple-950/60 text-purple-900 dark:text-purple-200 font-semibold shadow-sm border border-purple-100 dark:border-purple-800/70'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/70'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate mr-2">
                  <div className="w-6 h-6 rounded-lg bg-purple-100 dark:bg-purple-900/60 text-purple-600 dark:text-purple-300 flex items-center justify-center flex-shrink-0">
                    <MessageSquare className="w-3.5 h-3.5" />
                  </div>
                  <div className="truncate">
                    <p className="truncate font-medium">{conv.title || 'Untitled Chat'}</p>
                    <p className="text-[10px] text-slate-400">{conv.message_count || 1} msgs</p>
                  </div>
                </div>

                <button
                  onClick={(e) => onDeleteConversation(conv.id, e)}
                  className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-500 transition-opacity"
                  title="Delete Conversation"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Workspace Account Status Card */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-800">
          <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between hover:bg-slate-100/80 dark:hover:bg-slate-800 transition-colors">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-sm">
                <ShieldCheck className="w-4 h-4 text-emerald-300" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-tight">Workspace Session</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <p className="text-[10px] text-slate-400 font-medium">Enterprise Tier &bull; Active</p>
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </div>
        </div>
      </aside>
    </>
  );
}
