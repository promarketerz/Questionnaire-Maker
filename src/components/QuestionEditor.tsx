/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Question, QuestionType, Questionnaire } from '../types.js';
import { 
  Plus, Trash2, Copy, ArrowUp, ArrowDown, Check, Settings, 
  HelpCircle, Eye, EyeOff, Save, Loader2, ListPlus, ToggleLeft 
} from 'lucide-react';

interface QuestionEditorProps {
  questionnaire: Questionnaire;
  initialQuestions: Question[];
  onSaveQuestions: (questions: Omit<Question, 'id' | 'questionnaireId'>[]) => Promise<void>;
  onSaveMeta: (meta: Partial<Questionnaire>) => Promise<void>;
}

export default function QuestionEditor({ 
  questionnaire, 
  initialQuestions, 
  onSaveQuestions, 
  onSaveMeta 
}: QuestionEditorProps) {
  
  // Local state for questionnaire meta
  const [meta, setMeta] = useState({
    title: questionnaire.title,
    description: questionnaire.description,
    category: questionnaire.category,
    tagsText: questionnaire.tags.join(', '),
    public: questionnaire.public,
    coverImage: questionnaire.coverImage || ''
  });

  // Local state for editable questions
  const [questions, setQuestions] = useState<Omit<Question, 'id' | 'questionnaireId'>[]>(
    initialQuestions.map(({ id, questionnaireId, ...rest }) => rest)
  );

  const [savingQuestions, setSavingQuestions] = useState(false);
  const [savingMeta, setSavingMeta] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Question Types available
  const QUESTION_TYPES: { value: QuestionType; label: string; placeholder: string }[] = [
    { value: 'short_answer', label: 'Short Answer', placeholder: 'e.g. What is your full name?' },
    { value: 'long_answer', label: 'Long Answer', placeholder: 'e.g. Describe your experience in detail...' },
    { value: 'multiple_choice', label: 'Multiple Choice (Single)', placeholder: 'e.g. Which pricing plan fits you?' },
    { value: 'checkboxes', label: 'Checkboxes (Multi-select)', placeholder: 'e.g. Select your operating devices:' },
    { value: 'true_false', label: 'True / False', placeholder: 'e.g. Remote setup is more efficient.' },
    { value: 'yes_no', label: 'Yes / No', placeholder: 'e.g. Will you join the webinar?' },
    { value: 'dropdown', label: 'Dropdown List', placeholder: 'e.g. Choose your state/province:' },
    { value: 'rating_scale', label: 'Rating Scale (1 to 5 Stars)', placeholder: 'e.g. Rate your meal quality:' },
    { value: 'linear_scale', label: 'Linear Scale (1 to 10)', placeholder: 'e.g. Likelihood to recommend:' },
    { value: 'date_picker', label: 'Date Picker', placeholder: 'e.g. Select date of visit:' },
    { value: 'email', label: 'Email Address Field', placeholder: 'e.g. Enter your corporate email:' },
    { value: 'phone', label: 'Phone Number Field', placeholder: 'e.g. Enter contact number:' }
  ];

  // Handle Meta Change Saving
  const handleSaveMetaClick = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingMeta(true);
    try {
      const parsedTags = meta.tagsText
        .split(',')
        .map(t => t.trim())
        .filter(t => t.length > 0);

      await onSaveMeta({
        title: meta.title,
        description: meta.description,
        category: meta.category,
        tags: parsedTags,
        public: meta.public,
        coverImage: meta.coverImage || null
      });

      triggerSuccessIndicator();
    } catch (err) {
      console.error(err);
    } finally {
      setSavingMeta(false);
    }
  };

  // Trigger brief alert success banner
  const triggerSuccessIndicator = () => {
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
    }, 3000);
  };

  // Add a fresh query
  const addQuestion = () => {
    const newQ: Omit<Question, 'id' | 'questionnaireId'> = {
      questionType: 'short_answer',
      questionText: '',
      required: false,
      sortOrder: questions.length + 1,
      options: []
    };
    setQuestions([...questions, newQ]);
  };

  // Handle saving full structured list of questions
  const handleSaveQuestionsClick = async () => {
    setSavingQuestions(true);
    try {
      // Clean up empty options or validate structures
      const validated = questions.map((q, idx) => {
        let cleanedOptions = [...q.options];
        if (q.questionType === 'true_false') {
          cleanedOptions = ['True', 'False'];
        } else if (q.questionType === 'yes_no') {
          cleanedOptions = ['Yes', 'No'];
        } else if (q.questionType === 'rating_scale' && cleanedOptions.length === 0) {
          cleanedOptions = ['Extremely Dissatisfied', 'Neutral', 'Extremely Satisfied'];
        } else if (q.questionType === 'linear_scale' && cleanedOptions.length === 0) {
          cleanedOptions = ['Not Likely', 'Very Likely'];
        }
        return {
          ...q,
          sortOrder: idx + 1,
          options: cleanedOptions
        };
      });

      await onSaveQuestions(validated);
      setQuestions(validated);
      triggerSuccessIndicator();
    } catch (err) {
      console.error(err);
    } finally {
      setSavingQuestions(false);
    }
  };

  // Update specific question field
  const updateQuestionField = (index: number, key: keyof Omit<Question, 'id' | 'questionnaireId'>, value: any) => {
    const nextQ = [...questions];
    
    // Auto-prepopulate some defaults if question type shifts
    if (key === 'questionType') {
      const type = value as QuestionType;
      if (type === 'true_false') {
        nextQ[index].options = ['True', 'False'];
      } else if (type === 'yes_no') {
        nextQ[index].options = ['Yes', 'No'];
      } else if (type === 'rating_scale') {
        nextQ[index].options = ['Strongly Disagree', 'Strongly Agree'];
      } else if (type === 'linear_scale') {
        nextQ[index].options = ['Min Value', 'Max Value'];
      } else if (!['multiple_choice', 'checkboxes', 'dropdown'].includes(type)) {
        nextQ[index].options = [];
      } else if (nextQ[index].options.length === 0) {
        // Default options for MC, checkboxes, dropdown
        nextQ[index].options = ['Option 1', 'Option 2'];
      }
    }

    nextQ[index] = { ...nextQ[index], [key]: value };
    setQuestions(nextQ);
  };

  // Question duplication
  const duplicateQuestion = (index: number) => {
    const item = questions[index];
    const duplicated: Omit<Question, 'id' | 'questionnaireId'> = {
      ...item,
      questionText: `${item.questionText} (Copy)`,
      options: [...item.options],
      sortOrder: questions.length + 1
    };
    const nextQ = [...questions];
    nextQ.splice(index + 1, 0, duplicated);
    setQuestions(nextQ);
  };

  // Question delete
  const deleteQuestion = (index: number) => {
    const nextQ = questions.filter((_, idx) => idx !== index);
    setQuestions(nextQ);
  };

  // Sequence Rearrangement
  const moveUp = (index: number) => {
    if (index === 0) return;
    const nextQ = [...questions];
    const temp = nextQ[index];
    nextQ[index] = nextQ[index - 1];
    nextQ[index - 1] = temp;
    setQuestions(nextQ);
  };

  const moveDown = (index: number) => {
    if (index === questions.length - 1) return;
    const nextQ = [...questions];
    const temp = nextQ[index];
    nextQ[index] = nextQ[index + 1];
    nextQ[index + 1] = temp;
    setQuestions(nextQ);
  };

  // Multi choice / selection option handlers
  const updateOptionText = (qIdx: number, optIdx: number, val: string) => {
    const nextQ = [...questions];
    const opts = [...nextQ[qIdx].options];
    opts[optIdx] = val;
    nextQ[qIdx].options = opts;
    setQuestions(nextQ);
  };

  const addOption = (qIdx: number) => {
    const nextQ = [...questions];
    const opts = [...nextQ[qIdx].options];
    opts.push(`Option ${opts.length + 1}`);
    nextQ[qIdx].options = opts;
    setQuestions(nextQ);
  };

  const removeOption = (qIdx: number, optIdx: number) => {
    const nextQ = [...questions];
    const opts = nextQ[qIdx].options.filter((_, idx) => idx !== optIdx);
    nextQ[qIdx].options = opts;
    setQuestions(nextQ);
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      
      {/* 1. Meta Details Control Panel (Left column on large viewports) */}
      <div className="lg:col-span-1 space-y-6">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 border-b border-gray-50 pb-4 mb-4">
            <Settings className="h-5 w-5 text-gray-500" />
            <h2 className="text-base font-bold text-gray-900">Survey Settings</h2>
          </div>

          <form onSubmit={handleSaveMetaClick} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-500">Form Title</label>
              <input
                type="text"
                value={meta.title}
                onChange={(e) => setMeta({ ...meta, title: e.target.value })}
                className="mt-1 block w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-gray-800 outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                id="edit-title-input"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-500">Intro Description</label>
              <textarea
                value={meta.description}
                onChange={(e) => setMeta({ ...meta, description: e.target.value })}
                rows={3}
                className="mt-1 block w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-gray-800 outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                id="edit-desc-input"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500">Category</label>
                <select
                  value={meta.category}
                  onChange={(e) => setMeta({ ...meta, category: e.target.value })}
                  className="mt-1 block w-full rounded-lg border border-stone-200 px-2 py-2 text-sm text-gray-800 outline-none focus:border-violet-500"
                  id="edit-category-select"
                >
                  <option>Business</option>
                  <option>Education</option>
                  <option>Healthcare</option>
                  <option>HR</option>
                  <option>Marketing</option>
                  <option>Research</option>
                  <option>Tech</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500">Cover Pixels URL</label>
                <input
                  type="text"
                  placeholder="Paste cover image link"
                  value={meta.coverImage}
                  onChange={(e) => setMeta({ ...meta, coverImage: e.target.value })}
                  className="mt-1 block w-full rounded-lg border border-stone-200 px-3 py-1.5 text-xs text-gray-800 outline-none focus:border-violet-500"
                  id="edit-cover-input"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-500">Tags (Separated by commas)</label>
              <input
                type="text"
                value={meta.tagsText}
                onChange={(e) => setMeta({ ...meta, tagsText: e.target.value })}
                placeholder="CSAT, SaaS, Employer, Review"
                className="mt-1 block w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-gray-800 outline-none focus:border-violet-500"
                id="edit-tags-input"
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border border-stone-100 bg-stone-50/50 p-3">
              <div className="flex items-center gap-2">
                {meta.public ? <Eye className="h-4 w-4 text-violet-600" /> : <EyeOff className="h-4 w-4 text-gray-400" />}
                <div>
                  <span className="text-xs font-bold text-gray-800">Public Templates Catalog</span>
                  <p className="text-[10px] text-gray-400">Discoverable on home pages &amp; Google sitemaps</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={meta.public}
                onChange={(e) => setMeta({ ...meta, public: e.target.checked })}
                className="h-4.5 w-4.5 cursor-pointer accent-violet-600"
                id="edit-public-check"
              />
            </div>

            <button
              type="submit"
              disabled={savingMeta}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-gray-900 py-3 text-xs font-bold text-white transition-colors hover:bg-black disabled:opacity-50"
              id="save-meta-button"
            >
              {savingMeta ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Syncing Parameters...</span>
                </>
              ) : (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Update Settings</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Info box on Token */}
        <div className="rounded-2xl border border-gray-100 bg-amber-50/40 p-5 text-xs text-amber-900 space-y-2">
          <span className="font-bold">No-Signup Authorization Token</span>
          <p className="leading-relaxed">
            We store an anonymous token inside this URL. Bookmark this page to preserve direct admin editing capabilities. Lose this link and you will lose direct control over your response archives.
          </p>
        </div>
      </div>

      {/* 2. Questions Canvas Editor Area (Right columns on large viewports) */}
      <div className="lg:col-span-2 space-y-5">
        
        {/* Title action bar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-1.5">
              <span>Form Structure</span>
              <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-bold text-violet-700">
                {questions.length} Fields
              </span>
            </h2>
            <p className="text-xs text-gray-400">Mark elements as required, expand multi choice arrays, duplicate, or resequence.</p>
          </div>

          <div className="flex items-center gap-2">
            {saveSuccess && (
              <span className="rounded-lg bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-750 animate-fade-in">
                ✓ Saved questions successfully!
              </span>
            )}
            
            <button
              onClick={handleSaveQuestionsClick}
              disabled={savingQuestions}
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-violet-100/40 hover:opacity-95 transition-all"
              id="save-questions-bar"
            >
              {savingQuestions ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4 animate-bounce" />
              )}
              <span>Save Questions ({questions.length})</span>
            </button>
          </div>
        </div>

        {/* Empty state helper */}
        {questions.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-white p-12 text-center">
            <HelpCircle className="h-10 w-10 text-gray-300 mb-4" />
            <h3 className="text-sm font-bold text-gray-800">Your Questionnaire Canvas is Empty</h3>
            <p className="text-xs text-gray-400 mt-1 max-w-sm">
              Click the "Add New Input Field" button below or trigger our AI Builder to bootstrap fields instantly.
            </p>
            <button
              onClick={addQuestion}
              className="mt-4 flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50"
              id="empty-add-btn"
            >
              <Plus className="h-4 w-4" />
              Add First Field
            </button>
          </div>
        ) : (
          /* List of questions */
          <div className="space-y-4">
            {questions.map((q, qIdx) => {
              const matchedType = QUESTION_TYPES.find(t => t.value === q.questionType) || QUESTION_TYPES[0];
              
              return (
                <div 
                  key={qIdx} 
                  className="rounded-2xl border border-stone-200/60 bg-white p-5 shadow-sm transition-all focus-within:border-violet-500 focus-within:ring-1 focus-within:ring-violet-200"
                  id={`q-editor-card-${qIdx}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-3 mb-4">
                    
                    {/* Index & Type Selector */}
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-6 w-6 items-center justify-center rounded bg-stone-50 font-mono text-[11px] font-bold text-stone-500">
                        {qIdx + 1}
                      </span>
                      
                      <select
                        value={q.questionType}
                        onChange={(e) => updateQuestionField(qIdx, 'questionType', e.target.value)}
                        className="rounded-lg bg-violet-50 px-2.5 py-1 text-xs font-bold text-violet-700 outline-none cursor-pointer hover:bg-violet-100 transition-colors"
                        id={`q-type-${qIdx}`}
                      >
                        {QUESTION_TYPES.map(t => (
                          <option key={t.value} value={t.value}>{t.label}</option>
                        ))}
                      </select>
                    </div>

                    {/* Sequential controls duplicate macros and deletions */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => moveUp(qIdx)}
                        disabled={qIdx === 0}
                        className="p-1.5 text-gray-400 rounded hover:bg-gray-50 hover:text-gray-700 disabled:opacity-20"
                        title="Move Field Up"
                        id={`q-moveup-${qIdx}`}
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => moveDown(qIdx)}
                        disabled={qIdx === questions.length - 1}
                        className="p-1.5 text-gray-400 rounded hover:bg-gray-50 hover:text-gray-700 disabled:opacity-20"
                        title="Move Field Down"
                        id={`q-movedown-${qIdx}`}
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => duplicateQuestion(qIdx)}
                        className="p-1.5 text-gray-400 rounded hover:bg-gray-50 hover:text-emerald-600"
                        title="Duplicate Field"
                        id={`q-dup-${qIdx}`}
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => deleteQuestion(qIdx)}
                        className="p-1.5 text-gray-400 rounded hover:bg-gray-50 hover:text-red-500"
                        title="Delete Field"
                        id={`q-del-${qIdx}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                  </div>

                  {/* Question Prompt Wording */}
                  <div className="space-y-4">
                    <div>
                      <input
                        type="text"
                        placeholder={matchedType.placeholder}
                        value={q.questionText}
                        onChange={(e) => updateQuestionField(qIdx, 'questionText', e.target.value)}
                        className="block w-full border-b border-dashed border-stone-200 pb-1.5 text-sm font-bold text-stone-850 outline-none focus:border-violet-500 placeholder-stone-300"
                        id={`q-text-input-${qIdx}`}
                      />
                    </div>

                    {/* Render Choices Options Inputs if Multiple Choice, Checkboxes, Dropdown etc. */}
                    {['multiple_choice', 'checkboxes', 'dropdown'].includes(q.questionType) && (
                      <div className="space-y-2.5 bg-stone-50/50 rounded-xl p-3.5">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-stone-400">Response Options</span>
                        
                        <div className="space-y-2">
                           {q.options.map((opt, optIdx) => (
                            <div key={optIdx} className="flex items-center gap-2">
                              {q.questionType === 'multiple_choice' ? (
                                <div className="h-3.5 w-3.5 rounded-full border border-stone-300 bg-white" />
                              ) : (
                                <div className="h-3.5 w-3.5 rounded border border-stone-300 bg-white" />
                              )}
                              
                              <input
                                type="text"
                                value={opt}
                                onChange={(e) => updateOptionText(qIdx, optIdx, e.target.value)}
                                className="block flex-1 rounded bg-white border border-stone-100 px-2.5 py-1 text-xs text-gray-700 outline-none focus:border-violet-500"
                                id={`q-${qIdx}-opt-${optIdx}`}
                              />

                              <button
                                onClick={() => removeOption(qIdx, optIdx)}
                                disabled={q.options.length <= 1}
                                className="text-gray-400 hover:text-red-500 p-1 rounded disabled:opacity-20"
                                id={`q-${qIdx}-del-opt-${optIdx}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>

                        <button
                          onClick={() => addOption(qIdx)}
                          className="flex items-center gap-1 text-[11px] font-bold text-violet-600 hover:text-violet-700 mt-2"
                          id={`q-${qIdx}-add-opt-btn`}
                        >
                          <Plus className="h-3 w-3" />
                          <span>Add another choice</span>
                        </button>
                      </div>
                    )}

                    {/* Star Scale and Linear Slider Labels pre-customs */}
                    {q.questionType === 'rating_scale' && (
                      <div className="flex flex-col gap-2 bg-stone-50/50 rounded-xl p-3.5">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-stone-400">Scale Description Labels</span>
                        <div className="grid grid-cols-2 gap-3">
                          <input
                            type="text"
                            placeholder="Rating 1 Label (e.g. Hate it)"
                            value={q.options[0] || ''}
                            onChange={(e) => {
                              const nextOpts = [...q.options];
                              nextOpts[0] = e.target.value;
                              updateQuestionField(qIdx, 'options', nextOpts);
                            }}
                            className="rounded bg-white border border-stone-100 px-3 py-1.5 text-xs text-stone-740 outline-none focus:border-violet-500"
                            id={`q-${qIdx}-label1`}
                          />
                          <input
                            type="text"
                            placeholder="Rating 5 Label (e.g. Love it)"
                            value={q.options[1] || ''}
                            onChange={(e) => {
                              const nextOpts = [...q.options];
                              nextOpts[1] = e.target.value;
                              updateQuestionField(qIdx, 'options', nextOpts);
                            }}
                            className="rounded bg-white border border-stone-100 px-3 py-1.5 text-xs text-stone-740 outline-none focus:border-violet-500"
                            id={`q-${qIdx}-label2`}
                          />
                        </div>
                      </div>
                    )}

                    {q.questionType === 'linear_scale' && (
                      <div className="flex flex-col gap-2 bg-stone-50/50 rounded-xl p-3.5">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-stone-400">Scale Labels (1 to 10)</span>
                        <div className="grid grid-cols-2 gap-3">
                          <input
                            type="text"
                            placeholder="Value 1 (e.g. Not likely)"
                            value={q.options[0] || ''}
                            onChange={(e) => {
                              const nextOpts = [...q.options];
                              nextOpts[0] = e.target.value;
                              updateQuestionField(qIdx, 'options', nextOpts);
                            }}
                            className="rounded bg-white border border-stone-100 px-3 py-1.5 text-xs text-stone-740 outline-none focus:border-violet-500"
                            id={`q-${qIdx}-linear-label1`}
                          />
                          <input
                            type="text"
                            placeholder="Value 10 (e.g. Extremely likely)"
                            value={q.options[1] || ''}
                            onChange={(e) => {
                              const nextOpts = [...q.options];
                              nextOpts[1] = e.target.value;
                              updateQuestionField(qIdx, 'options', nextOpts);
                            }}
                            className="rounded bg-white border border-stone-100 px-3 py-1.5 text-xs text-stone-740 outline-none focus:border-violet-500"
                            id={`q-${qIdx}-linear-label2`}
                          />
                        </div>
                      </div>
                    )}

                    {/* Status Toggles: Required */}
                    <div className="flex items-center justify-between border-t border-stone-100 pt-3 text-xs">
                      <span className="font-bold text-stone-500">Respondents must complete this question</span>
                      
                      <div className="flex items-center gap-1.5">
                        <span className={`font-bold uppercase tracking-wider text-[10px] ${q.required ? 'text-violet-600' : 'text-stone-400'}`}>
                          {q.required ? 'Required' : 'Optional'}
                        </span>
                        
                        <input
                          type="checkbox"
                          checked={q.required}
                          onChange={(e) => updateQuestionField(qIdx, 'required', e.target.checked)}
                          className="h-4.5 w-4.5 cursor-pointer accent-violet-600"
                          id={`q-${qIdx}-req-check`}
                        />
                      </div>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Action button to insert questions */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            onClick={addQuestion}
            className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-stone-300 bg-stone-50/30 py-3.5 text-xs font-bold text-stone-600 hover:border-violet-450 hover:bg-violet-50/10 hover:text-violet-700 transition-all cursor-pointer"
            id="editor-add-field-btn"
          >
            <Plus className="h-4 w-4" />
            <span>Add New Input Field</span>
          </button>
          
          {questions.length > 0 && (
            <button
              onClick={handleSaveQuestionsClick}
              disabled={savingQuestions}
              className="rounded-xl bg-stone-900 py-3.5 px-6 text-xs font-bold text-white hover:bg-black transition-colors cursor-pointer"
              id="editor-save-bottom-btn"
            >
              Save Structure
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
