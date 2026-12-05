'use client';

import React, { useState } from 'react';
import {
  UploadCloud,
  FileText,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  RotateCw,
  Database,
  Layers,
  FileCheck,
  HardDrive
} from 'lucide-react';
import { DocumentInfo } from '@/types';
import { uploadDocument, deleteDocument } from '@/lib/api';

interface KnowledgeBaseManagerProps {
  documents: DocumentInfo[];
  totalChunks: number;
  onRefreshDocs: () => void;
  isLoading: boolean;
}

export default function KnowledgeBaseManager({
  documents,
  totalChunks,
  onRefreshDocs,
  isLoading
}: KnowledgeBaseManagerProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    setUploadError(null);
    setUploadSuccess(null);
    try {
      const res = await uploadDocument(file);
      setUploadSuccess(`Successfully indexed "${res.filename}" into ${res.chunks_created} vector chunks!`);
      onRefreshDocs();
    } catch (err: any) {
      setUploadError(err.message || 'Failed to upload and index document.');
    } finally {
      setUploading(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleDelete = async (docId: string) => {
    if (!confirm(`Are you sure you want to remove "${docId}" from vector storage?`)) return;
    try {
      await deleteDocument(docId);
      onRefreshDocs();
    } catch (err: any) {
      alert(`Delete failed: ${err.message}`);
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 bg-slate-50/60 dark:bg-slate-950/60 transition-colors">
      <div className="w-full max-w-none space-y-6">
        {/* Header Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Knowledge Base Management
            </h2>
            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 font-normal mt-1">
              Upload, inspect, and manage verified technical documents indexed for grounded RAG retrieval.
            </p>
          </div>
          <button
            onClick={onRefreshDocs}
            disabled={isLoading}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm flex items-center gap-2 self-start md:self-auto transition-all"
          >
            <RotateCw className={`w-3.5 h-3.5 text-purple-600 dark:text-purple-400 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh Index</span>
          </button>
        </div>

        {/* 3 Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5">
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Indexed Documents
              </span>
              <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400">
                <FileCheck className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-black text-slate-900 dark:text-white mt-3">
              {documents.length}
            </p>
            <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
              +100% Verified Technical Documentation
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Total Vector Chunks
              </span>
              <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
                <Layers className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-black text-slate-900 dark:text-white mt-3">
              {totalChunks}
            </p>
            <p className="text-[11px] text-purple-600 dark:text-purple-400 font-semibold mt-1">
              600 tokens/chunk with 100 token overlap
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Vector Architecture
              </span>
              <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                <HardDrive className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl font-bold text-slate-900 dark:text-white mt-3">
              all-MiniLM-L6-v2 (384-D)
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
              In-function ONNX / Dense Cosine Retrieval
            </p>
          </div>
        </div>

        {/* Drag and Drop Upload Area */}
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`p-8 rounded-3xl border-2 border-dashed transition-all text-center relative ${
            dragActive
              ? 'border-purple-500 bg-purple-50/50 dark:bg-purple-950/30 shadow-md'
              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-purple-300 dark:hover:border-purple-500/50 shadow-sm'
          }`}
        >
          <input
            type="file"
            id="file-upload-input"
            accept=".pdf,.md,.txt"
            onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
            className="hidden"
          />

          <div className="flex flex-col items-center justify-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-purple-50 dark:bg-purple-950/60 border border-purple-100 dark:border-purple-800/60 flex items-center justify-center text-purple-600 dark:text-purple-400 shadow-sm">
              <UploadCloud className={`w-7 h-7 ${uploading ? 'animate-bounce text-purple-700 dark:text-purple-300' : ''}`} />
            </div>

            <div>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                Drag & drop your PDF or Markdown file here, or{' '}
                <label
                  htmlFor="file-upload-input"
                  className="text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 underline cursor-pointer"
                >
                  browse files
                </label>
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Supports PDF text extraction, Markdown (.md), and Text (.txt) up to 25MB.
              </p>
            </div>
          </div>

          {uploading && (
            <div className="mt-4 p-3 rounded-xl bg-purple-50 dark:bg-purple-950/50 border border-purple-200 dark:border-purple-800 text-xs text-purple-700 dark:text-purple-300 flex items-center justify-center gap-2 font-medium">
              <RotateCw className="w-4 h-4 animate-spin text-purple-600 dark:text-purple-400" />
              <span>Parsing document, computing 384-D embeddings, and indexing chunks...</span>
            </div>
          )}

          {uploadSuccess && (
            <div className="mt-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 flex items-center justify-center gap-2 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>{uploadSuccess}</span>
            </div>
          )}

          {uploadError && (
            <div className="mt-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs text-red-800 dark:text-red-300 flex items-center justify-center gap-2 font-semibold">
              <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400" />
              <span>{uploadError}</span>
            </div>
          )}
        </div>

        {/* Indexed Documents Table */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Indexed Technical Documents ({documents.length})
              </h3>
            </div>
            <span className="text-xs text-slate-400 font-mono">
              Metadata: document_name, page_number, chunk_id
            </span>
          </div>

          {documents.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-400">
              No documents currently indexed.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/80 dark:bg-slate-800/80 text-slate-500 dark:text-slate-300 font-bold uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">
                  <tr>
                    <th className="py-3 px-6">Document Name</th>
                    <th className="py-3 px-4">Pages</th>
                    <th className="py-3 px-4">Chunks</th>
                    <th className="py-3 px-4">Size</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {documents.map((doc, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-6 font-semibold text-slate-900 dark:text-white flex items-center gap-2.5">
                        <FileText className="w-4 h-4 text-purple-600 dark:text-purple-400 flex-shrink-0" />
                        <span className="truncate max-w-xs">{doc.filename}</span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-600 dark:text-slate-300">
                        {doc.page_count}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-purple-700 dark:text-purple-400">
                        {doc.chunk_count}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-500 dark:text-slate-400">
                        {formatBytes(doc.file_size_bytes)}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-semibold text-[10px]">
                          Indexed
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        <button
                          onClick={() => handleDelete(doc.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
                          title="Delete Document"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
