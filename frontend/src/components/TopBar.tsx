'use client';

import React from 'react';
import {
  Menu,
  RotateCw,
  Search,
  Sun,
  Share2,
  Download,
  Zap,
  Sparkles,
  ChevronDown,
  ShieldCheck
} from 'lucide-react';
import { HealthResponse } from '@/types';

interface TopBarProps {
  health: HealthResponse | null;
  onRefreshHealth: () => void;
  isLoading: boolean;
  activeTab?: string;
  setActiveTab?: (tab: any) => void;
  mobileMenuOpen?: boolean;
  setMobileMenuOpen?: (open: boolean) => void;
}

export default function TopBar({
  health,
  onRefreshHealth,
  isLoading,
  activeTab,
  setActiveTab,
  mobileMenuOpen = false,
  setMobileMenuOpen = () => {}
}: TopBarProps) {
  return (
    <header className="h-16 px-4 md:px-6 bg-white/90 border-b border-slate-100 flex items-center justify-between z-20">
      {/* Left: Mobile Hamburger & macOS Window Controls */}
      <div className="flex items-center gap-3">
        {/* Mobile Hamburger Menu Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          title="Open Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* macOS Style Window Traffic Lights (Visible on Desktop) */}
        <div className="hidden lg:flex items-center gap-2 pr-4 border-r border-slate-200">
          <div className="w-3 h-3 rounded-full bg-[#ff5f56] border border-[#e0443e]" />
          <div className="w-3 h-3 rounded-full bg-[#ffbd2e] border border-[#dea123]" />
          <div className="w-3 h-3 rounded-full bg-[#27c93f] border border-[#1aab29]" />
        </div>

        {/* Model Selector Pill */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100/90 border border-slate-200/80 text-xs font-semibold text-slate-700 shadow-sm">
          <div className="w-5 h-5 rounded-md bg-[#0b0f19] border border-slate-700/60 flex items-center justify-center p-0.5 shadow-sm">
            <svg className="w-3.5 h-3.5" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="top-k-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#d946ef" />
                </linearGradient>
              </defs>
              <rect x="7" y="6.5" width="4" height="19" rx="1.5" fill="url(#top-k-grad)" />
              <path d="M11 16 L18.5 7.5 H24 L14.5 18 Z" fill="#06b6d4" />
              <path d="M12.5 14.5 L20.5 25.5 H25 L16 13 Z" fill="url(#top-k-grad)" />
            </svg>
          </div>
          <span className="font-bold text-slate-900 tracking-tight">Khlyro</span>
          <span className="text-slate-400">|</span>
          <span className="text-slate-600 font-mono text-[11px] truncate max-w-[120px] md:max-w-[160px]">
            {health?.model_name || 'openai/gpt-oss-20b'}
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-0.5" />
        </div>
      </div>

      {/* Right Action Icons & Buttons (Matching Image) */}
      <div className="flex items-center gap-2">
        {/* Quick Search Button (Desktop) */}
        <button 
          className="hidden sm:flex p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
          title="Search"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Theme Toggle (Desktop) */}
        <button 
          className="hidden sm:flex p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
          title="Light Mode Active"
        >
          <Sun className="w-4 h-4 text-amber-500" />
        </button>

        {/* Share Button (Desktop) */}
        <button 
          onClick={() => {
            navigator.clipboard.writeText(window.location.href);
            alert("Application link copied to clipboard!");
          }}
          className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-all"
        >
          <Share2 className="w-3.5 h-3.5 text-slate-500" />
          <span>Share</span>
        </button>

        {/* Export Button (Desktop) */}
        <button 
          onClick={onRefreshHealth}
          disabled={isLoading}
          className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-all"
          title="Refresh telemetry"
        >
          <Download className="w-3.5 h-3.5 text-slate-500" />
          <span>Sync</span>
        </button>

        {/* Vibrant Gradient Upgrade Pill Button */}
        <button 
          onClick={() => setActiveTab && setActiveTab('settings')}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 hover:from-purple-700 hover:to-indigo-700 shadow-md shadow-purple-500/20 active:scale-95 transition-all"
        >
          <Zap className="w-3.5 h-3.5 fill-white" />
          <span>RAG Pro</span>
        </button>

        {/* Refresh Spinner Button */}
        <button
          onClick={onRefreshHealth}
          disabled={isLoading}
          className="p-2 rounded-xl text-slate-400 hover:text-purple-600 hover:bg-purple-50 transition-colors"
          title="Refresh Status"
        >
          <RotateCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-purple-600' : ''}`} />
        </button>
      </div>
    </header>
  );
}
