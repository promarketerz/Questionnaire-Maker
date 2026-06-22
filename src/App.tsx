/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar.tsx';
import AIBuilderDialog from './components/AIBuilderDialog.tsx';
import QuestionEditor from './components/QuestionEditor.tsx';
import AnalyticsDashboard from './components/AnalyticsDashboard.tsx';
import SubmissionForm from './components/SubmissionForm.tsx';
import RequestEditDialog from './components/RequestEditDialog.tsx';
import SitemapTemplates from './components/SitemapTemplates.tsx';

import { 
  Plus, Upload, Sparkles, FileText, Share2, Clipboard, Chrome,
  CheckCircle, ArrowRight, BookOpen, Search, HelpCircle, 
  Trash2, QrCode, Mail, Link2, ExternalLink
} from 'lucide-react';

interface CachedSurvey {
  id: string;
  title: string;
  editToken: string;
  createdAt: string;
  responsesCount?: number;
}

const getPublicShareOrigin = () => {
  const origin = window.location.origin;
  if (origin.includes('ais-dev-')) {
    return origin.replace('ais-dev-', 'ais-pre-');
  }
  return origin;
};

export default function App() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  
  // Local cached surveys history
  const [myDrafts, setMyDrafts] = useState<CachedSurvey[]>([]);

  // Workspace configuration state
  const [activeTab, setActiveTab] = useState<'build' | 'analytics'>('build');
  const [loadingSurvey, setLoadingSurvey] = useState(false);
  const [errorSurvey, setErrorSurvey] = useState('');
  
  // Loaded active states
  const [activeQuestionnaire, setActiveQuestionnaire] = useState<any>(null);
  const [activeQuestions, setActiveQuestions] = useState<any[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [editRequestOpen, setEditRequestOpen] = useState(false);

  // Home configuration states
  const [showMetadataForm, setShowMetadataForm] = useState(false);
  const [showAIGenerator, setShowAIGenerator] = useState(false);
  
  const [newSurveyTitle, setNewSurveyTitle] = useState('');
  const [newSurveyDesc, setNewSurveyDesc] = useState('');
  const [newSurveyCategory, setNewSurveyCategory] = useState('Business');
  const [creatingSurvey, setCreatingSurvey] = useState(false);

  // Search parameters for discovery section
  const [discoverySearch, setDiscoverySearch] = useState('');
  const [discoveryCat, setDiscoveryCat] = useState('All');
  const [discoveryList, setDiscoveryList] = useState<any[]>([]);

  // Link copy success flags
  const [copiedElement, setCopiedElement] = useState<string | null>(null);

  // React router navigation synchronization
  const navigate = (path: string) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Fetch local drafts history on load
  useEffect(() => {
    try {
      const stored = localStorage.getItem('qm_my_drafts');
      if (stored) {
        setMyDrafts(JSON.parse(stored));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Save drafts to memory cache
  const cacheDraft = (id: string, title: string, editToken: string) => {
    try {
      const stored = localStorage.getItem('qm_my_drafts');
      let drafts: CachedSurvey[] = stored ? JSON.parse(stored) : [];
      
      // Prevent duplicates
      drafts = drafts.filter(d => d.id !== id);
      drafts.unshift({
        id,
        title,
        editToken,
        createdAt: new Date().toISOString()
      });

      localStorage.setItem('qm_my_drafts', JSON.stringify(drafts));
      setMyDrafts(drafts);
    } catch (e) {
      console.error(e);
    }
  };

  // Remove draft from local cache
  const removeDraftFromCache = (id: string) => {
    const updated = myDrafts.filter(d => d.id !== id);
    localStorage.setItem('qm_my_drafts', JSON.stringify(updated));
    setMyDrafts(updated);
  };

  // Fetch public questionnaires list for discovery section
  const fetchDiscoveryList = async () => {
    try {
      const query = new URLSearchParams();
      if (discoveryCat !== 'All') query.append('category', discoveryCat);
      if (discoverySearch) query.append('search', discoverySearch);

      const resp = await fetch(`/api/questionnaires?${query.toString()}`);
      if (resp.ok) {
        const data = await resp.json();
        setDiscoveryList(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (currentPath === '/') {
      fetchDiscoveryList();
    }
  }, [currentPath, discoveryCat, discoverySearch]);

  // Handle route loading inside editor and submissions
  useEffect(() => {
    const editMatch = currentPath.match(/^\/edit\/([a-zA-Z0-9_-]+)/);
    const submissionMatch = currentPath.match(/^\/q\/([a-zA-Z0-9_-]+)/);
    
    // Check if we hit an SEO slug directly (e.g., /customer-feedback-questionnaire)
    const seoSlugs = [
      'customer-feedback-questionnaire',
      'employee-survey-template',
      'market-research-questionnaire',
      'education-questionnaire',
      'event-feedback-form',
      'healthcare-survey-template',
      'business-survey-template',
      'research-questionnaire',
      'free-questionnaire-maker'
    ];
    const seoSlugMatch = seoSlugs.find(s => `/${s}` === currentPath);

    if (editMatch || submissionMatch || seoSlugMatch) {
      const targetIdOrSlug = editMatch 
        ? editMatch[1] 
        : (submissionMatch ? submissionMatch[1] : seoSlugMatch);
      
      const searchParams = new URLSearchParams(window.location.search);
      const urlToken = searchParams.get('editToken') || '';

      setLoadingSurvey(true);
      setErrorSurvey('');

      fetch(`/api/questionnaires/${targetIdOrSlug}?editToken=${urlToken}`)
        .then(async (resp) => {
          if (!resp.ok) {
            throw new Error('This survey record does not exist or has been toggled to Private restrictions.');
          }
          const data = await resp.json();
          setActiveQuestionnaire(data.questionnaire);
          setActiveQuestions(data.questions || []);
          setIsAdmin(data.isOwner);
        })
        .catch(err => {
          setErrorSurvey(err.message || 'Error syncing workspace file.');
        })
        .finally(() => {
          setLoadingSurvey(false);
        });
    } else {
      setActiveQuestionnaire(null);
      setActiveQuestions([]);
      setIsAdmin(false);
    }
  }, [currentPath]);

  // Create standard customized blank template
  const handleCreateEmptySurvey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSurveyTitle.trim()) return;
    setCreatingSurvey(true);

    try {
      const resp = await fetch('/api/questionnaires', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newSurveyTitle,
          description: newSurveyDesc,
          category: newSurveyCategory,
          tags: ['Custom', newSurveyCategory],
          public: true
        })
      });

      if (resp.ok) {
        const data = await resp.json();
        // Cache locally for recover page of workspace
        cacheDraft(data.questionnaire.id, data.questionnaire.title, data.editToken);
        // Direct route to customization board
        navigate(`/edit/${data.questionnaire.id}?editToken=${data.editToken}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCreatingSurvey(false);
      setShowMetadataForm(false);
    }
  };

  // Duplicate a template to editable sandbox
  const handleUseTemplateCopy = async (slugName: string, customTitle?: string, customQuestions?: any[]) => {
    try {
      setLoadingSurvey(true);
      let initialData: any = null;

      if (customQuestions && customQuestions.length > 0) {
        initialData = {
          questionnaire: {
            title: customTitle || `Customized ${slugName}`,
            description: `A customized template created from ${slugName}.`,
            category: 'Business',
            tags: ['Customized', 'Template']
          },
          questions: customQuestions
        };
      } else {
        const resp = await fetch(`/api/questionnaires/${slugName}`);
        if (!resp.ok) throw new Error('Failed to retrieve template structure');
        initialData = await resp.json();
      }

      // Create a fresh clone questionnaire
      const createResp = await fetch('/api/questionnaires', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: customTitle || (customQuestions ? (customTitle || 'Customized Template') : `My ${initialData.questionnaire.title}`),
          description: initialData.questionnaire.description,
          category: initialData.questionnaire.category || 'Business',
          tags: initialData.questionnaire.tags ? [...initialData.questionnaire.tags, 'Cloned'] : ['Cloned'],
          public: true
        })
      });

      if (createResp.ok) {
        const createData = await createResp.json();
        
        // Import matching template questions
        await fetch(`/api/questionnaires/${createData.questionnaire.id}/questions?editToken=${createData.editToken}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ questions: initialData.questions })
        });

        cacheDraft(createData.questionnaire.id, createData.questionnaire.title, createData.editToken);
        navigate(`/edit/${createData.questionnaire.id}?editToken=${createData.editToken}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingSurvey(false);
    }
  };

  // Handle saving of active questions on edit board
  const handleQuestionsSaveCallback = async (questionsPayload: any[]) => {
    if (!activeQuestionnaire) return;
    const searchParams = new URLSearchParams(window.location.search);
    const token = searchParams.get('editToken') || '';

    const resp = await fetch(`/api/questionnaires/${activeQuestionnaire.id}/questions?editToken=${token}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questions: questionsPayload })
    });
    if (!resp.ok) {
      throw new Error('Saving questions structure failed');
    }
    const data = await resp.json();
    setActiveQuestions(data.questions);
  };

  // Handle meta updates callback
  const handleMetaUpdateCallback = async (metaUpdates: any) => {
    if (!activeQuestionnaire) return;
    const searchParams = new URLSearchParams(window.location.search);
    const token = searchParams.get('editToken') || '';

    const resp = await fetch(`/api/questionnaires/${activeQuestionnaire.id}?editToken=${token}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(metaUpdates)
    });
    if (!resp.ok) {
      throw new Error('Saving settings meta failed');
    }
    const data = await resp.json();
    setActiveQuestionnaire(data.questionnaire);
    
    // Update local drafts list details as well
    cacheDraft(data.questionnaire.id, data.questionnaire.title, token);
  };

  // Import AI Generator structure directly as new draft
  const handleAIGenerationLoaded = async (title: string, description: string, category: string, tags: string[], questions: any[]) => {
    try {
      setCreatingSurvey(true);
      const resp = await fetch('/api/questionnaires', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, category, tags, public: true })
      });

      if (resp.ok) {
        const data = await resp.json();
        
        // Save AI generated questions to the newly created questionnaire
        await fetch(`/api/questionnaires/${data.questionnaire.id}/questions?editToken=${data.editToken}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ questions })
        });

        cacheDraft(data.questionnaire.id, data.questionnaire.title, data.editToken);
        navigate(`/edit/${data.questionnaire.id}?editToken=${data.editToken}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCreatingSurvey(false);
      setShowAIGenerator(false);
    }
  };

  // Clipboard copies
  const triggerCopy = (text: string, elementId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedElement(elementId);
    setTimeout(() => {
      setCopiedElement(null);
    }, 2500);
  };

  return (
    <div className="min-h-screen bg-gray-50/50 pb-20 font-sans antialiased text-gray-800">
      
      {/* Navigation Header */}
      <Navbar currentPath={currentPath} onNavigate={navigate} />

      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        
        {/* Loading Overlay */}
        {loadingSurvey && (
          <div className="flex flex-col items-center justify-center p-32 text-center">
            <Sparkles className="h-10 w-10 text-violet-600 animate-pulse mb-4" />
            <span className="text-sm font-semibold text-stone-600">Syncing dynamic cloud files ...</span>
          </div>
        )}

        {/* Error overlay */}
        {!loadingSurvey && errorSurvey && (
          <div className="rounded-2xl border border-red-100 bg-red-50/50 p-12 text-center max-w-xl mx-auto my-12 shadow-sm space-y-4">
            <div className="h-12 w-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
              <Trash2 className="h-6 w-6" />
            </div>
            <h3 className="text-base font-bold text-gray-900">Survey Retrieval Error</h3>
            <p className="text-xs text-red-800 leading-relaxed">{errorSurvey}</p>
            <button
              onClick={() => navigate('/')}
              className="rounded-xl bg-gray-900 px-6 py-2.5 text-xs font-bold text-white hover:bg-black cursor-pointer"
            >
              Return to Homepage
            </button>
          </div>
        )}

        {/* 1. HOMEPAGE ROUTE LAYOUT */}
        {!loadingSurvey && !errorSurvey && currentPath === '/' && (
          <div className="space-y-12">
            
            {/* HERO MODULE */}
            <div className="text-center max-w-3xl mx-auto space-y-6 pt-6 sm:pt-12">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-fuchsia-50 px-3.5 py-1.5 text-xs font-bold text-fuchsia-800">
                <Sparkles className="h-3.5 w-3.5 text-fuchsia-500" />
                <span>Zero signup client-side credentials</span>
              </span>

              <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl leading-[1.12]">
                Create, Share &amp; Collect <br className="hidden sm:inline" />
                Responses Instantly <span className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 bg-clip-text text-transparent">Without Signup</span>
              </h1>

              <p className="text-base text-gray-500 leading-relaxed font-sans max-w-2xl mx-auto">
                Build professional questionnaires, surveys, feedback forms, and research forms in seconds. Share link or QR code with anyone and collect structured responses for free.
              </p>

              <div className="flex flex-col gap-3 justify-center pt-2 sm:flex-row">
                <button
                  onClick={() => setShowMetadataForm(true)}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-500 px-7 py-4 text-sm font-bold text-white shadow-xl shadow-violet-100/40 transition-transform hover:scale-[1.01] hover:opacity-95 cursor-pointer"
                  id="cta-empty-create"
                >
                  <Plus className="h-4 w-4" />
                  <span>Create Free Questionnaire</span>
                </button>

                <button
                  onClick={() => setShowAIGenerator(true)}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-7 py-4 text-sm font-bold text-gray-700 hover:bg-stone-50 cursor-pointer"
                  id="cta-ai-builder"
                >
                  <Sparkles className="h-4 w-4 text-violet-600 animate-pulse" />
                  <span>AI Survey &amp; Word Converter</span>
                </button>
              </div>
            </div>

            {/* EXPANDABLE CREATOR FORMS */}
            {showMetadataForm && (
              <div className="max-w-xl mx-auto rounded-2xl border border-stone-200 bg-white p-6 shadow-xl animate-fade-in space-y-4">
                <h3 className="text-sm font-bold text-gray-900 border-b border-stone-100 pb-2">Configure questionnaire metadata</h3>
                <form onSubmit={handleCreateEmptySurvey} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-500">Form Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Website Pricing Evaluation Survey"
                      value={newSurveyTitle}
                      onChange={(e) => setNewSurveyTitle(e.target.value)}
                      className="mt-1 block w-full rounded-lg border border-stone-200 px-3.5 py-2.5 text-xs outline-none focus:border-violet-500"
                      id="meta-title-input"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-500">Brief Intro Description</label>
                    <textarea
                      placeholder="Describe the target goals or requirements to respondents..."
                      value={newSurveyDesc}
                      onChange={(e) => setNewSurveyDesc(e.target.value)}
                      rows={2}
                      className="mt-1 block w-full rounded-lg border border-stone-200 px-3.5 py-2.5 text-xs outline-none focus:border-violet-500"
                      id="meta-desc-input"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-stone-500">Category Tag</label>
                      <select
                        value={newSurveyCategory}
                        onChange={(e) => setNewSurveyCategory(e.target.value)}
                        className="mt-1 block w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none focus:border-violet-500"
                        id="meta-cat-select"
                      >
                        <option>Business</option>
                        <option>Education</option>
                        <option>Healthcare</option>
                        <option>HR</option>
                        <option>Marketing</option>
                        <option>Research</option>
                      </select>
                    </div>

                    <div className="flex items-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowMetadataForm(false)}
                        className="flex-1 rounded-xl border border-stone-200 py-3 text-xs font-bold text-stone-500 hover:bg-stone-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={creatingSurvey}
                        className="flex-1 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 py-3 text-xs font-bold text-white hover:opacity-95 cursor-pointer"
                        id="meta-submit-btn"
                      >
                        Configure Field
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            )}

            {/* EXPANDABLE AI DIALOG CARD */}
            {showAIGenerator && (
              <div className="max-w-2xl mx-auto">
                <div className="text-right mb-2">
                  <button onClick={() => setShowAIGenerator(false)} className="text-xs text-gray-400 hover:text-gray-800 font-semibold">✕ Close AI Dialog</button>
                </div>
                <AIBuilderDialog onGenerated={handleAIGenerationLoaded} />
              </div>
            )}

            {/* BRONZE BENTO STATS LIST FOR HISTORY RECOVERY */}
            {myDrafts.length > 0 && (
              <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-violet-600" />
                    <h2 className="text-sm font-bold text-gray-900">My Questionnaire Workspace Drafts ({myDrafts.length})</h2>
                  </div>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-stone-400">Authenticated locally</span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
                  {myDrafts.map((draft) => (
                    <div 
                      key={draft.id} 
                      className="rounded-xl border border-stone-200 bg-stone-50/50 p-4 hover:border-violet-400 transition-all flex flex-col justify-between hover:bg-white hover:shadow-sm"
                      id={`draft-card-${draft.id}`}
                    >
                      <div>
                        <span className="block text-[8px] font-mono text-stone-400">Created {new Date(draft.createdAt).toLocaleDateString()}</span>
                        <h4 className="text-xs font-bold text-gray-800 line-clamp-1 mt-0.5">{draft.title}</h4>
                      </div>

                      <div className="flex items-center justify-between border-t border-stone-150 pt-3 mt-3">
                        <button
                          onClick={() => removeDraftFromCache(draft.id)}
                          className="text-stone-400 hover:text-red-500 rounded p-1 cursor-pointer"
                          title="Remove from history"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>

                        <button
                          onClick={() => navigate(`/edit/${draft.id}?editToken=${draft.editToken}`)}
                          className="text-[10px] font-bold text-violet-600 hover:text-violet-800 flex items-center gap-1 cursor-pointer"
                        >
                          <span>Manage Workspace</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PUBLIC SHEETS ROADMAP DISCOVERY INDEX */}
            <div className="space-y-6">
              <div className="flex flex-col gap-3 justify-between sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-lg font-black text-gray-900 tracking-tight font-sans">Discover Active Public Surveys</h2>
                  <p className="text-xs text-gray-500">Explore catalog patterns, categories, or search active questionnaires to duplicate.</p>
                </div>

                {/* Filter and search */}
                <div className="flex items-center gap-2 rounded-lg border border-gray-250 bg-white px-3 py-1.5 w-full sm:max-w-xs">
                  <Search className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                  <input
                    type="text"
                    placeholder="Search public index..."
                    value={discoverySearch}
                    onChange={(e) => setDiscoverySearch(e.target.value)}
                    className="block w-full text-xs text-gray-800 outline-none placeholder-gray-400"
                    id="search-public-field"
                  />
                </div>
              </div>

              {/* Categorization controls */}
              <div className="flex flex-wrap gap-1 border-b border-gray-100 pb-2">
                {['All', 'Business', 'HR', 'Marketing', 'Education', 'Healthcare', 'Research', 'Tech'].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setDiscoveryCat(cat)}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-semibold ${
                      discoveryCat === cat 
                        ? 'bg-gray-900 text-white' 
                        : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
                    }`}
                    id={`filter-cat-${cat}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Grid cards */}
              {discoveryList.length === 0 ? (
                <div className="rounded-2xl border-2 border-dashed border-stone-200 bg-white p-12 text-center text-xs text-stone-400 italic">
                  No public questionnaires matched those filters. Create some above!
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
                  {discoveryList.map((survey) => (
                    <div 
                      key={survey.id} 
                      className="group rounded-2xl border border-stone-200 bg-white p-5 hover:border-violet-500 hover:shadow-md transition-all flex flex-col justify-between"
                      id={`discovery-card-${survey.id}`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="rounded bg-fuchsia-100/60 px-2.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-fuchsia-800">
                            {survey.category}
                          </span>
                          <span className="font-mono text-[8px] text-stone-400">{new Date(survey.createdAt).toLocaleDateString()}</span>
                        </div>

                        <div>
                          <h4 className="text-xs font-bold text-gray-900 group-hover:text-violet-600 leading-snug line-clamp-1">{survey.title}</h4>
                          <p className="text-[11px] text-stone-550 line-clamp-2 mt-1 font-sans leading-relaxed">{survey.description || 'No description provided.'}</p>
                        </div>
                      </div>

                      <div className="border-t border-stone-50 pt-3.5 mt-3.5 flex items-center justify-between">
                        <div className="flex flex-wrap gap-0.5">
                          {survey.tags.slice(0, 2).map((t: string) => (
                            <span key={t} className="font-mono text-[9px] text-stone-400">#{t}</span>
                          ))}
                        </div>

                        <button
                          onClick={() => navigate(`/q/${survey.id}`)}
                          className="text-[10px] font-bold text-violet-600 hover:text-violet-800 flex items-center gap-0.5 cursor-pointer"
                        >
                          <span>Participate Form</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

        {/* 2. SEO TEMPLATES ROUTE LAYOUT */}
        {!loadingSurvey && !errorSurvey && currentPath === '/questionnaire-templates' && (
          <SitemapTemplates 
            onUseTemplate={handleUseTemplateCopy} 
            onAIGeneratorSuccess={handleAIGenerationLoaded}
          />
        )}

        {/* 3. SUBMISSION VISCOSITY FOR RESPONDENTS PAGE */}
        {!loadingSurvey && !errorSurvey && activeQuestionnaire && currentPath.startsWith('/q/') && (
          <div className="space-y-6">
            <SubmissionForm
              questionnaire={activeQuestionnaire}
              questions={activeQuestions}
              onSubmitSuccess={() => {}}
              onRequestEditClicked={() => setEditRequestOpen(true)}
            />

            {editRequestOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm animate-fade-in">
                <div className="relative w-full max-w-md">
                  <RequestEditDialog
                    questionnaireId={activeQuestionnaire.id}
                    onClosed={() => setEditRequestOpen(false)}
                  />
                  <button
                    onClick={() => setEditRequestOpen(false)}
                    className="absolute top-4 right-4 text-xs font-semibold text-gray-400 hover:text-gray-800"
                  >
                    ✕
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 4. ACTIVE WORKSPACE LAYOUT (CREATOR EDITING PORTALS) */}
        {!loadingSurvey && !errorSurvey && activeQuestionnaire && currentPath.startsWith('/edit/') && (
          <div className="space-y-8 animate-fade-in">
            
            {/* Share link and QR panel */}
            <div className="card-vibrant p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-stone-100 pb-4">
                <div>
                  <h1 className="text-base font-bold text-gray-900 leading-relaxed font-sans flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-violet-600 animate-pulse" />
                    <span>Editing: {activeQuestionnaire.title}</span>
                  </h1>
                  <p className="text-xs text-stone-400">Share these dynamic credentials or extract response charts.</p>
                </div>

                <div className="flex items-center gap-2 border-b border-stone-100 sm:border-0 pb-2 sm:pb-0">
                  <button
                    onClick={() => setActiveTab('build')}
                    className={`rounded-lg px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'build'
                        ? 'bg-gradient-to-r from-violet-600 to-pink-500 text-white shadow-sm'
                        : 'text-stone-500 hover:text-stone-850 hover:bg-stone-55'
                    }`}
                    id="btn-workspace-build"
                  >
                    Build Form
                  </button>
                  <button
                    onClick={() => setActiveTab('analytics')}
                    className={`rounded-lg px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'analytics'
                        ? 'bg-gradient-to-r from-violet-600 to-pink-500 text-white shadow-lg shadow-violet-100/40'
                        : 'text-stone-500 hover:text-stone-850 hover:bg-stone-55'
                    }`}
                    id="btn-workspace-analytics"
                  >
                    Metrics &amp; Charts
                  </button>
                </div>
              </div>

              {/* Share details panel (Link, QR) */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="space-y-3.5">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-stone-400">Recipient Submissions Link</span>
                  <div className="flex items-center gap-2 rounded-xl border border-stone-250 bg-stone-50/50 p-2 pl-3">
                    <Link2 className="h-4 w-4 text-stone-400 shrink-0" />
                    <span className="font-mono text-xs text-stone-600 truncate flex-1 leading-none select-all font-semibold">
                      {getPublicShareOrigin()}/q/{activeQuestionnaire.id}
                    </span>
                    <button
                      onClick={() => triggerCopy(`${getPublicShareOrigin()}/q/${activeQuestionnaire.id}`, 'share_link')}
                      className="rounded-lg bg-gradient-to-r from-violet-600 to-pink-500 px-3.5 py-2 text-xs font-bold text-white transition-opacity hover:opacity-95 cursor-pointer"
                    >
                      {copiedElement === 'share_link' ? 'Copied Link!' : 'Copy Link'}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1 font-sans text-xs">
                    <span className="text-stone-400 font-bold">Quick Distribute: </span>
                    <a 
                      href={`https://wa.me/?text=${encodeURIComponent('Please fill this questionnaire form: ' + getPublicShareOrigin() + '/q/' + activeQuestionnaire.id)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-violet-600 hover:text-violet-800 hover:underline inline-flex items-center gap-0.5 font-semibold"
                    >
                      WhatsApp
                    </a>
                    <span className="text-stone-355">|</span>
                    <a 
                      href={`mailto:?subject=${encodeURIComponent('Required questionnaire: ' + activeQuestionnaire.title)}&body=${encodeURIComponent('Greetings,\n\nPlease log input for this survey: ' + getPublicShareOrigin() + '/q/' + activeQuestionnaire.id)}`}
                      className="text-fuchsia-600 hover:text-fuchsia-800 hover:underline inline-flex items-center gap-0.5 font-semibold"
                    >
                      Email
                    </a>
                    <span className="text-stone-355">|</span>
                    <a
                      href={`${getPublicShareOrigin()}/q/${activeQuestionnaire.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-pink-600 hover:text-pink-800 hover:underline inline-flex items-center gap-0.5 font-bold animate-pulse text-[11px] bg-pink-50/50 border border-pink-100 rounded-md px-1"
                    >
                      Test Drive <ExternalLink className="h-3 w-3 inline" />
                    </a>
                  </div>
                </div>

                {/* QR Code integration */}
                <div className="flex items-center gap-4 bg-stone-50/40 rounded-xl p-3 border border-stone-100">
                  <div className="bg-white p-2.5 rounded-lg shrink-0 border border-stone-150">
                    <img 
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(getPublicShareOrigin() + '/q/' + activeQuestionnaire.id)}`}
                      alt="Form QR Code" 
                      className="h-[65px] w-[65px]"
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-stone-400">QR Code Distribution</span>
                    <p className="text-[11px] text-stone-550 leading-relaxed font-sans mt-0.5">Scan to open on any mobile touch screen immediately.</p>
                    <a
                      href={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(getPublicShareOrigin() + '/q/' + activeQuestionnaire.id)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] text-violet-600 hover:text-violet-850 hover:underline inline-flex items-center gap-1 font-bold mt-1.5 cursor-pointer"
                    >
                      <QrCode className="h-3.5 w-3.5 text-violet-600" />
                      <span>Download Clean Vector QR</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Embed workspace component based on active tab */}
            {activeTab === 'build' ? (
              <QuestionEditor 
                questionnaire={activeQuestionnaire}
                initialQuestions={activeQuestions}
                onSaveQuestions={handleQuestionsSaveCallback}
                onSaveMeta={handleMetaUpdateCallback}
              />
            ) : (
              <AnalyticsDashboard 
                questionnaire={activeQuestionnaire}
                editToken={new URLSearchParams(window.location.search).get('editToken') || ''}
              />
            )}

          </div>
        )}

        {/* 5. SEO SITEMAP LANDING PAGES DECORATOR LAYOUTS */}
        {!loadingSurvey && !errorSurvey && activeQuestionnaire && !currentPath.startsWith('/q/') && !currentPath.startsWith('/edit/') && (
          <div className="space-y-8 animate-fade-in max-w-4xl mx-auto">
            
            {/* Top Template Alert Banner */}
            <div className="card-vibrant p-6 sm:p-8 shadow-sm space-y-4">
              <span className="inline-flex items-center gap-1 rounded bg-fuchsia-100/60 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-fuchsia-800">
                ⭐ Interactive Live Landing Page
              </span>
              <h1 className="text-xl font-black text-gray-950 sm:text-2xl leading-none">
                Template Design: {activeQuestionnaire.title}
              </h1>
              <p className="text-xs text-stone-500 leading-relaxed font-sans">
                You are currently previewing an indexable template file. Search engines scan this rich layout, FAQ listings, and application micro-schemas. You can immediately fill and submit the live preview below, or click **"Use Template &amp; Customize"** to claim this layout completely free!
              </p>

              <button
                onClick={() => handleUseTemplateCopy(activeQuestionnaire.slug)}
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 px-6 py-3.5 text-xs font-bold text-white shadow-violet-100/40 shadow-xl hover:opacity-95 hover:scale-[1.01] cursor-pointer"
                id="landing-duplicate-btn"
              >
                <Plus className="h-4 w-4" />
                <span>Use Template &amp; Customize This Survey</span>
              </button>
            </div>

            {/* Dynamic Interactive Submission form so it's fully functional of itself */}
            <div className="border-t border-stone-100 pt-4">
              <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-violet-600 mb-4 text-center">&bull; Interactive Live Survey Preview &bull;</h2>
              <SubmissionForm
                questionnaire={activeQuestionnaire}
                questions={activeQuestions}
                onSubmitSuccess={() => {}}
                onRequestEditClicked={() => setEditRequestOpen(true)}
              />
            </div>

          </div>
        )}

      </main>
    </div>
  );
}
