'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  Layers,
  Calculator,
  Code2,
  CheckCircle2,
  AlertCircle,
  Play,
  RotateCw,
  Zap,
  TrendingUp,
  FileCheck
} from 'lucide-react';
import {
  SentimentComparisonResponse,
  MathProblemResponse,
  JsonExtractionResponse
} from '@/types';
import {
  runSentimentBenchmark,
  runMathBenchmark,
  runJsonExtractionBenchmark
} from '@/lib/api';

export default function PromptLab() {
  const [activeExercise, setActiveExercise] = useState<'sentiment' | 'math' | 'json'>('sentiment');

  // Exercise 1 State
  const [sentimentText, setSentimentText] = useState(
    'The system crashed 5 times during our demo, but hey, at least the error screen has nice glowing purple borders!'
  );
  const [sentimentResult, setSentimentResult] = useState<SentimentComparisonResponse | null>(null);
  const [sentimentLoading, setSentimentLoading] = useState(false);

  // Exercise 2 State
  const [mathProblem, setMathProblem] = useState(
    'Our RAG application processes 50,000 queries per day. Each query averages 800 prompt tokens and 200 completion tokens. Groq charges $0.05 per 1M input tokens and $0.08 per 1M output tokens. ChromaDB persistent disk hosting costs $40/month. What is the total monthly operating expense assuming a 30.5-day month?'
  );
  const [mathResult, setMathResult] = useState<MathProblemResponse | null>(null);
  const [mathLoading, setMathLoading] = useState(false);

  // Exercise 3 State
  const [jsonText, setJsonText] = useState(
    'Incident KB-SEC-901: Lead Engineer Sarah Connor from Khlyro Core Systems upgraded the production cluster to ChromaDB 0.5.23 and FastAPI on Kubernetes. Document chunk overlap was reconfigured to 100 tokens with a 0.35 cosine threshold, achieving 99.4% retrieval accuracy. Action: Immediate deployment recommended.'
  );
  const [jsonResult, setJsonResult] = useState<JsonExtractionResponse | null>(null);
  const [jsonLoading, setJsonLoading] = useState(false);

  const handleRunSentiment = async () => {
    setSentimentLoading(true);
    try {
      const res = await runSentimentBenchmark(sentimentText);
      setSentimentResult(res);
    } catch (e: any) {
      alert(e.message);
    } finally {
      setSentimentLoading(false);
    }
  };

  const handleRunMath = async () => {
    setMathLoading(true);
    try {
      const res = await runMathBenchmark(mathProblem);
      setMathResult(res);
    } catch (e: any) {
      alert(e.message);
    } finally {
      setMathLoading(false);
    }
  };

  const handleRunJson = async () => {
    setJsonLoading(true);
    try {
      const res = await runJsonExtractionBenchmark(jsonText);
      setJsonResult(res);
    } catch (e: any) {
      alert(e.message);
    } finally {
      setJsonLoading(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 bg-slate-50/60 dark:bg-slate-950/60 transition-colors">
      <div className="w-full max-w-none space-y-6">
        {/* Header */}
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI-2 Prompt Engineering Milestone</span>
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Prompt Engineering Benchmark Lab
          </h2>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 font-normal mt-1">
            Empirical comparative analysis demonstrating Zero-Shot vs Few-Shot learning, Chain-of-Thought (CoT) multi-step reasoning, and Structured JSON Extraction with schema validation.
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <button
            onClick={() => setActiveExercise('sentiment')}
            className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-all ${
              activeExercise === 'sentiment'
                ? 'bg-[#5b4df6] text-white shadow-md shadow-indigo-500/25'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>1. Zero-Shot vs Few-Shot</span>
          </button>

          <button
            onClick={() => setActiveExercise('math')}
            className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-all ${
              activeExercise === 'math'
                ? 'bg-[#5b4df6] text-white shadow-md shadow-indigo-500/25'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span>2. Chain-of-Thought (CoT)</span>
          </button>

          <button
            onClick={() => setActiveExercise('json')}
            className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-all ${
              activeExercise === 'json'
                ? 'bg-[#5b4df6] text-white shadow-md shadow-indigo-500/25'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Code2 className="w-4 h-4" />
            <span>3. Structured JSON Schema</span>
          </button>
        </div>

        {/* Exercise 1: Sentiment */}
        {activeExercise === 'sentiment' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-700 dark:text-purple-400">
                  Exercise 1: Sarcastic & Nuanced Sentiment Classification
                </span>
                <span className="text-[11px] text-slate-400 font-medium">
                  Tests in-context exemplar conditioning vs raw zero-shot
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Input Sentence (Includes sarcastic praise masking system crash):
                </label>
                <textarea
                  rows={2}
                  value={sentimentText}
                  onChange={(e) => setSentimentText(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:bg-white dark:focus:bg-slate-800"
                />
              </div>

              <button
                onClick={handleRunSentiment}
                disabled={sentimentLoading}
                className="px-5 py-2.5 rounded-xl bg-[#5b4df6] hover:bg-[#4d3fe3] text-white text-xs font-bold flex items-center gap-2 shadow-md shadow-indigo-500/25 active:scale-95 transition-all"
              >
                {sentimentLoading ? <RotateCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                <span>Execute Comparative Sentiment Benchmark</span>
              </button>
            </div>

            {sentimentResult && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Zero-Shot Card */}
                  <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Zero-Shot Conditioning</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        sentimentResult.zero_shot.label === 'NEGATIVE'
                          ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                          : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                      }`}>
                        {sentimentResult.zero_shot.label}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      <strong>Confidence Score:</strong> {(sentimentResult.zero_shot.confidence_score! * 100).toFixed(1)}%
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 italic bg-slate-50 dark:bg-slate-800/80 p-3 rounded-xl border border-slate-100 dark:border-slate-700">
                      &ldquo;{sentimentResult.zero_shot.reasoning}&rdquo;
                    </p>
                  </div>

                  {/* Few-Shot Card */}
                  <div className="bg-purple-50/50 dark:bg-purple-950/30 p-6 rounded-2xl border border-purple-200 dark:border-purple-800/70 shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-purple-800 dark:text-purple-300 uppercase">Few-Shot Exemplar Guided</span>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        {sentimentResult.few_shot.label} (VERIFIED)
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-200">
                      <strong>Confidence Score:</strong> {(sentimentResult.few_shot.confidence_score! * 100).toFixed(1)}%
                    </p>
                    <p className="text-xs text-slate-700 dark:text-slate-300 italic bg-white dark:bg-slate-900 p-3 rounded-xl border border-purple-100 dark:border-purple-900/60">
                      &ldquo;{sentimentResult.few_shot.reasoning}&rdquo;
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 shadow-sm">
                  <p className="font-bold text-purple-700 dark:text-purple-400 mb-1">Empirical Analysis:</p>
                  <p>{sentimentResult.analysis}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Exercise 2: Chain of Thought */}
        {activeExercise === 'math' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-700 dark:text-purple-400">
                  Exercise 2: Multi-Step Capacity & Operating Cost Word Problem
                </span>
                <span className="text-[11px] text-slate-400 font-medium">
                  Direct Prompting vs Step-by-Step Chain-of-Thought
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Complex Arithmetic Word Problem:
                </label>
                <textarea
                  rows={3}
                  value={mathProblem}
                  onChange={(e) => setMathProblem(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:bg-white dark:focus:bg-slate-800"
                />
              </div>

              <button
                onClick={handleRunMath}
                disabled={mathLoading}
                className="px-5 py-2.5 rounded-xl bg-[#5b4df6] hover:bg-[#4d3fe3] text-white text-xs font-bold flex items-center gap-2 shadow-md shadow-indigo-500/25 active:scale-95 transition-all"
              >
                {mathLoading ? <RotateCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                <span>Solve with Direct Prompting & Chain-of-Thought</span>
              </button>
            </div>

            {mathResult && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Direct Guess Card */}
                  <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Direct Prompting Answer</span>
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-mono">
                      {mathResult.direct_answer}
                    </div>
                    <p className="text-xs text-slate-400">
                      Direct single-token projection prone to compounding arithmetic drift on unit transformations.
                    </p>
                  </div>

                  {/* CoT Verified Card */}
                  <div className="bg-purple-50/50 dark:bg-purple-950/30 p-6 rounded-2xl border border-purple-200 dark:border-purple-800/70 shadow-sm space-y-3">
                    <span className="text-xs font-bold text-purple-800 dark:text-purple-300 uppercase">Chain-of-Thought Final Verified Value</span>
                    <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800 text-purple-800 dark:text-purple-300 text-base font-bold font-mono">
                      {mathResult.final_verified_answer}
                    </div>
                    <p className="text-xs text-emerald-700 dark:text-emerald-400 flex items-center gap-1 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Decomposed into verified intermediate sub-goals.</span>
                    </p>
                  </div>
                </div>

                {/* Step by Step Breakdown */}
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
                  <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    Intermediate Decomposition Steps:
                  </span>
                  <div className="space-y-2">
                    {mathResult.chain_of_thought_steps.map((step, idx) => (
                      <div key={idx} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 font-mono">
                        {step}
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">{mathResult.comparison}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Exercise 3: Structured JSON */}
        {activeExercise === 'json' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-700 dark:text-purple-400">
                  Exercise 3: Structured JSON Extraction with Schema Validation
                </span>
                <span className="text-[11px] text-slate-400 font-medium">
                  Deterministic schema conformance & missing field auditing
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Unstructured Technical Incident Text:
                </label>
                <textarea
                  rows={3}
                  value={jsonText}
                  onChange={(e) => setJsonText(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:bg-white dark:focus:bg-slate-800"
                />
              </div>

              <button
                onClick={handleRunJson}
                disabled={jsonLoading}
                className="px-5 py-2.5 rounded-xl bg-[#5b4df6] hover:bg-[#4d3fe3] text-white text-xs font-bold flex items-center gap-2 shadow-md shadow-indigo-500/25 active:scale-95 transition-all"
              >
                {jsonLoading ? <RotateCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                <span>Extract & Validate Structured Schema</span>
              </button>
            </div>

            {jsonResult && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex flex-wrap items-center justify-between gap-2 shadow-sm">
                  <div className="flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-300 font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>{jsonResult.validation_status}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">Missing fields audited:</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-emerald-200 dark:border-emerald-800 font-mono font-medium">
                      {jsonResult.missing_fields.length === 0 ? 'None (Full Schema Match)' : jsonResult.missing_fields.join(', ')}
                    </span>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-3 block">
                    Structured Output (Valid JSON):
                  </span>
                  <pre className="p-4 rounded-xl bg-slate-900 dark:bg-slate-950 text-xs text-purple-300 font-mono overflow-x-auto shadow-inner border border-slate-800">
                    {JSON.stringify(jsonResult.structured_data, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
