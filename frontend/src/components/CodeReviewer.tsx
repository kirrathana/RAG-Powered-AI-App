'use client';

import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Code2,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  AlertCircle,
  Info,
  CheckCircle2,
  Zap,
  Play,
  RotateCw,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  FileCode,
  UploadCloud,
  Trash2,
  Layers,
  Sparkles,
  Terminal,
  Activity,
  ArrowRight,
  SplitSquareVertical,
  Maximize2,
  CheckCheck,
  Clock,
  HardDrive
} from 'lucide-react';
import { CodeReviewResult, CodeIssue } from '@/lib/codelens/types';
import { CODE_PRESETS, PresetSnippet } from '@/lib/codelens/presets';
import { SUPPORTED_LANGUAGES, MAX_CODE_LENGTH } from '@/lib/codelens/validation';
import { submitCodeReview } from '@/lib/api';

export default function CodeReviewer() {
  const [code, setCode] = useState<string>(CODE_PRESETS[0].code);
  const [language, setLanguage] = useState<string>(CODE_PRESETS[0].language);
  const [focusArea, setFocusArea] = useState<string>('all');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [reviewResult, setReviewResult] = useState<CodeReviewResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [copiedFixId, setCopiedFixId] = useState<string | null>(null);
  const [copiedRefactored, setCopiedRefactored] = useState<boolean>(false);
  const [appliedFix, setAppliedFix] = useState<boolean>(false);
  const [expandedIssues, setExpandedIssues] = useState<Record<string, boolean>>({});
  const [diffViewMode, setDiffViewMode] = useState<'split' | 'corrected' | 'original'>('split');

  const handleSelectPreset = (preset: PresetSnippet) => {
    setCode(preset.code);
    setLanguage(preset.language);
    setErrorMessage(null);
  };

  const handleReview = async () => {
    if (!code.trim() || isLoading) return;
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await submitCodeReview({
        code: code.trim(),
        language,
        focusArea,
      });

      // Map backend response format to CodeReviewResult defensively
      const result: CodeReviewResult = {
        id: res.id || `review_${Date.now()}`,
        timestamp: Date.now(),
        language: res.language || language,
        code: code.trim(),
        summary: res.summary || '',
        metrics: {
          qualityScore: res.metrics?.qualityScore ?? res.metrics?.quality_score ?? 100,
          criticalCount: res.metrics?.criticalCount ?? res.metrics?.critical_count ?? 0,
          highCount: res.metrics?.highCount ?? res.metrics?.high_count ?? 0,
          mediumCount: res.metrics?.mediumCount ?? res.metrics?.medium_count ?? 0,
          lowCount: res.metrics?.lowCount ?? res.metrics?.low_count ?? 0,
          cleanChecksCount: res.metrics?.cleanChecksCount ?? res.metrics?.clean_checks_count ?? ((res.issues || []).length === 0 ? 5 : 0),
        },
        issues: (res.issues || []).map((i: any) => ({
          id: i.id,
          title: i.title,
          severity: i.severity,
          category: i.category,
          lineNumber: i.lineNumber ?? i.line_number,
          explanation: i.explanation,
          recommendation: i.recommendation,
          correctedSnippet: i.correctedSnippet ?? i.corrected_snippet,
        })),
        securityNotes: res.securityNotes ?? res.security_notes ?? '',
        performanceNotes: res.performanceNotes ?? res.performance_notes ?? '',
        fullRefactoredCode: res.fullRefactoredCode ?? res.full_refactored_code ?? '',
        improvements: res.improvements || [],
        complexity: res.complexity || {},
        correctionRequired: res.correctionRequired ?? res.correction_required ?? ((res.issues || []).length > 0),
        rawMarkdown: res.rawMarkdown ?? res.raw_markdown ?? '',
        modelUsed: res.modelUsed ?? res.model_used ?? 'openai/gpt-oss-20b',
      };

      setReviewResult(result);
      // Auto expand all issues
      const expanded: Record<string, boolean> = {};
      result.issues.forEach(iss => { expanded[iss.id] = true; });
      setExpandedIssues(expanded);
    } catch (err: any) {
      setErrorMessage(err.message || 'An unexpected error occurred during review.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleReview();
    }
  };

  const handleCopyCode = async () => {
    await navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleCopyFix = async (snippet: string, id: string) => {
    await navigator.clipboard.writeText(snippet);
    setCopiedFixId(id);
    setTimeout(() => setCopiedFixId(null), 2000);
  };

  const handleCopyRefactored = async () => {
    if (reviewResult?.fullRefactoredCode) {
      await navigator.clipboard.writeText(reviewResult.fullRefactoredCode);
      setCopiedRefactored(true);
      setTimeout(() => setCopiedRefactored(false), 2000);
    }
  };

  const handleApplyFix = () => {
    if (reviewResult?.fullRefactoredCode) {
      setCode(reviewResult.fullRefactoredCode);
      setAppliedFix(true);
      setTimeout(() => setAppliedFix(false), 2500);
    }
  };

  const toggleIssue = (id: string) => {
    setExpandedIssues(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const getScoreData = (score: number) => {
    if (score >= 90) return { label: 'Excellent', color: 'text-emerald-600', stroke: '#10b981', border: 'border-emerald-200' };
    if (score >= 75) return { label: 'Good', color: 'text-[#5b4df6]', stroke: '#5b4df6', border: 'border-indigo-200' };
    if (score >= 60) return { label: 'Needs Attention', color: 'text-amber-600', stroke: '#f59e0b', border: 'border-amber-200' };
    return { label: 'Critical Risks', color: 'text-rose-600', stroke: '#e11d48', border: 'border-rose-200' };
  };

  const lineCount = code ? code.split('\n').length : 0;
  const charPercentage = Math.min(100, Math.round((code.length / MAX_CODE_LENGTH) * 100));

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 space-y-6 bg-slate-50/60 dark:bg-slate-950/60 transition-colors">
      <div className="w-full max-w-none space-y-6">
        {/* Header Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#5b4df6]/10 border border-[#5b4df6]/20 text-[#5b4df6] dark:text-indigo-300 text-xs font-semibold mb-2">
              <Code2 className="w-3.5 h-3.5 text-[#5b4df6] dark:text-indigo-400" />
              <span>AI-4 Advanced Feature &bull; CodeLens AI Engine</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Intelligent Code Reviewer & Production Refactoring
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-normal mt-1">
              Automated static analysis, CWE vulnerability detection, algorithmic complexity profiling, and production-ready code correction powered by Groq LPUs.
            </p>
          </div>
        </div>

        {/* Quick Presets Bar with 7 Core Benchmark Scenarios */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#5b4df6] dark:text-indigo-400" />
              Validation Benchmark Scenarios (Click to Load & Test)
            </span>
            <span className="text-[11px] text-slate-400 hidden sm:inline">Tested with CodeLens AI benchmark suite</span>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {CODE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                onClick={() => handleSelectPreset(preset)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-2 ${
                  code === preset.code
                    ? 'bg-[#5b4df6] text-white shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${
                  preset.badge === 'Clean Code' ? 'bg-emerald-500 ring-2 ring-emerald-200' :
                  preset.badge === 'Security' ? 'bg-rose-500 ring-2 ring-rose-200' :
                  preset.badge === 'Bugs' ? 'bg-amber-500 ring-2 ring-amber-200' :
                  preset.badge === 'Memory' ? 'bg-purple-500 ring-2 ring-purple-200' : 'bg-cyan-500'
                }`} />
                <span>{preset.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Controls Bar: Language, Focus Area, Review Button */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            {/* Language Selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Language:</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-[#5b4df6]"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang.id} value={lang.id} className="text-slate-800 dark:text-slate-100 dark:bg-slate-800">
                    {lang.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Focus Area Selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Audit Focus:</span>
              <select
                value={focusArea}
                onChange={(e) => setFocusArea(e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-[#5b4df6]"
              >
                <option value="all">Comprehensive (All Categories)</option>
                <option value="security">Security & OWASP Injection</option>
                <option value="performance">Performance & Complexity</option>
                <option value="bugs">Logic Bugs & Null Safety</option>
                <option value="clean_code">Clean Code & Architecture</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[11px] text-slate-400 hidden sm:inline">
              Ctrl+Enter to review
            </span>
            <button
              onClick={handleReview}
              disabled={isLoading || !code.trim()}
              className={`px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
                isLoading || !code.trim()
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed border border-slate-200 dark:border-slate-700'
                  : 'bg-[#5b4df6] hover:bg-[#4d3fe3] text-white shadow-md shadow-[#5b4df6]/20'
              }`}
            >
              {isLoading ? (
                <>
                  <RotateCw className="w-4 h-4 animate-spin" />
                  <span>Auditing Source Code...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Review Code</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Code Input & Editor Container */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden relative">
          {/* Editor Header */}
          <div className="px-5 py-3 bg-slate-50/80 dark:bg-slate-800/80 border-b border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              <span className="text-xs font-mono font-medium text-slate-600 dark:text-slate-300 ml-2">
                editor.{language} ({lineCount} lines)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyCode}
                className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 px-2.5 py-1 rounded-lg text-xs text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 shadow-xs"
                title="Copy Code"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span className="text-[11px]">{copiedCode ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                onClick={() => setCode('')}
                className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 p-1.5 rounded-lg text-slate-400 hover:text-rose-500 shadow-xs"
                title="Clear Editor"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Textarea Editor */}
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={12}
            placeholder="Paste or write your source code here to perform an automated code audit..."
            className="w-full bg-[#0f172a] p-5 font-mono text-xs text-emerald-300 focus:outline-none resize-y leading-relaxed selection:bg-[#5b4df6]/40"
          />

          {/* Editor Footer Status */}
          <div className="px-5 py-2.5 bg-slate-50/80 dark:bg-slate-800/80 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-3">
              <span>{code.length.toLocaleString()} / {MAX_CODE_LENGTH.toLocaleString()} characters</span>
              <div className="w-24 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div
                  className={`h-full ${charPercentage > 90 ? 'bg-rose-500' : 'bg-[#5b4df6]'}`}
                  style={{ width: `${charPercentage}%` }}
                />
              </div>
            </div>
            <span className="text-slate-400 font-mono">Groq LPU Acceleration</span>
          </div>
        </div>

        {/* Error Notification */}
        {errorMessage && (
          <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Loading State Animation */}
        {isLoading && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-indigo-100 dark:border-indigo-900/60 shadow-sm p-8 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-[#5b4df6]/10 flex items-center justify-center animate-pulse">
              <RotateCw className="w-7 h-7 text-[#5b4df6] dark:text-indigo-400 animate-spin" />
            </div>
            <div>
              <p className="text-base font-bold text-slate-800 dark:text-slate-100">Performing Surgical Code Inspection</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md">
                Checking OWASP Top 10 vulnerabilities, deadlocks, memory leaks, unhandled exceptions, and algorithmic time/space bounds...
              </p>
            </div>
          </div>
        )}

        {/* Audit Results View */}
        {reviewResult && !isLoading && (
          <div className="space-y-6 pt-2">
            {/* Top Score & Metrics Card */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm p-6">
              <div className="flex flex-col md:flex-row items-center gap-6">
                {/* Radial Score Gauge */}
                {(() => {
                  const scoreInfo = getScoreData(reviewResult.metrics.qualityScore);
                  const radius = 38;
                  const circ = 2 * Math.PI * radius;
                  const offset = circ - (reviewResult.metrics.qualityScore / 100) * circ;
                  return (
                    <div className="relative flex flex-col items-center shrink-0">
                      <svg className="w-28 h-28 transform -rotate-90">
                        <circle
                          cx="56"
                          cy="56"
                          r={radius}
                          stroke="currentColor"
                          className="text-slate-200 dark:text-slate-700"
                          strokeWidth="8"
                          fill="transparent"
                        />
                        <circle
                          cx="56"
                          cy="56"
                          r={radius}
                          stroke={scoreInfo.stroke}
                          strokeWidth="8"
                          strokeDasharray={circ}
                          strokeDashoffset={offset}
                          strokeLinecap="round"
                          fill="transparent"
                          className="transition-all duration-1000 ease-out"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className={`text-2xl font-black font-mono ${scoreInfo.color}`}>
                          {reviewResult.metrics.qualityScore}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">/ 100</span>
                      </div>
                      <span className={`mt-1 text-xs font-bold tracking-wide ${scoreInfo.color}`}>
                        {scoreInfo.label}
                      </span>
                    </div>
                  );
                })()}

                {/* Audit Assessment & Severity Counters */}
                <div className="flex-1 space-y-3 w-full text-center md:text-left">
                  <div>
                    <div className="flex items-center justify-center md:justify-start gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#5b4df6] dark:text-indigo-400" />
                      <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
                        Executive Audit Assessment
                      </h3>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-1.5 font-normal">
                      {reviewResult.summary || "Code review complete. Inspect detailed issue breakdowns below."}
                    </p>
                  </div>

                  {/* Severity Counters Pills */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                    <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/70 flex items-center justify-between">
                      <span className="text-[11px] text-rose-700 dark:text-rose-300 font-medium">Critical</span>
                      <span className="text-sm font-bold font-mono text-rose-700 dark:text-rose-300">{reviewResult.metrics.criticalCount}</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-orange-50 dark:bg-orange-950/50 border border-orange-200 dark:border-orange-800/70 flex items-center justify-between">
                      <span className="text-[11px] text-orange-700 dark:text-orange-300 font-medium">High</span>
                      <span className="text-sm font-bold font-mono text-orange-700 dark:text-orange-300">{reviewResult.metrics.highCount}</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/70 flex items-center justify-between">
                      <span className="text-[11px] text-amber-700 dark:text-amber-300 font-medium">Medium</span>
                      <span className="text-sm font-bold font-mono text-amber-700 dark:text-amber-300">{reviewResult.metrics.mediumCount}</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800/70 flex items-center justify-between">
                      <span className="text-[11px] text-blue-700 dark:text-blue-300 font-medium">Low / Info</span>
                      <span className="text-sm font-bold font-mono text-blue-700 dark:text-blue-300">{reviewResult.metrics.lowCount}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Clean Code Celebration Banner (when zero issues exist) */}
            {!reviewResult.correctionRequired && reviewResult.issues.length === 0 && (
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-emerald-200/90 dark:border-emerald-800/70 shadow-sm p-6 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-sm">
                  <ShieldCheck className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Clean Code &bull; Zero Vulnerabilities Detected
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-lg mx-auto leading-relaxed">
                    The submitted source code was rigorously analyzed for OWASP vulnerabilities, memory limits, logic errors, and complexity bottlenecks. Zero genuine defects were detected. The original code is safe, correct, and optimal.
                  </p>
                </div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>No Refactoring Required &bull; Production-Ready</span>
                </div>
              </div>
            )}

            {/* Detected Issues List (only rendered if issues exist) */}
            {reviewResult.issues.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-[#5b4df6] dark:text-indigo-400" />
                    Detected Issues & Vulnerabilities ({reviewResult.issues.length})
                  </h3>
                  <span className="text-xs text-slate-400">Click card to collapse/expand</span>
                </div>

                {reviewResult.issues.map((iss) => (
                  <div
                    key={iss.id}
                    className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden transition-all hover:border-indigo-300 dark:hover:border-indigo-500/60"
                  >
                    {/* Issue Header */}
                    <div
                      onClick={() => toggleIssue(iss.id)}
                      className="p-4 flex items-start justify-between gap-3 cursor-pointer select-none hover:bg-slate-50/50 dark:hover:bg-slate-800/50"
                    >
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <div className="mt-0.5">
                          {iss.severity === 'Critical' ? <AlertCircle className="w-4 h-4 text-rose-500" /> :
                           iss.severity === 'High' ? <AlertTriangle className="w-4 h-4 text-orange-500" /> :
                           iss.severity === 'Medium' ? <AlertTriangle className="w-4 h-4 text-amber-500" /> :
                           <Info className="w-4 h-4 text-blue-500" />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              iss.severity === 'Critical' ? 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300' :
                              iss.severity === 'High' ? 'bg-orange-100 dark:bg-orange-950/70 text-orange-700 dark:text-orange-300' :
                              iss.severity === 'Medium' ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300' :
                              'bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300'
                            }`}>
                              {iss.severity}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 capitalize">
                              {iss.category}
                            </span>
                            {iss.lineNumber && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono text-[#5b4df6] dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-800">
                                Line {iss.lineNumber}
                              </span>
                            )}
                          </div>
                          <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{iss.title}</p>
                        </div>
                      </div>
                      <div className="text-slate-400">
                        {expandedIssues[iss.id] ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </div>
                    </div>

                    {/* Issue Expanded Body */}
                    {expandedIssues[iss.id] && (
                      <div className="px-5 pb-5 pt-2 space-y-4 border-t border-slate-100 dark:border-slate-800 text-xs">
                        <div>
                          <p className="font-semibold text-slate-700 dark:text-slate-200 mb-1">Technical Explanation:</p>
                          <p className="text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/80 p-3 rounded-xl border border-slate-200/60 dark:border-slate-700">
                            {iss.explanation}
                          </p>
                        </div>

                        <div>
                          <p className="font-semibold text-[#5b4df6] dark:text-indigo-400 mb-1">Remediation Steps:</p>
                          <p className="text-slate-600 dark:text-slate-300 leading-relaxed bg-indigo-50/50 dark:bg-indigo-950/30 p-3 rounded-xl border border-indigo-100 dark:border-indigo-900/60">
                            {iss.recommendation}
                          </p>
                        </div>

                        {iss.correctedSnippet && (
                          <div>
                            <div className="flex items-center justify-between mb-1.5">
                              <p className="font-semibold text-emerald-600 dark:text-emerald-400">Targeted Patch Snippet:</p>
                              <button
                                onClick={() => handleCopyFix(iss.correctedSnippet!, iss.id)}
                                className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 px-2.5 py-1 rounded-lg text-xs text-slate-700 dark:text-slate-200 flex items-center gap-1"
                              >
                                {copiedFixId === iss.id ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                    <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Copy Patch</span>
                                  </>
                                )}
                              </button>
                            </div>
                            <pre className="p-3.5 rounded-xl bg-slate-900 dark:bg-slate-950 border border-slate-800 text-emerald-300 font-mono text-[11px] overflow-x-auto">
                              {iss.correctedSnippet}
                            </pre>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Key Improvements Breakdown & Algorithmic Complexity Cards (when issues exist) */}
            {reviewResult.correctionRequired && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Key Improvements Breakdown */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2">
                      <CheckCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      Key Improvements & Fixes Applied
                    </h4>
                    <span className="text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                      Production Refactored
                    </span>
                  </div>

                  {reviewResult.improvements && reviewResult.improvements.length > 0 ? (
                    <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                      {reviewResult.improvements.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2 bg-slate-50/70 dark:bg-slate-800/70 p-2.5 rounded-xl border border-slate-100 dark:border-slate-700/70">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span className="leading-relaxed">{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      Remediated security vulnerabilities, added bounds checks, and resolved memory management defects.
                    </p>
                  )}
                </div>

                {/* Algorithmic Complexity Evolution */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2">
                      <Zap className="w-4 h-4 text-[#5b4df6] dark:text-indigo-400" />
                      Algorithmic Complexity Evolution
                    </h4>
                    <span className="text-[10px] font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-[#5b4df6] dark:text-indigo-300 px-2 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800">
                      Asymptotic Bounds
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-100 dark:border-slate-700">
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                        <Clock className="w-3.5 h-3.5 text-purple-500" />
                        <span>Time Complexity</span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-1.5 font-mono text-xs font-bold">
                        <span className="text-slate-500 dark:text-slate-400">{reviewResult.complexity?.timeBefore || 'O(N)'}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#5b4df6] dark:text-indigo-400" />
                        <span className="text-emerald-600 dark:text-emerald-400">{reviewResult.complexity?.timeAfter || 'O(N)'}</span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-100 dark:border-slate-700">
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                        <HardDrive className="w-3.5 h-3.5 text-blue-500" />
                        <span>Space Complexity</span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-1.5 font-mono text-xs font-bold">
                        <span className="text-slate-500 dark:text-slate-400">{reviewResult.complexity?.spaceBefore || 'O(1)'}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#5b4df6] dark:text-indigo-400" />
                        <span className="text-emerald-600 dark:text-emerald-400">{reviewResult.complexity?.spaceAfter || 'O(1)'}</span>
                      </div>
                    </div>
                  </div>

                  {reviewResult.complexity?.analysis && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed bg-slate-50 dark:bg-slate-800/80 p-2.5 rounded-xl border border-slate-100 dark:border-slate-700">
                      {reviewResult.complexity.analysis}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Security & Performance Diagnostics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Security Analysis */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm p-5 space-y-3">
                <h4 className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-500" />
                  Security & Threat Vector Analysis
                </h4>
                <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed prose prose-sm dark:prose-invert max-w-none">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {reviewResult.securityNotes || "No specific security vulnerabilities detected."}
                  </ReactMarkdown>
                </div>
              </div>

              {/* Performance Notes */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm p-5 space-y-3">
                <h4 className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider flex items-center gap-2">
                  <Activity className="w-4 h-4 text-purple-500" />
                  Runtime & Architecture Remarks
                </h4>
                <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed prose prose-sm dark:prose-invert max-w-none">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {reviewResult.performanceNotes || "Standard complexity bounds observed."}
                  </ReactMarkdown>
                </div>
              </div>
            </div>

            {/* Before-and-After Code Comparison View (only rendered when correction is required) */}
            {reviewResult.correctionRequired && reviewResult.fullRefactoredCode && (
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden space-y-0">
                {/* Header with Mode Toggles */}
                <div className="px-5 py-3.5 bg-slate-50/80 dark:bg-slate-800/80 border-b border-slate-200/60 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
                      Before-and-After Code Comparison
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* View Mode Pills */}
                    <div className="flex items-center bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 rounded-xl p-0.5 text-xs shadow-xs">
                      <button
                        onClick={() => setDiffViewMode('split')}
                        className={`px-3 py-1 rounded-lg font-medium transition-all flex items-center gap-1.5 ${
                          diffViewMode === 'split' ? 'bg-[#5b4df6] text-white shadow-xs' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <SplitSquareVertical className="w-3.5 h-3.5" />
                        <span>Side-by-Side</span>
                      </button>
                      <button
                        onClick={() => setDiffViewMode('corrected')}
                        className={`px-3 py-1 rounded-lg font-medium transition-all ${
                          diffViewMode === 'corrected' ? 'bg-[#5b4df6] text-white shadow-xs' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <span>Corrected Only</span>
                      </button>
                      <button
                        onClick={() => setDiffViewMode('original')}
                        className={`px-3 py-1 rounded-lg font-medium transition-all ${
                          diffViewMode === 'original' ? 'bg-[#5b4df6] text-white shadow-xs' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <span>Original Only</span>
                      </button>
                    </div>

                    {/* Apply Fix Button */}
                    <button
                      onClick={handleApplyFix}
                      className="bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs"
                      title="Load corrected code into the editor above"
                    >
                      {appliedFix ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                      <span>{appliedFix ? 'Applied to Editor!' : 'Apply to Editor'}</span>
                    </button>

                    {/* Copy Corrected Code Button */}
                    <button
                      onClick={handleCopyRefactored}
                      className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 px-3 py-1.5 rounded-xl text-xs text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white flex items-center gap-1.5 shadow-xs"
                    >
                      {copiedRefactored ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Corrected Code</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Comparison Body */}
                <div className="p-4 sm:p-5">
                  {diffViewMode === 'split' ? (
                    /* Side-by-Side View */
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {/* Left: Original Code */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200/80 dark:border-rose-800/70 text-rose-700 dark:text-rose-300 text-xs font-semibold">
                          <span className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-rose-500" />
                            Original Submitted Code ({reviewResult.code ? reviewResult.code.split('\n').length : lineCount} lines)
                          </span>
                          <span className="text-[10px] bg-rose-200/60 dark:bg-rose-900/60 px-1.5 py-0.5 rounded">Vulnerabilities Detected</span>
                        </div>
                        <pre className="p-4 rounded-xl bg-slate-900 dark:bg-slate-950 border border-slate-800 font-mono text-xs text-slate-300 overflow-x-auto leading-relaxed max-h-[500px]">
                          {reviewResult.code || code}
                        </pre>
                      </div>

                      {/* Right: Corrected Code */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/70 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                          <span className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            Corrected & Production-Ready ({reviewResult.fullRefactoredCode.split('\n').length} lines)
                          </span>
                          <span className="text-[10px] bg-emerald-200/60 dark:bg-emerald-900/60 px-1.5 py-0.5 rounded font-bold">Secure & Optimized</span>
                        </div>
                        <pre className="p-4 rounded-xl bg-slate-900 dark:bg-slate-950 border border-slate-800 font-mono text-xs text-emerald-300 overflow-x-auto leading-relaxed max-h-[500px]">
                          {reviewResult.fullRefactoredCode}
                        </pre>
                      </div>
                    </div>
                  ) : diffViewMode === 'corrected' ? (
                    /* Corrected Only View */
                    <div className="space-y-2">
                      <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/70 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-500" />
                          Corrected & Production-Ready Code ({reviewResult.fullRefactoredCode.split('\n').length} lines)
                        </span>
                        <span className="text-[10px] bg-emerald-200/60 dark:bg-emerald-900/60 px-1.5 py-0.5 rounded font-bold">Secure & Verified</span>
                      </div>
                      <pre className="p-4 rounded-xl bg-slate-900 dark:bg-slate-950 border border-slate-800 font-mono text-xs text-emerald-300 overflow-x-auto leading-relaxed max-h-[600px]">
                        {reviewResult.fullRefactoredCode}
                      </pre>
                    </div>
                  ) : (
                    /* Original Only View */
                    <div className="space-y-2">
                      <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200/80 dark:border-rose-800/70 text-rose-700 dark:text-rose-300 text-xs font-semibold">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-rose-500" />
                          Original Submitted Code
                        </span>
                      </div>
                      <pre className="p-4 rounded-xl bg-slate-900 dark:bg-slate-950 border border-slate-800 font-mono text-xs text-slate-300 overflow-x-auto leading-relaxed max-h-[600px]">
                        {reviewResult.code || code}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
