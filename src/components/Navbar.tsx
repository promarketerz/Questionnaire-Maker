/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { FormInput, FileSpreadsheet, Sparkles, FolderKanban, Info } from 'lucide-react';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export default function Navbar({ currentPath, onNavigate }: NavbarProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-stone-200/60 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Logo and Brand */}
        <div 
          onClick={() => onNavigate('/')} 
          className="flex cursor-pointer items-center gap-2.5 transition-transform hover:scale-[1.01]"
          id="nav-logo"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-600 via-fuchsia-500 to-pink-500 text-white shadow-violet-100 shadow-lg">
            <FormInput className="h-5 w-5" />
          </div>
          <div>
            <span className="font-display text-lg font-bold tracking-tight text-gray-900">
              Questionnaire<span className="font-bold text-violet-600">Maker</span>
            </span>
            <div className="font-mono text-[9px] font-semibold uppercase tracking-widest text-gray-400">No-Signup SaaS</div>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1.5 md:flex">
          <button
            onClick={() => onNavigate('/')}
            className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition-all ${
              currentPath === '/' 
                ? 'bg-violet-50 text-violet-700 font-bold' 
                : 'text-gray-650 hover:bg-stone-50 hover:text-gray-900'
            }`}
            id="nav-home-btn"
          >
            Create Form
          </button>
          
          <button
            onClick={() => onNavigate('/questionnaire-templates')}
            className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition-all ${
              currentPath.includes('template') 
                ? 'bg-violet-50 text-violet-700 font-bold' 
                : 'text-gray-650 hover:bg-stone-50 hover:text-gray-900'
            }`}
            id="nav-templates-btn"
          >
            <FolderKanban className="h-4 w-4" />
            Templates
          </button>
        </nav>

        {/* Global Action Header Items */}
        <div className="flex items-center gap-2.5">
          <div className="hidden items-center gap-2 rounded-full border border-violet-100/60 bg-violet-50/20 px-3.5 py-1.5 md:flex">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-pink-400 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-pink-500"></span>
            </span>
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-violet-600">Cache Saved</span>
          </div>

          <button
            onClick={() => onNavigate('/questionnaire-templates')}
            className="group flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-50 to-pink-50 px-4 py-2 text-xs font-bold text-violet-700 hover:from-violet-100 hover:to-pink-100 transition-all border border-violet-100/60"
            id="nav-action-template"
          >
            <Sparkles className="h-4 w-4 text-violet-600 transition-transform group-hover:rotate-12" />
            <span>AI Generator</span>
          </button>
        </div>
      </div>
    </header>
  );
}
