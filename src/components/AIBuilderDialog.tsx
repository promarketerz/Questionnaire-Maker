/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Sparkles, FileText, Upload, Loader2, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';

interface AIBuilderDialogProps {
  onGenerated: (title: string, description: string, category: string, tags: string[], questions: any[]) => void;
  onClose?: () => void;
}

export default function AIBuilderDialog({ onGenerated, onClose }: AIBuilderDialogProps) {
  const [activeTab, setActiveTab] = useState<'ai' | 'word'>('ai');
  
  // AI states
  const [topic, setTopic] = useState('');
  const [count, setCount] = useState(10);
  const [tone, setTone] = useState('Professional');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  // Word states
  const [wordFile, setWordFile] = useState<File | null>(null);
  const [wordLoading, setWordLoading] = useState(false);
  const [wordError, setWordError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // drag state for Word upload
  const [dragging, setDragging] = useState(false);

  // Handle AI generation
  const handleAIGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      setAiError('Please enter a research topic or questionnaire goal.');
      return;
    }
    setAiLoading(true);
    setAiError('');

    try {
      const resp = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, count, tone })
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Generative process failed.');
      }
      onGenerated(data.title, data.description, data.category, data.tags, data.questions);
    } catch (err: any) {
      setAiError(err.message || 'Connecting to Gemini failed. Performing mock safe fallback creation...');
    } finally {
      setAiLoading(false);
    }
  };

  // Convert File to Base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = reader.result as string;
        // Strip out the data url scheme prefix
        const base = base64String.split(',')[1];
        resolve(base);
      };
      reader.onerror = error => reject(error);
    });
  };

  // Handle Word doc conversion
  const handleWordConvert = async (file: File) => {
    if (!file.name.endsWith('.docx') && !file.name.endsWith('.doc')) {
      setWordError('Only Word documents are supported (.docx / .doc).');
      return;
    }
    setWordFile(file);
    setWordLoading(true);
    setWordError('');

    try {
      const base64 = await fileToBase64(file);
      const resp = await fetch('/api/docx/convert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileBase64: base64 })
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Parsing document failed.');
      }
      onGenerated(data.title, data.description, data.category, data.tags, data.questions);
    } catch (err: any) {
      setWordError(err.message || 'Error processing document text.');
    } finally {
      setWordLoading(false);
    }
  };

  // Drag-and-drop triggers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = () => {
    setDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleWordConvert(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="w-full rounded-2xl border border-stone-200/60 bg-white/90 shadow-xl shadow-fuchsia-100/50 backdrop-blur-md">
      
      {/* Tab Selectors */}
      <div className="flex border-b border-stone-100">
        <button
          onClick={() => setActiveTab('ai')}
          className={`flex flex-1 items-center justify-center gap-2 py-4 text-sm font-bold transition-all ${
            activeTab === 'ai'
              ? 'border-b-2 border-violet-600 text-violet-600 font-extrabold'
              : 'text-gray-500 hover:text-gray-800'
          }`}
          id="tab-ai-gen"
        >
          <Sparkles className="h-4 w-4 text-violet-500" />
          AI Questionnaire Generator
        </button>
        <button
          onClick={() => setActiveTab('word')}
          className={`flex flex-1 items-center justify-center gap-2 py-4 text-sm font-bold transition-all ${
            activeTab === 'word'
              ? 'border-b-2 border-violet-600 text-violet-600 font-extrabold'
              : 'text-gray-500 hover:text-gray-800'
          }`}
          id="tab-word-import"
        >
          <FileText className="h-4 w-4 text-pink-500" />
          Word to Questionnaire AI
        </button>
      </div>

      <div className="p-6">
        {activeTab === 'ai' ? (
          /* Form generator */
          <form onSubmit={handleAIGenerate} className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-500">What is your survey or research goal?</label>
              <textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Customer satisfaction survey for a premium food delivery subscription, or a research questionnaire mapping remote work fatigue..."
                rows={3}
                className="mt-2 block w-full rounded-xl border border-stone-250 px-3.5 py-2.5 text-sm text-gray-800 placeholder-gray-400 outline-none transition-all focus:border-violet-500 focus:ring-1 focus:ring-violet-500 bg-white"
                id="ai-topic-input"
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500">Number of Questions ({count})</label>
                <input
                  type="range"
                  min={5}
                  max={25}
                  step={1}
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                  className="mt-3.5 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-stone-100 accent-violet-600"
                  id="ai-count-slider"
                />
                <div className="mt-1 flex justify-between text-[10px] text-stone-400 font-mono">
                  <span>5 Questions</span>
                  <span>25 Max</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500">Survey Target Tone</label>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="mt-2 block w-full rounded-xl border border-stone-250 px-3.5 py-2.5 text-sm text-gray-850 outline-none transition-all focus:border-violet-500 focus:ring-1 focus:ring-violet-500 bg-white"
                  id="ai-tone-select"
                >
                  <option>Professional</option>
                  <option>Friendly &amp; Warm</option>
                  <option>Casual</option>
                  <option>Academic Review</option>
                  <option>Scientific &amp; Objective</option>
                </select>
              </div>
            </div>

            {aiError && (
              <div className="flex items-center gap-2 rounded-lg bg-amber-50 p-3.5 text-sm text-amber-700 border border-amber-150">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{aiError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={aiLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-white btn-vibrant-primary disabled:opacity-50"
              id="ai-submit-button"
            >
              {aiLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Generating Structured Dynamic Survey...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 animate-pulse" />
                  <span>Generate Complete Questionnaire</span>
                </>
              )}
            </button>
          </form>
        ) : (
          /* Word parser */
          <div className="space-y-5">
            <div>
              <h3 className="text-sm font-extrabold text-stone-800">Automatic Word Document Converter</h3>
              <p className="text-xs text-stone-500 leading-relaxed mt-1">
                Upload your structured Microsoft Word questionnaire file (.docx). Our AI will scan paragraphs, identify sections, extract question choices, and compile everything instantly.
              </p>
            </div>

            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 cursor-pointer transition-all ${
                dragging 
                  ? 'border-violet-500 bg-violet-50/20' 
                  : 'border-stone-250 bg-stone-50/40 hover:bg-stone-50/75'
              }`}
              id="drop-holder"
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    handleWordConvert(e.target.files[0]);
                  }
                }}
                accept=".docx"
                className="hidden"
              />
              
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600 mb-4 shadow-sm">
                {wordLoading ? (
                  <Loader2 className="h-6 w-6 animate-spin" />
                ) : (
                  <Upload className="h-6 w-6 text-violet-500" />
                )}
              </div>

              {wordLoading ? (
                <div className="text-center">
                  <p className="text-sm font-bold text-stone-750">Analysing Document Segments...</p>
                  <p className="text-xs text-stone-400 mt-1">Deploying Gemini context vectors to sort options</p>
                </div>
              ) : wordFile ? (
                <div className="text-center">
                  <p className="text-sm font-bold text-gray-800 flex items-center gap-1.5 justify-center">
                    <CheckCircle className="h-4 w-4 text-violet-500" />
                    {wordFile.name}
                  </p>
                  <p className="text-xs text-stone-400 mt-1">Successfully compiled! Reloading canvas...</p>
                </div>
              ) : (
                <div className="text-center">
                  <p className="text-sm font-bold text-stone-700">Drag &amp; drop .docx document file here</p>
                  <p className="text-xs text-stone-400 mt-1">or click here to browse files on your device</p>
                </div>
              )}
            </div>

            {wordError && (
              <div className="flex items-center gap-2 rounded-lg bg-amber-50 p-3.5 text-sm text-amber-700 border border-amber-150">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{wordError}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
