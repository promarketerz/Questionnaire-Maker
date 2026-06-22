/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  FolderKanban, Search, Copy, Heart, Sparkles, Star, ChevronDown, 
  ChevronUp, Trash2, Plus, Edit2, CheckCircle2, FileText, ArrowRight, Save
} from 'lucide-react';
import AIBuilderDialog from './AIBuilderDialog.tsx';

interface TemplateQuestion {
  questionType: string;
  questionText: string;
  required: boolean;
  options: string[];
}

interface TemplateCard {
  title: string;
  slug: string;
  description: string;
  category: string;
  words: number;
  rating: number;
  initialQuestions: TemplateQuestion[];
}

interface SitemapTemplatesProps {
  onUseTemplate: (slug: string, customTitle?: string, customQuestions?: any[]) => void;
  onAIGeneratorSuccess?: (title: string, description: string, category: string, tags: string[], questions: any[]) => void;
}

const DESIGNED_TEMPLATES_CATALOG: TemplateCard[] = [
  { 
    title: 'Customer Feedback Questionnaire', 
    slug: 'customer-feedback-questionnaire', 
    description: 'Track customer satisfaction, gather SaaS feedback, measure NPS, and discover bottlenecks to optimize your digital conversion funnel.', 
    category: 'Business', 
    words: 1515, 
    rating: 4.8, 
    initialQuestions: [
      { questionType: 'rating_scale', questionText: 'How satisfied are you with the general speed and utility of our tool?', required: true, options: ['Extremely Poor', 'Average', 'Outstanding'] },
      { questionType: 'multiple_choice', questionText: 'How frequently do you use our digital platform?', required: true, options: ['Daily', 'Weekly', 'Monthly', 'Rarely'] },
      { questionType: 'checkboxes', questionText: 'Which features do you interact with most frequently?', required: false, options: ['Dashboard Reports', 'AI Document Import', 'Link Distribution Panel', 'Export Engines'] },
      { questionType: 'long_answer', questionText: 'What is the single biggest bottleneck in your daily workflow?', required: false, options: [] }
    ]
  },
  { 
    title: 'Employee Satisfaction & Culture Survey', 
    slug: 'employee-survey-template', 
    description: 'Conduct anonymous investigations concerning company culture alignment, workload levels, and team support structures.', 
    category: 'HR', 
    words: 1530, 
    rating: 4.7, 
    initialQuestions: [
      { questionType: 'linear_scale', questionText: 'On a scale of 1 to 10, how likely are you to recommend our company as a great employer?', required: true, options: ['1', '10'] },
      { questionType: 'dropdown', questionText: 'Select your core operating team:', required: true, options: ['Engineering', 'Marketing', 'Product', 'Support & Operations'] },
      { questionType: 'long_answer', questionText: 'What are the main collaborative or operational inefficiencies you recognize inside your current unit?', required: false, options: [] },
      { questionType: 'yes_no', questionText: 'Do you feel you receive adequate recognition for your contributions?', required: true, options: ['Yes', 'No'] }
    ]
  },
  { 
    title: 'Market Research & Validation Survey', 
    slug: 'market-research-questionnaire', 
    description: 'Establish demographic preferences, competitor loyalty, and pricing thresholds before launch.', 
    category: 'Marketing', 
    words: 1580, 
    rating: 4.9, 
    initialQuestions: [
      { questionType: 'multiple_choice', questionText: 'What is your monthly budgeting cap for business software?', required: true, options: ['$0 - $20', '$20 - $100', '$100 - $500', '$500+'] },
      { questionType: 'yes_no', questionText: 'Have you integrated AI assistants or automated LLMs inside your daily workflows?', required: true, options: ['Yes', 'No'] },
      { questionType: 'long_answer', questionText: 'What specific feature is missing in current market-leading applications?', required: false, options: [] }
    ]
  },
  { 
    title: 'Educational Course Review Feedback', 
    slug: 'education-questionnaire', 
    description: 'Gather qualitative comments and rating rankings from students concerning coursework clarity and lecturer effectiveness.', 
    category: 'Education', 
    words: 1510, 
    rating: 4.6, 
    initialQuestions: [
      { questionType: 'rating_scale', questionText: 'Rate the clarity and depth of course lectures:', required: true, options: ['1 (Unsatisfactory)', '2', '3', '4', '5 (Excellent)'] },
      { questionType: 'yes_no', questionText: 'Did course assignments align well with weekly expectations?', required: true, options: ['Yes', 'No'] },
      { questionType: 'long_answer', questionText: 'Provide recommendations to improve course materials or syllabus sequence:', required: false, options: [] }
    ]
  },
  { 
    title: 'Event Post-Conference Ratings', 
    slug: 'event-feedback-form', 
    description: 'Register facility, speaker, and catering reviews right inside conferences dynamically.', 
    category: 'Marketing', 
    words: 1540, 
    rating: 4.8, 
    initialQuestions: [
      { questionType: 'rating_scale', questionText: 'Rate the value and quality of the keynote sessions:', required: true, options: ['Poor', 'Fair', 'Average', 'Good', 'Superb'] },
      { questionType: 'checkboxes', questionText: 'Which sessions did you actively participate in?', required: false, options: ['Opening Keynote', 'Development Panels', 'Interactive Workshops', 'Networking Lounge'] },
      { questionType: 'long_answer', questionText: 'What can we improve for next year’s event in terms of scheduling and facilities?', required: false, options: [] }
    ]
  },
  { 
    title: 'Clinical Patient Experience Assessment', 
    slug: 'healthcare-survey-template', 
    description: 'Secure compliance feedback covering check-in speeds, clinical facility comfort, and doctor communications alignment.', 
    category: 'Healthcare', 
    words: 1610, 
    rating: 4.7, 
    initialQuestions: [
      { questionType: 'rating_scale', questionText: 'Rate the speed of the appointment scheduling process:', required: true, options: ['1 (Slow)', '2', '3', '4', '5 (Fast)'] },
      { questionType: 'yes_no', questionText: 'Did our medical practitioners clearly explain your treatment plans?', required: true, options: ['Yes', 'No'] },
      { questionType: 'long_answer', questionText: 'Provide suggestions to make clinical visits more comfortable and productive:', required: false, options: [] }
    ]
  },
  { 
    title: 'Business Department Alignment Planner', 
    slug: 'business-survey-template', 
    description: 'Verify operational bottlenecks and establish cross-department planning strategic alignment.', 
    category: 'Business', 
    words: 1520, 
    rating: 4.5, 
    initialQuestions: [
      { questionType: 'linear_scale', questionText: 'On a 1-10 scale, rate the strategic alignment across departments:', required: true, options: ['1', '10'] },
      { questionType: 'multiple_choice', questionText: 'Select your primary operating channel:', required: true, options: ['B2B Solutions', 'Direct-to-Consumer (D2C)', 'Enterprise Retails', 'SaaS Consulting'] },
      { questionType: 'long_answer', questionText: 'What is the main bottleneck preventing rapid rollout?', required: false, options: [] }
    ]
  },
  { 
    title: 'Academic Research Questionnaire', 
    slug: 'research-questionnaire', 
    description: 'High-integrity research collection with validated qualitative prompts and scalable research metrics.', 
    category: 'Research', 
    words: 1550, 
    rating: 4.8, 
    initialQuestions: [
      { questionType: 'multiple_choice', questionText: 'Select your experience tier:', required: true, options: ['Undergraduate', 'Postgraduate', 'PhD Candidate', 'Postdoctoral Fellow'] },
      { questionType: 'rating_scale', questionText: 'Express alignment with the following hypothesis:', required: true, options: ['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'] },
      { questionType: 'long_answer', questionText: 'Describe experimental anomalies or edge cases noted in the findings:', required: false, options: [] }
    ]
  }
];

