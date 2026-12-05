'use client';

import React, { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import TopBar from '@/components/TopBar';
import ChatWorkspace from '@/components/ChatWorkspace';
import KnowledgeBaseManager from '@/components/KnowledgeBaseManager';
import PromptLab from '@/components/PromptLab';
import CodeReviewer from '@/components/CodeReviewer';
import SettingsView from '@/components/SettingsView';

import {
  ChatMessage,
  ConversationSummary,
  DocumentInfo,
  HealthResponse
} from '@/types';
import {
  fetchHealth,
  fetchConversations,
  fetchConversationDetail,
  createConversation,
  deleteConversation,
  sendChatMessage,
  fetchDocuments
} from '@/lib/api';
import { MessageSquare, PenTool, BarChart3, Settings } from 'lucide-react';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'chat' | 'knowledge' | 'prompts' | 'reviewer' | 'settings'>('chat');
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [currentConvId, setCurrentConvId] = useState<string | undefined>(undefined);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [documents, setDocuments] = useState<DocumentInfo[]>([]);
  const [totalChunks, setTotalChunks] = useState<number>(0);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isHealthLoading, setIsHealthLoading] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // Initialize theme from localStorage
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('khlyro-theme');
      if (savedTheme === 'dark') {
        setTheme('dark');
        document.documentElement.classList.add('dark');
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const toggleTheme = () => {
    setTheme(prev => {
      const next = prev === 'light' ? 'dark' : 'light';
      document.documentElement.classList.toggle('dark', next === 'dark');
      try {
        localStorage.setItem('khlyro-theme', next);
      } catch {
        // Ignore storage access errors
      }
      return next;
    });
  };

  // Initial Data Load
  useEffect(() => {
    loadHealth();
    loadConversations();
    loadDocuments();
  }, []);

  const loadHealth = async () => {
    setIsHealthLoading(true);
    try {
      const data = await fetchHealth();
      setHealth(data);
    } catch (e) {
      console.warn('Backend offline or starting up...');
    } finally {
      setIsHealthLoading(false);
    }
  };

  const loadConversations = async () => {
    try {
      const list = await fetchConversations();
      setConversations(list);
    } catch (e) {
      console.warn('Conversations fetch error:', e);
    }
  };

  const loadDocuments = async () => {
    try {
      const data = await fetchDocuments();
      setDocuments(data.documents);
      setTotalChunks(data.total_chunks);
    } catch (e) {
      console.warn('Documents fetch error:', e);
    }
  };

  const handleSelectConversation = async (convId: string) => {
    setCurrentConvId(convId);
    setActiveTab('chat');
    setIsLoading(true);
    setMobileMenuOpen(false);
    try {
      const detail = await fetchConversationDetail(convId);
      setMessages(detail.messages || []);
    } catch (e: any) {
      console.error('Failed to load conversation:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewChat = () => {
    setCurrentConvId(undefined);
    setMessages([]);
    setActiveTab('chat');
    setMobileMenuOpen(false);
  };

  const handleDeleteConversation = async (convId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteConversation(convId);
      if (currentConvId === convId) {
        handleNewChat();
      }
      loadConversations();
    } catch (err: any) {
      alert(`Could not delete conversation: ${err.message}`);
    }
  };

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      role: 'user',
      content: text,
      created_at: new Date().toISOString()
    };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const response = await sendChatMessage(text, currentConvId);
      if (!currentConvId && response.conversation_id) {
        setCurrentConvId(response.conversation_id);
      }

      const assistantMsg: ChatMessage = {
        role: 'assistant',
        content: response.message,
        sources: response.sources,
        created_at: new Date().toISOString()
      };
      setMessages(prev => [...prev, assistantMsg]);
      loadConversations();
      loadHealth();
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        role: 'assistant',
        content: `Error: ${err.message || 'The service did not respond. Please ensure serverless functions or backend are active.'}`,
        created_at: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen w-screen overflow-hidden zynovate-bg-mesh flex flex-col p-0 m-0">
      {/* Top Floating Category Pills - matching the reference image top banner */}
      <div className="hidden lg:flex items-center justify-center gap-3 py-1.5 px-4 z-10 flex-shrink-0 bg-white/30 dark:bg-slate-900/50 backdrop-blur-md border-b border-white/40 dark:border-slate-800/80 transition-colors">
        <button
          onClick={() => setActiveTab('chat')}
          className={`px-4 py-1.5 rounded-full text-xs font-semibold flex items-center gap-2 transition-all ${
            activeTab === 'chat'
              ? 'bg-white dark:bg-slate-800 shadow-md text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/40'
              : 'bg-white/70 dark:bg-slate-900/70 hover:bg-white dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 border border-white/60 dark:border-slate-700/60 backdrop-blur-md'
          }`}
        >
          <span className="w-5 h-5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center text-[11px]">💬</span>
          <span>Smart Conversations</span>
        </button>

        <button
          onClick={() => setActiveTab('prompts')}
          className={`px-4 py-1.5 rounded-full text-xs font-semibold flex items-center gap-2 transition-all ${
            activeTab === 'prompts'
              ? 'bg-white dark:bg-slate-800 shadow-md text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/40'
              : 'bg-white/70 dark:bg-slate-900/70 hover:bg-white dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 border border-white/60 dark:border-slate-700/60 backdrop-blur-md'
          }`}
        >
          <span className="w-5 h-5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center text-[11px]">✏️</span>
          <span>Creative Content</span>
        </button>

        <button
          onClick={() => setActiveTab('knowledge')}
          className={`px-4 py-1.5 rounded-full text-xs font-semibold flex items-center gap-2 transition-all ${
            activeTab === 'knowledge'
              ? 'bg-white dark:bg-slate-800 shadow-md text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/40'
              : 'bg-white/70 dark:bg-slate-900/70 hover:bg-white dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 border border-white/60 dark:border-slate-700/60 backdrop-blur-md'
          }`}
        >
          <span className="w-5 h-5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-[11px]">📊</span>
          <span>Data Insights</span>
        </button>

        <button
          onClick={() => setActiveTab('reviewer')}
          className={`px-4 py-1.5 rounded-full text-xs font-semibold flex items-center gap-2 transition-all ${
            activeTab === 'reviewer'
              ? 'bg-white dark:bg-slate-800 shadow-md text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/40'
              : 'bg-white/70 dark:bg-slate-900/70 hover:bg-white dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 border border-white/60 dark:border-slate-700/60 backdrop-blur-md'
          }`}
        >
          <span className="w-5 h-5 rounded-full bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-400 flex items-center justify-center text-[11px]">⚙️</span>
          <span>Build & Automate</span>
        </button>
      </div>

      {/* Main Full-Viewport Application Frame */}
      <div className="flex-1 flex w-full h-full overflow-hidden relative">
        {/* Sidebar (Desktop fixed + Mobile slide-in drawer) */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            setMobileMenuOpen(false);
          }}
          conversations={conversations}
          currentConvId={currentConvId}
          onSelectConversation={handleSelectConversation}
          onNewChat={handleNewChat}
          onDeleteConversation={handleDeleteConversation}
          totalIndexedChunks={totalChunks}
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative bg-white/85 dark:bg-slate-950/85 transition-colors">
          {/* Top Header Bar */}
          <TopBar
            health={health}
            onRefreshHealth={loadHealth}
            isLoading={isHealthLoading}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            mobileMenuOpen={mobileMenuOpen}
            setMobileMenuOpen={setMobileMenuOpen}
            theme={theme}
            onToggleTheme={toggleTheme}
          />

          {/* Dynamic View Workspace */}
          <main className="flex-1 flex flex-col min-h-0 overflow-hidden relative">
            {activeTab === 'chat' && (
              <ChatWorkspace
                messages={messages}
                onSendMessage={handleSendMessage}
                isLoading={isLoading}
                onClearChat={handleNewChat}
                totalIndexedDocuments={documents.length}
                totalIndexedChunks={totalChunks}
                onNavigateTab={(tab) => setActiveTab(tab as any)}
              />
            )}

            {activeTab === 'knowledge' && (
              <KnowledgeBaseManager
                documents={documents}
                totalChunks={totalChunks}
                onRefreshDocs={loadDocuments}
                isLoading={isLoading}
              />
            )}

            {activeTab === 'prompts' && (
              <PromptLab />
            )}

            {activeTab === 'reviewer' && (
              <CodeReviewer />
            )}

            {activeTab === 'settings' && (
              <SettingsView
                health={health}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
