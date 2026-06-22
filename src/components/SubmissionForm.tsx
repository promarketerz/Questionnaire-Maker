/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Question, Questionnaire } from '../types.js';
import { 
  Star, Send, AlertCircle, CheckCircle, Upload, Calendar, 
  HelpCircle, UserSearch, ShieldCheck 
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface SubmissionFormProps {
  questionnaire: Questionnaire;
  questions: Question[];
  onSubmitSuccess: () => void;
  onRequestEditClicked: () => void;
}

export default function SubmissionForm({ 
  questionnaire, 
  questions, 
  onSubmitSuccess,
  onRequestEditClicked
}: SubmissionFormProps) {
  
  // Track answers state: { [questionId]: value }
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [submitting, setSubmitting] = useState(false);
  const [errorBanner, setErrorBanner] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  // Drag state for mockup file uploads
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, string>>({});
  const [uploadLoading, setUploadLoading] = useState<Record<string, boolean>>({});

  // Star ratings hover helpers
  const [hoveredStars, setHoveredStars] = useState<Record<string, number>>({});

  // Handle Input Changes
  const handleAnswerChange = (qId: string, val: any) => {
    setAnswers(prev => ({ ...prev, [qId]: val }));
  };

  // Handle custom checkboxes toggles
  const handleCheckboxToggle = (qId: string, optText: string) => {
    const currentList = answers[qId] || [];
    let nextList: string[] = [];
    if (currentList.includes(optText)) {
      nextList = currentList.filter((v: string) => v !== optText);
    } else {
      nextList = [...currentList, optText];
    }
    handleAnswerChange(qId, nextList);
  };

  // Mock File Upload Simulator
  const handleFileUploadMock = (qId: string, fileName: string) => {
    setUploadLoading(prev => ({ ...prev, [qId]: true }));
    setTimeout(() => {
      setUploadedFiles(prev => ({ ...prev, [qId]: fileName }));
      handleAnswerChange(qId, fileName);
      setUploadLoading(prev => ({ ...prev, [qId]: false }));
    }, 1200);
  };

  // Submit Submission
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner('');

    // Pre-validating Required Fields
    const missingFields: string[] = [];
    questions.forEach((q, idx) => {
      if (q.required) {
        const ans = answers[q.id];
        const isBlank = ans === undefined || ans === '' || (Array.isArray(ans) && ans.length === 0);
        if (isBlank) {
          missingFields.push(`Question #${idx + 1}`);
        }
      }
    });

    if (missingFields.length > 0) {
      setErrorBanner(`Please complete all required fields: ${missingFields.join(', ')}.`);
      return;
    }

    setSubmitting(true);

    try {
      // Reformat to API layout: { questionId, answer }[]
      const answerPayload = questions.map(q => ({
        questionId: q.id,
        answer: answers[q.id] !== undefined ? answers[q.id] : ''
      }));

      const resp = await fetch(`/api/questionnaires/${questionnaire.id}/responses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: answerPayload })
      });

      if (!resp.ok) {
        throw new Error('Could not submit answers.');
      }

      setIsSuccess(true);
      
      // Trigger a beautiful confetti celebration shower
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#10b981', '#3b82f6', '#f59e0b']
      });

      onSubmitSuccess();
    } catch (err: any) {
      setErrorBanner(err.message || 'Submission error. Please check your networks connection.');
    } finally {
      setSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="rounded-2xl border border-emerald-100 bg-white p-12 text-center shadow-lg max-w-xl mx-auto space-y-5 animate-fade-in">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle className="h-10 w-10 animate-bounce" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">Response Submitted Successfully!</h2>
          <p className="text-sm text-gray-400 mt-1.5 leading-relaxed">
            Thank you for checking in and completing the "{questionnaire.title}" survey. Your feedback has been logged securely into the owner's analytics dashboard.
          </p>
        </div>

        <div className="border-t border-gray-100 pt-5 flex flex-col gap-3">
          <span className="text-[10px] text-gray-400 font-medium">Powering zero-signup digital assets with Questionnaire Maker</span>
          
          <button
            onClick={() => window.location.reload()}
            className="rounded-xl border border-gray-200 bg-white py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Submit Another Response
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      
      {/* Questionnaire Cover & Header Intro */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm flex flex-col">
        {questionnaire.coverImage && (
          <img 
            src={questionnaire.coverImage} 
            alt="Survey Cover" 
            referrerPolicy="no-referrer"
            className="h-44 w-full object-cover sm:h-52"
          />
        )}
        <div className="p-6 sm:p-8 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-fuchsia-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-fuchsia-800">
              {questionnaire.category}
            </span>
            {questionnaire.tags.map((t, idx) => (
              <span key={idx} className="font-mono text-[9px] text-gray-400">#{t}</span>
            ))}
          </div>

          <h1 className="text-xl font-black text-gray-900 sm:text-2xl">{questionnaire.title}</h1>
          
          {questionnaire.description && (
            <p className="text-sm text-gray-500 leading-relaxed font-sans mt-1.5">{questionnaire.description}</p>
          )}

          <div className="border-t border-gray-100 pt-4 flex items-center justify-between text-[11px] text-gray-400">
            <span>Required fields are flagged with an asterisk (<span className="text-red-500">*</span>)</span>
            <span>Local privacy guaranteed</span>
          </div>
        </div>
      </div>

      {/* Answer Submission Form */}
      <form onSubmit={handleFormSubmit} className="space-y-5">
        {questions.map((q, idx) => (
          <div 
            key={q.id} 
            className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-4"
            id={`resp-card-${q.id}`}
          >
            <div className="flex items-start justify-between gap-4">
              <h3 className="text-sm font-bold text-gray-900 leading-relaxed">
                <span className="text-gray-400 font-normal mr-1.5">{idx + 1}.</span>
                {q.questionText}
                {q.required && <span className="text-red-500 ml-1 font-semibold">*</span>}
              </h3>
            </div>

            {/* A. True/False inputs */}
            {q.questionType === 'true_false' && (
              <div className="flex gap-4" id={`q-tf-options-${idx}`}>
                {['True', 'False'].map((item) => (
                  <label key={item} className="flex flex-1 items-center gap-2 rounded-xl border border-stone-100 p-3.5 text-xs font-semibold text-gray-700 cursor-pointer hover:bg-stone-50">
                    <input
                      type="radio"
                      name={`tf-${q.id}`}
                      checked={answers[q.id] === item}
                      onChange={() => handleAnswerChange(q.id, item)}
                      className="h-4 w-4 accent-violet-600"
                    />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
            )}

            {/* B. Yes/No inputs */}
            {q.questionType === 'yes_no' && (
              <div className="flex gap-4" id={`q-yn-options-${idx}`}>
                {['Yes', 'No'].map((item) => (
                  <label key={item} className="flex flex-1 items-center gap-2 rounded-xl border border-stone-100 p-3.5 text-xs font-semibold text-gray-700 cursor-pointer hover:bg-stone-50">
                    <input
                      type="radio"
                      name={`yn-${q.id}`}
                      checked={answers[q.id] === item}
                      onChange={() => handleAnswerChange(q.id, item)}
                      className="h-4 w-4 accent-violet-600"
                    />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
            )}

            {/* C. Short Answer field */}
            {q.questionType === 'short_answer' && (
              <input
                type="text"
                placeholder="Type your response here..."
                value={answers[q.id] || ''}
                onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                className="block w-full rounded-lg border border-stone-200 px-3.5 py-2.5 text-xs text-gray-800 placeholder-stone-300 outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                id={`q-sa-input-${idx}`}
              />
            )}

            {/* D. Long Answer area */}
            {q.questionType === 'long_answer' && (
              <textarea
                placeholder="Type details responses here..."
                rows={4}
                value={answers[q.id] || ''}
                onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                className="block w-full rounded-lg border border-stone-200 px-3.5 py-2.5 text-xs text-gray-800 placeholder-stone-300 outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                id={`q-la-input-${idx}`}
              />
            )}

            {/* E. Multiple Choice List */}
            {q.questionType === 'multiple_choice' && (
              <div className="space-y-2" id={`q-mc-options-${idx}`}>
                {q.options.map((opt, optIdx) => (
                  <label key={optIdx} className="flex items-center gap-3 rounded-lg border border-stone-50 bg-stone-50/20 px-3.5 py-3 text-xs text-gray-700 cursor-pointer hover:bg-stone-55">
                    <input
                      type="radio"
                      name={`mc-${q.id}`}
                      checked={answers[q.id] === opt}
                      onChange={() => handleAnswerChange(q.id, opt)}
                      className="h-4 w-4 accent-violet-600"
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            )}

            {/* F. Checkbox selection */}
            {q.questionType === 'checkboxes' && (
              <div className="space-y-2" id={`q-cb-options-${idx}`}>
                {q.options.map((opt, optIdx) => {
                  const isChecked = (answers[q.id] || []).includes(opt);
                  return (
                    <label key={optIdx} className="flex items-center gap-3 rounded-lg border border-stone-50 bg-stone-50/20 px-3.5 py-3 text-xs text-gray-700 cursor-pointer hover:bg-stone-55">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleCheckboxToggle(q.id, opt)}
                        className="h-4 w-4 rounded accent-violet-600"
                      />
                      <span>{opt}</span>
                    </label>
                  );
                })}
              </div>
            )}

            {/* G. Dropdown Select box */}
            {q.questionType === 'dropdown' && (
              <select
                value={answers[q.id] || ''}
                onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                className="block w-full rounded-lg border border-stone-200 px-3.5 py-2.5 text-xs text-gray-800 outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-200"
                id={`q-dd-select-${idx}`}
              >
                <option value="">-- Choose option --</option>
                {q.options.map((opt, optIdx) => (
                  <option key={optIdx} value={opt}>{opt}</option>
                ))}
              </select>
            )}

            {/* H. Rating Star scale */}
            {q.questionType === 'rating_scale' && (
              <div className="space-y-2">
                <div className="flex items-center gap-2" id={`q-stars-${idx}`}>
                  {[1, 2, 3, 4, 5].map((star) => {
                    const currentSel = answers[q.id] || 0;
                    const hoverSel = hoveredStars[q.id] || 0;
                    const isActive = star <= (hoverSel || currentSel);

                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => handleAnswerChange(q.id, star)}
                        onMouseEnter={() => setHoveredStars(prev => ({ ...prev, [q.id]: star }))}
                        onMouseLeave={() => setHoveredStars(prev => ({ ...prev, [q.id]: 0 }))}
                        className="p-1 text-gray-200 transition-colors hover:scale-110"
                      >
                        <Star className={`h-8 w-8 ${isActive ? 'fill-amber-400 text-amber-400' : 'text-gray-200'}`} />
                      </button>
                    );
                  })}
                </div>
                {q.options.length > 0 && (
                  <div className="flex justify-between text-[10px] text-gray-400 font-medium px-1">
                    <span>{q.options[0]}</span>
                    <span>{q.options[1]}</span>
                  </div>
                )}
              </div>
            )}

            {/* I. Linear Scale (1 to 10) radio grids */}
            {q.questionType === 'linear_scale' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1.5" id={`q-linear-${idx}`}>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                    <label key={num} className="flex flex-col items-center gap-1.5 cursor-pointer">
                      <span className="text-[10px] font-mono text-gray-400">{num}</span>
                      <input
                        type="radio"
                        name={`linear-${q.id}`}
                        checked={answers[q.id] === num}
                        onChange={() => handleAnswerChange(q.id, num)}
                        className="h-4.5 w-4.5 accent-violet-600"
                      />
                    </label>
                  ))}
                </div>
                {q.options.length > 0 && (
                  <div className="flex justify-between text-[10px] text-gray-400 font-semibold">
                    <span>{q.options[0]}</span>
                    <span>{q.options[1]}</span>
                  </div>
                )}
              </div>
            )}

            {/* J. Date Picker */}
            {q.questionType === 'date_picker' && (
              <div className="relative">
                <input
                  type="date"
                  value={answers[q.id] || ''}
                  onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                  className="block w-full rounded-lg border border-stone-200 px-3.5 py-2.5 text-xs text-gray-800 outline-none focus:border-violet-500"
                  id={`q-dt-input-${idx}`}
                />
              </div>
            )}

            {/* K. File Upload Slots */}
            {q.questionType === 'file_upload' && (
              <div className="space-y-2">
                <div 
                  onClick={() => handleFileUploadMock(q.id, 'Attachment_Document_' + idx + '.pdf')}
                  className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50/20 p-6 cursor-pointer hover:bg-gray-50"
                  id={`q-fu-slot-${idx}`}
                >
                  <Upload className="h-5 w-5 text-gray-400 mb-2" />
                  <span className="text-[11px] font-bold text-gray-600">
                    {uploadLoading[q.id] ? 'Uploading Document Chunks...' : uploadedFiles[q.id] || 'Upload File to Survey'}
                  </span>
                  <p className="text-[9px] text-gray-400 mt-1">PDF, Word, Images, max 10MB limit</p>
                </div>
              </div>
            )}

            {/* L. Special Verification Emails */}
            {q.questionType === 'email' && (
              <input
                type="email"
                placeholder="e.g. jdoe@corporate.com"
                value={answers[q.id] || ''}
                onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                className="block w-full rounded-lg border border-stone-200 px-3.5 py-2.5 text-xs text-gray-800 outline-none focus:border-violet-500 placeholder-gray-350"
                id={`q-email-input-${idx}`}
              />
            )}

            {/* M. Phone coordinates */}
            {q.questionType === 'phone' && (
              <input
                type="tel"
                placeholder="e.g. +1 (555) 019-3829"
                value={answers[q.id] || ''}
                onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                className="block w-full rounded-lg border border-stone-200 px-3.5 py-2.5 text-xs text-gray-800 outline-none focus:border-violet-500"
                id={`q-tel-input-${idx}`}
              />
            )}

          </div>
        ))}

        {errorBanner && (
          <div className="flex items-center gap-2 rounded-lg bg-red-100 p-4 text-xs font-bold text-red-950">
            <AlertCircle className="h-4.5 w-4.5 shrink-0 text-red-500" />
            <span>{errorBanner}</span>
          </div>
        )}

        {/* Submit Actions */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pt-2">
          
          <button
            type="button"
            onClick={onRequestEditClicked}
            className="text-xs font-bold text-gray-500 hover:text-gray-900 inline-flex items-center gap-1"
            id="req-edit-btn"
          >
            <UserSearch className="h-4 w-4 text-gray-400" />
            <span>Request Edit Access</span>
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 px-8 py-3.5 text-xs font-bold text-white shadow-lg shadow-violet-100/40 hover:opacity-95 transition-all disabled:opacity-50 cursor-pointer"
            id="form-submit-btn"
          >
            <Send className="h-4 w-4" />
            <span>{submitting ? 'Submitting Answers...' : 'Submit Response'}</span>
          </button>

        </div>
      </form>
    </div>
  );
}