export default function SitemapTemplates({ onUseTemplate, onAIGeneratorSuccess }: SitemapTemplatesProps) {
  const [activeSubTab, setActiveSubTab] = useState<'designed' | 'ai_builder'>('designed');
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('All');

  // Interactive editing states
  const [editingCardSlug, setEditingCardSlug] = useState<string | null>(null);
  const [editedTitle, setEditedTitle] = useState('');
  const [editedQuestions, setEditedQuestions] = useState<TemplateQuestion[]>([]);

  const categories = ['All', 'Business', 'HR', 'Marketing', 'Education', 'Healthcare', 'Research'];

  const filtered = DESIGNED_TEMPLATES_CATALOG.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase()) || 
                          item.description.toLowerCase().includes(search.toLowerCase());
    const matchesCat = selectedCat === 'All' || item.category === selectedCat;
    return matchesSearch && matchesCat;
  });

  // Start in-place editing of template design
  const startEditing = (item: TemplateCard) => {
    setEditingCardSlug(item.slug);
    setEditedTitle(`Customized ${item.title}`);
    setEditedQuestions(JSON.parse(JSON.stringify(item.initialQuestions)));
  };

  const handleEditQuestionText = (index: number, val: string) => {
    const nextQ = [...editedQuestions];
    nextQ[index].questionText = val;
    setEditedQuestions(nextQ);
  };

  const handleEditQuestionType = (index: number, val: string) => {
    const nextQ = [...editedQuestions];
    nextQ[index].questionType = val;
    // Set standard appropriate fallback options index
    if (['multiple_choice', 'checkboxes', 'dropdown'].includes(val) && nextQ[index].options.length === 0) {
      nextQ[index].options = ['Option A', 'Option B', 'Option C'];
    }
    setEditedQuestions(nextQ);
  };

  const handleToggleRequired = (index: number) => {
    const nextQ = [...editedQuestions];
    nextQ[index].required = !nextQ[index].required;
    setEditedQuestions(nextQ);
  };

  const handleDeleteQuestion = (index: number) => {
    setEditedQuestions(editedQuestions.filter((_, i) => i !== index));
  };

  const handleAddQuestion = () => {
    const newQ: TemplateQuestion = {
      questionType: 'multiple_choice',
      questionText: 'New Question Wording',
      required: false,
      options: ['Option 1', 'Option 2']
    };
    setEditedQuestions([...editedQuestions, newQ]);
  };

  const handleOptionEdit = (qIndex: number, optIndex: number, val: string) => {
    const nextQ = [...editedQuestions];
    nextQ[qIndex].options[optIndex] = val;
    setEditedQuestions(nextQ);
  };

  const handleAddOption = (qIndex: number) => {
    const nextQ = [...editedQuestions];
    nextQ[qIndex].options.push(`New Option ${nextQ[qIndex].options.length + 1}`);
    setEditedQuestions(nextQ);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      
      {/* Intro header with Hub design details */}
      <div className="card-vibrant p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100/80 text-violet-600 shadow-sm">
          <FolderKanban className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-gray-950 tracking-tight font-display sm:text-3xl">Questionnaire Template Hub</h1>
          <p className="text-xs text-stone-550 leading-relaxed font-sans mt-2">
            Pick from our preloaded, scientifically aligned expert layout designs to personalize them right here, or deploy Gemini AI to synthesize a personalized questionnaire on the fly.
          </p>
        </div>

        {/* Dynamic sub tab switcher */}
        <div className="flex bg-stone-100 p-1 rounded-xl w-fit mt-4">
          <button
            onClick={() => setActiveSubTab('designed')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'designed'
                ? 'bg-white text-violet-700 shadow-sm font-extrabold'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <FolderKanban className="h-4 w-4" />
            Designed Templates Catalog
          </button>
          <button
            onClick={() => setActiveSubTab('ai_builder')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'ai_builder'
                ? 'bg-white text-violet-700 shadow-sm font-extrabold'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <Sparkles className="h-4 w-4 text-violet-600 animate-pulse" />
            AI Generator & Word Importer
          </button>
        </div>
      </div>

      {activeSubTab === 'designed' ? (
        <div className="space-y-6">
          {/* Filters controls */}
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 shadow-sm">
              <Search className="h-4 w-4 text-gray-450 shrink-0" />
              <input
                type="text"
                placeholder="Search templates by categories or title keywords..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="block flex-1 text-xs text-gray-800 outline-none placeholder-gray-400 bg-transparent"
                id="search-templates-input"
              />
            </div>
            
            <div className="flex flex-wrap gap-1 items-center">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCat(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                    selectedCat === cat
                      ? 'bg-gradient-to-r from-violet-600 to-pink-500 text-white shadow-sm'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200/60'
                  }`}
                  id={`cat-btn-${cat}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Catalog grid */}
          <div className="grid grid-cols-1 gap-6">
            {filtered.map((item) => {
              const isEditing = editingCardSlug === item.slug;
              
              return (
                <div 
                  key={item.slug} 
                  className={`rounded-2xl border bg-white p-5 sm:p-6 transition-all flex flex-col justify-between ${
                    isEditing 
                      ? 'border-violet-500 ring-1 ring-violet-500 shadow-lg' 
                      : 'border-stone-200 hover:border-stone-300 hover:shadow-sm'
                  }`}
                  id={`tmpl-card-${item.slug}`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="rounded bg-violet-100/60 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-violet-800">
                        {item.category}
                      </span>

                      <div className="flex items-center gap-1 text-[11px] text-amber-500 font-bold bg-amber-50 px-2 py-0.5 rounded">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        <span>{item.rating} Star Review</span>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-base font-black text-stone-900">
                        {item.title}
                      </h3>
                      <p className="text-xs text-stone-500 leading-relaxed font-sans mt-1">
                        {item.description}
                      </p>
                    </div>

                    {/* Pre-designed interactive editor inside the target selected card */}
                    {isEditing ? (
                      <div className="rounded-xl border border-stone-150 bg-stone-50/50 p-4 sm:p-5 mt-4 space-y-4">
                        <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                          <span className="text-xs font-bold text-violet-700">✏️ Interactive Live Template Editor</span>
                          <span className="text-[10px] font-mono text-stone-400">Updates sync to cloning process</span>
                        </div>

                        {/* Title modify */}
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Custom Survey Title</label>
                          <input
                            type="text"
                            value={editedTitle}
                            onChange={(e) => setEditedTitle(e.target.value)}
                            className="block w-full text-xs font-semibold rounded-lg border border-stone-250 bg-white p-2 text-stone-800"
                            placeholder="Enter custom title"
                          />
                        </div>

                        {/* Questions layout */}
                        <div className="space-y-3 pt-2">
                          <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Questions Flow Planner</label>
                          
                          {editedQuestions.map((q, qIdx) => (
                            <div key={qIdx} className="p-3 bg-white rounded-lg border border-stone-200 space-y-2.5 relative">
                              <div className="flex gap-2 items-center justify-between">
                                <span className="font-mono text-xs text-stone-400 font-bold">Field #{qIdx + 1}</span>
                                
                                <div className="flex gap-2 items-center">
                                  {/* Type select */}
                                  <select
                                    value={q.questionType}
                                    onChange={(e) => handleEditQuestionType(qIdx, e.target.value)}
                                    className="text-[10px] rounded border border-stone-200 bg-white px-1.5 py-0.5 font-bold text-stone-700 outline-none"
                                  >
                                    <option value="short_answer">Short Answer</option>
                                    <option value="long_answer">Long Text</option>
                                    <option value="multiple_choice">Multiple Choice</option>
                                    <option value="checkboxes">Checkboxes</option>
                                    <option value="yes_no">Yes / No</option>
                                    <option value="dropdown">Dropdown</option>
                                    <option value="linear_scale">1 to 10 Scale</option>
                                    <option value="rating_scale">Rating scale</option>
                                    <option value="email">Email address</option>
                                  </select>

                                  {/* Required slide toggle */}
                                  <button
                                    onClick={() => handleToggleRequired(qIdx)}
                                    className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                                      q.required ? 'bg-red-50 text-red-600' : 'bg-stone-100 text-stone-500'
                                    }`}
                                  >
                                    {q.required ? 'Mandatory' : 'Optional'}
                                  </button>

                                  {/* Delete question */}
                                  <button
                                    onClick={() => handleDeleteQuestion(qIdx)}
                                    className="text-stone-350 hover:text-red-600 p-1"
                                    title="Delete field"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>

                              <input
                                type="text"
                                value={q.questionText}
                                onChange={(e) => handleEditQuestionText(qIdx, e.target.value)}
                                className="block w-full text-xs font-semibold rounded border border-stone-200 p-1.5 focus:border-violet-400 outline-none"
                                placeholder="..."
                              />

                              {/* Options editing for choice parameters */}
                              {['multiple_choice', 'checkboxes', 'dropdown', 'rating_scale'].includes(q.questionType) && (
                                <div className="space-y-1.5 pl-4 pt-1 border-l-2 border-stone-150">
                                  <span className="text-[9px] font-bold text-stone-400 uppercase tracking-widest block">Choices:</span>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                    {q.options.map((opt, optIdx) => (
                                      <div key={optIdx} className="flex gap-1 items-center">
                                        <input
                                          type="text"
                                          value={opt}
                                          onChange={(e) => handleOptionEdit(qIdx, optIdx, e.target.value)}
                                          className="flex-1 text-[11px] rounded border border-stone-200 p-1 font-semibold"
                                        />
                                      </div>
                                    ))}
                                    <button
                                      onClick={() => handleAddOption(qIdx)}
                                      className="text-left text-[11px] font-bold text-violet-600 hover:text-violet-800 p-1"
                                    >
                                      + Add Choice Option
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}

                          <button
                            onClick={handleAddQuestion}
                            className="w-full text-center hover:bg-violet-50 text-violet-700 bg-white/60 border border-violet-100 border-dashed rounded-xl py-3 text-xs font-bold"
                          >
                            + Add a Custom Question to Template
                          </button>
                        </div>

                        {/* Save Trigger panel */}
                        <div className="flex gap-2 pt-3 justify-end border-t border-stone-200">
                          <button
                            onClick={() => setEditingCardSlug(null)}
                            className="bg-white text-stone-500 border border-stone-200 rounded-lg px-4 py-2 text-xs font-bold hover:bg-stone-50"
                          >
                            Cancel Edit
                          </button>
                          
                          <button
                            onClick={() => onUseTemplate(item.slug, editedTitle, editedQuestions)}
                            className="bg-gradient-to-r from-violet-600 to-pink-500 text-white shadow-sm rounded-lg px-5 py-2 text-xs font-bold hover:opacity-95 flex items-center gap-1.5"
                          >
                            <Save className="h-3.5 w-3.5" />
                            <span>Build &amp; Launch Sandbox Workspace</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* Expanded questions preview panel when not active editor */
                      <div className="rounded-xl border border-stone-100 bg-stone-50/20 p-4 mt-3">
                        <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-2">&bull; Designed Fields Flow Preview</span>
                        <div className="space-y-1.5">
                          {item.initialQuestions.map((q, idx) => (
                            <div key={idx} className="flex items-center gap-2 text-xs text-stone-600">
                              <span className="font-mono text-[10px] text-stone-400 bg-stone-100/60 rounded px-1">{idx+1}</span>
                              <span className="font-bold shrink-0 text-[10px] rounded bg-fuchsia-50 text-fuchsia-700 uppercase tracking-widest px-1">
                                {q.questionType.replace('_', ' ')}
                              </span>
                              <span className="truncate">{q.questionText}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions Bar */}
                  {!isEditing && (
                    <div className="border-t border-stone-100 pt-4 mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-1 text-[11px] text-stone-450 font-mono">
                        <span>{item.words} Rich Words Schema</span>
                        <span>&bull;</span>
                        <span>{item.initialQuestions.length} Smart Fields</span>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Adjust / Edit template questions inside Sitemap directly */}
                        <button
                          onClick={() => startEditing(item)}
                          className="flex items-center gap-1 text-[11px] font-bold text-violet-600 hover:text-violet-850 px-3 py-1.5 rounded-lg border border-violet-150 hover:bg-violet-50 bg-white"
                        >
                          <Edit2 className="h-3 w-3" />
                          <span>Edit Questions Wishlist</span>
                        </button>

                        <button
                          onClick={() => onUseTemplate(item.slug)}
                          className="flex items-center gap-1 py-1.5 px-3.5 bg-gradient-to-r from-violet-600 to-pink-500 rounded-lg text-white font-bold text-[11px] shadow-sm hover:opacity-95 cursor-pointer"
                        >
                          <Copy className="h-3 w-3" />
                          <span>Instant Duplicate</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {filtered.length === 0 && (
              <div className="rounded-2xl border-2 border-dashed border-gray-150 bg-white p-12 text-center text-gray-400 italic text-xs">
                No templates matched your search keywords. Try searching for Business, HR, etc.
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Unified AI builder suite embedded directly in the Hub */
        <div className="space-y-6">
          <div className="p-4 bg-violet-50/50 border border-violet-100 rounded-xl space-y-1">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-violet-700 flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 animate-spin text-fuchsia-500" />
              Dynamic AI-Powered Custom Generator
            </h3>
            <p className="text-xs text-stone-600">
              Enter any survey description, goal, list, or research focus. Gemini will compute a perfectly formatted list of questions with custom options!
            </p>
          </div>

          <AIBuilderDialog 
            onGenerated={(title, desc, cat, tags, questions) => {
              if (onAIGeneratorSuccess) {
                onAIGeneratorSuccess(title, desc, cat, tags, questions);
              } else {
                // Safe absolute fallback if not bound
                onUseTemplate('free-questionnaire-maker', title, questions);
              }
            }} 
          />
        </div>
      )}

    </div>
  );
}
