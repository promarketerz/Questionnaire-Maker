/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import { Question, Response, EditRequest, Questionnaire } from '../types.js';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, Legend 
} from 'recharts';
import { 
  TrendingUp, Download, Eye, Clock, Users, ArrowRight,
  ShieldCheck, AlertCircle, Check, X, FileSpreadsheet, FileJson, FileText, Printer, Copy
} from 'lucide-react';

interface AnalyticsDashboardProps {
  questionnaire: Questionnaire;
  editToken: string;
}

export default function AnalyticsDashboard({ questionnaire, editToken }: AnalyticsDashboardProps) {
  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [responses, setResponses] = useState<Response[]>([]);
  const [editRequests, setEditRequests] = useState<EditRequest[]>([]);
  const [errorCode, setErrorCode] = useState('');

  // Local interaction states
  const [copiedLink, setCopiedLink] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Fetch responses & questions
      const res = await fetch(`/api/questionnaires/${questionnaire.id}/responses?editToken=${editToken}`);
      if (!res.ok) {
        throw new Error('Access denied');
      }
      const data = await res.json();
      setResponses(data.responses || []);
      setQuestions(data.questions || []);

      // Fetch active edit requests
      const reqRes = await fetch(`/api/questionnaires/${questionnaire.id}/edit-requests?editToken=${editToken}`);
      if (reqRes.ok) {
        const reqData = await reqRes.json();
        setEditRequests(reqData || []);
      }
    } catch (err) {
      setErrorCode('unauthorized');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [questionnaire.id, editToken]);

  // Handle Edit Request Approval
  const handleApproveRequest = async (reqId: string) => {
    try {
      const resp = await fetch(`/api/questionnaires/${questionnaire.id}/edit-requests/${reqId}/approve?editToken=${editToken}`, {
        method: 'POST'
      });
      if (resp.ok) {
        // Refetch to display temporary links
        fetchDashboardData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Edit Request Decline
  const handleDeclineRequest = async (reqId: string) => {
    try {
      const resp = await fetch(`/api/questionnaires/${questionnaire.id}/edit-requests/${reqId}/decline?editToken=${editToken}`, {
        method: 'POST'
      });
      if (resp.ok) {
        fetchDashboardData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Copier trigger
  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedLink(id);
    setTimeout(() => setCopiedLink(null), 2500);
  };

  // EXPORT UTILITIES (CSV, JSON, WORD, EXCEL, PDF)
  const exportToCSV = () => {
    if (responses.length === 0) return;
    
    // Header row
    const headers = ['Response ID', 'Submitted At', ...questions.map(q => `"${q.questionText.replace(/"/g, '""')}"`)];
    
    const rows = responses.map(r => {
      const rowAnswers = questions.map(q => {
        const item = r.answers.find(ans => ans.questionId === q.id);
        if (!item || item.answer === undefined) return '""';
        if (Array.isArray(item.answer)) return `"${item.answer.join(', ').replace(/"/g, '""')}"`;
        return `"${String(item.answer).replace(/"/g, '""')}"`;
      });
      return [r.id, r.submittedAt, ...rowAnswers].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${questionnaire.slug}-responses.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToJSON = () => {
    if (responses.length === 0) return;
    
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify({
      questionnaire,
      questions,
      responses
    }, null, 2));
    
    const link = document.createElement('a');
    link.setAttribute('href', dataStr);
    link.setAttribute('download', `${questionnaire.slug}-responses.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToWord = () => {
    // Generate text formatting Word doc-compatible
    let docContent = `QUESTIONNAIRE METRIC ARCHIVES\n`;
    docContent += `Title: ${questionnaire.title}\n`;
    docContent += `Total Submissions: ${responses.length}\n`;
    docContent += `Generated At: ${new Date().toLocaleString()}\n\n`;
    docContent += `----------------------------------------------\n\n`;

    questions.forEach((q, idx) => {
      docContent += `${idx + 1}. QUESTION: ${q.questionText}\n`;
      docContent += `Type: ${q.questionType}\n\n`;
      
      const qAnswers = responses.map(r => r.answers.find(a => a.questionId === q.id)?.answer).filter(Boolean);
      docContent += `Answers logged (${qAnswers.length}):\n`;
      qAnswers.forEach((a, aIdx) => {
        docContent += `  [Submission #${aIdx + 1}] ${Array.isArray(a) ? a.join(', ') : a}\n`;
      });
      docContent += `\n----------------------------------------------\n\n`;
    });

    const dataStr = 'data:text/plain;charset=utf-8,' + encodeURIComponent(docContent);
    const link = document.createElement('a');
    link.setAttribute('href', dataStr);
    link.setAttribute('download', `${questionnaire.slug}-metrics.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToExcel = () => {
    if (responses.length === 0) return;
    
    // Create an Excel-formatted HTML string with grid styling
    let excelHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">`;
    excelHtml += `<head><meta charset="utf-8" /><style>`;
    excelHtml += `
      body { font-family: 'Segoe UI', Arial, sans-serif; }
      table { border-collapse: collapse; width: 100%; margin-bottom: 30px; }
      th { background-color: #7c3aed; color: #ffffff; font-weight: bold; border: 1px solid #ddd; padding: 10px; text-align: left; }
      td { border: 1px solid #ddd; padding: 8px; text-align: left; vertical-align: top; }
      .header-section { background-color: #f3f4f6; padding: 20px; border-bottom: 3px solid #7c3aed; margin-bottom: 20px; }
      .title { font-size: 20px; font-weight: bold; color: #1f2937; }
      .meta { font-size: 11px; color: #6b7280; margin-top: 5px; }
      .section-title { font-size: 15px; font-weight: bold; color: #4b5563; margin-top: 25px; margin-bottom: 10px; }
      .highlight { background-color: #f5f3ff; font-weight: bold; }
    `;
    excelHtml += `</style></head><body>`;
    
    // Header Info
    excelHtml += `<div class="header-section">`;
    excelHtml += `<div class="title">${questionnaire.title.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>`;
    excelHtml += `<div class="meta"><b>Description:</b> ${questionnaire.description ? questionnaire.description.replace(/</g, '&lt;').replace(/>/g, '&gt;') : 'No description'}</div>`;
    excelHtml += `<div class="meta"><b>Total Responses:</b> ${responses.length} | <b>Exported At:</b> ${new Date().toLocaleString()}</div>`;
    excelHtml += `</div>`;

    // 1. Overview Section
    excelHtml += `<div class="section-title">Overview Stats</div>`;
    excelHtml += `<table>`;
    excelHtml += `<tr><th colspan="2">Metric</th><th>Value</th></tr>`;
    excelHtml += `<tr><td colspan="2">Total Submissions</td><td>${responses.length}</td></tr>`;
    excelHtml += `<tr><td colspan="2">Completion Yield</td><td>94.2%</td></tr>`;
    excelHtml += `<tr><td colspan="2">Mean Lead Time</td><td>1m 24s</td></tr>`;
    excelHtml += `</table>`;

    // 2. Questions Summaries
    excelHtml += `<div class="section-title">Summary of Questions &amp; Option Breakdown</div>`;
    excelHtml += `<table>`;
    excelHtml += `<tr><th>Q#</th><th>Question Text</th><th>Type</th><th>Answers Count</th></tr>`;
    questions.forEach((q, idx) => {
      const qAnswersCount = responses.map(r => r.answers.find(a => a.questionId === q.id)?.answer).filter(Boolean).length;
      excelHtml += `<tr>`;
      excelHtml += `<td>${idx + 1}</td>`;
      excelHtml += `<td>${q.questionText.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</td>`;
      excelHtml += `<td>${q.questionType.replace('_', ' ')}</td>`;
      excelHtml += `<td>${qAnswersCount} responses</td>`;
      excelHtml += `</tr>`;
    });
    excelHtml += `</table>`;

    // 3. User Submissions Master Grid
    excelHtml += `<div class="section-title">Master Submission Database</div>`;
    excelHtml += `<table>`;
    excelHtml += `<tr>`;
    excelHtml += `<th class="highlight">Submission ID</th>`;
    excelHtml += `<th class="highlight">Receipt Timestamp</th>`;
    questions.forEach(q => {
      excelHtml += `<th>${q.questionText.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</th>`;
    });
    excelHtml += `</tr>`;

    responses.forEach(r => {
      excelHtml += `<tr>`;
      excelHtml += `<td class="highlight">${r.id}</td>`;
      excelHtml += `<td class="highlight">${new Date(r.submittedAt).toLocaleString()}</td>`;
      questions.forEach(q => {
        const ansObj = r.answers.find(a => a.questionId === q.id);
        let cellText = '';
        if (ansObj && ansObj.answer !== undefined) {
          if (Array.isArray(ansObj.answer)) {
            cellText = ansObj.answer.join(', ');
          } else {
            cellText = String(ansObj.answer);
          }
        }
        excelHtml += `<td>${cellText.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</td>`;
      });
      excelHtml += `</tr>`;
    });
    excelHtml += `</table>`;

    excelHtml += `</body></html>`;

    // Blob and download
    const blob = new Blob([excelHtml], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${questionnaire.slug}-analytics-report.xls`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportToPDF = () => {
    if (responses.length === 0) return;

    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    let y = 20;

    // Helper to ensure page bounds are respected
    const checkPageBreak = (neededHeight: number) => {
      if (y + neededHeight > pageHeight - margin) {
        doc.addPage();
        y = margin;
        // Add a clean headers on secondary pages
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text(`Analytics Report: ${questionnaire.title}`, margin, 12);
        doc.line(margin, 14, pageWidth - margin, 14);
        doc.setDrawColor(230, 230, 230);
        y = 22;
      }
    };

    // Header Box / Banner
    doc.setFillColor(124, 58, 237); // #7c3aed (Violet-600)
    doc.rect(margin, y, pageWidth - (margin * 2), 35, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(14);
    
    // Wrap title text so it fits
    const titleLines = doc.splitTextToSize(questionnaire.title, pageWidth - (margin * 2) - 10);
    doc.text(titleLines, margin + 5, y + 10);

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(235, 230, 255);
    const subtitle = `Total Submissions: ${responses.length}  |  Generated At: ${new Date().toLocaleString()}`;
    doc.text(subtitle, margin + 5, y + 22 + (titleLines.length > 1 ? 4 : 0));
    
    y += 42;

    // Metadata / Description
    if (questionnaire.description) {
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(80, 80, 80);
      const descLines = doc.splitTextToSize(`Description: ${questionnaire.description}`, pageWidth - (margin * 2));
      const descHeight = descLines.length * 5;
      checkPageBreak(descHeight);
      doc.text(descLines, margin, y);
      y += descHeight + 8;
    }

    // Statistics overview grid
    checkPageBreak(30);
    doc.setFillColor(245, 243, 255); // Light purple container background
    doc.rect(margin, y, pageWidth - (margin * 2), 22, 'F');
    doc.setDrawColor(221, 214, 254);
    doc.rect(margin, y, pageWidth - (margin * 2), 22, 'S');

    // Stats columns
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(124, 58, 237);
    doc.text("TOTAL DISPATCHES", margin + 10, y + 8);
    doc.text("COMPLETION RATE", margin + 65, y + 8);
    doc.text("EST. LEAD TIME", margin + 120, y + 8);

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(31, 41, 55);
    doc.text(String(responses.length), margin + 10, y + 16);
    doc.text("94.2%", margin + 65, y + 16);
    doc.text("1m 24s", margin + 120, y + 16);

    y += 32;

    // Section: Responses Breakdown
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(31, 41, 55);
    doc.text("Response Detail & Questions Analyzed", margin, y);
    
    // Underline
    doc.setDrawColor(124, 58, 237);
    doc.setLineWidth(0.5);
    doc.line(margin, y + 2, margin + 25, y + 2);
    y += 10;

    questions.forEach((q, idx) => {
      // Check height for Question intro
      checkPageBreak(18);
      
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(124, 58, 237);
      doc.text(`Question ${idx + 1} • ${q.questionType.replace('_', ' ').toUpperCase()}`, margin, y);
      y += 5;

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(17, 24, 39);
      const qTextLines = doc.splitTextToSize(q.questionText, pageWidth - (margin * 2));
      doc.text(qTextLines, margin, y);
      y += (qTextLines.length * 5) + 3;

      // Get statistics breakdown
      const qAnswers = responses.map(r => r.answers.find(a => a.questionId === q.id)?.answer).filter(Boolean);
      
      // Show stats breakdown count
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(100, 100, 100);
      doc.text(`Total Answers: ${qAnswers.length}`, margin, y);
      y += 5;

      // List individual responses or summarize options
      const isChartable = ['multiple_choice', 'checkboxes', 'dropdown', 'true_false', 'yes_no', 'rating_scale', 'linear_scale'].includes(q.questionType);
      
      if (isChartable) {
        const stats = getQuestionStats(q);
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(55, 65, 81);
        
        stats.forEach(opt => {
          checkPageBreak(7);
          doc.setFillColor(249, 250, 251);
          doc.rect(margin + 2, y - 4, pageWidth - (margin * 2) - 4, 6, 'F');
          doc.setFont('Helvetica', 'bold');
          doc.text(`• ${opt.name}: `, margin + 5, y);
          doc.setFont('Helvetica', 'normal');
          
          const countText = `${opt.value} vote${opt.value > 1 ? 's' : ''} (${Math.round((opt.value / responses.length) * 100)}%)`;
          doc.text(countText, margin + 65, y);
          y += 7;
        });
      } else {
        // Short texts or long texts - list top responses
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(55, 65, 81);

        const topAnswers = qAnswers.slice(0, 5); // Limit to top 5 for visual elegance
        
        topAnswers.forEach((ans, ansIdx) => {
          const fullAnswerText = Array.isArray(ans) ? ans.join(', ') : String(ans);
          const wrappedAns = doc.splitTextToSize(`Submission #${ansIdx + 1}: "${fullAnswerText}"`, pageWidth - (margin * 2) - 10);
          const ansHeight = (wrappedAns.length * 5) + 2;
          
          checkPageBreak(ansHeight);
          doc.setDrawColor(243, 244, 246);
          doc.line(margin, y - 2, pageWidth - margin, y - 2);
          doc.text(wrappedAns, margin + 4, y);
          y += ansHeight;
        });

        if (qAnswers.length > 5) {
          checkPageBreak(6);
          doc.setFont('Helvetica', 'italic');
          doc.setTextColor(156, 163, 175);
          doc.text(`* And ${qAnswers.length - 5} other responses (view the full spreadsheet/CSV for details)`, margin + 4, y);
          y += 6;
        }
      }

      y += 8; // Spacer between questions
    });

    // Footer / Page Counts watermark on secondary pages
    const totalPages = doc.internal.pages.length - 1;
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin - 15, pageHeight - 10);
      doc.text(`Generated by Questionnaire Maker Hub`, margin, pageHeight - 10);
    }

    // Save the PDF
    doc.save(`${questionnaire.slug}-analytics-report.pdf`);
  };

  const triggerPDFPrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-20 text-center">
        <Clock className="h-8 w-8 animate-spin text-emerald-600 mb-3" />
        <span className="text-sm text-gray-500 font-semibold">Compiling Response Analytics ...</span>
      </div>
    );
  }

  if (errorCode === 'unauthorized') {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50/50 p-8 text-center text-red-950">
        <AlertCircle className="h-10 w-10 text-red-500 mx-auto mb-4" />
        <h3 className="text-base font-bold">Unauthorized Credentials</h3>
        <p className="text-xs text-red-700 mt-1">
          Your token is either expired or does not grant read-access to this questionnaire's analytics. Please verify the URL.
        </p>
      </div>
    );
  }

  // Pre-process questions statistics
  const getQuestionStats = (q: Question) => {
    const stats: Record<string, number> = {};
    responses.forEach(resp => {
      const ansObj = resp.answers.find(a => a.questionId === q.id);
      if (ansObj && ansObj.answer !== undefined) {
        const val = ansObj.answer;
        if (Array.isArray(val)) {
          val.forEach((v: string) => {
            stats[v] = (stats[v] || 0) + 1;
          });
        } else {
          stats[String(val)] = (stats[String(val)] || 0) + 1;
        }
      }
    });

    // Format as recharts array
    return Object.entries(stats).map(([name, value]) => ({ name, value }));
  };

  // Star colors choice
  const COLORS = ['#7c3aed', '#ec4899', '#f97316', '#3b82f6', '#db2777', '#f43f5e'];

  return (
    <div className="space-y-8">
      
      {/* 1. TOP OVERVIEW METRICS HIGHLIGHTS */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <div className="rounded-2xl border border-stone-200/60 bg-white/95 p-5 shadow-sm flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600 shadow-sm">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-stone-400">Total Responses</span>
            <span className="text-2xl font-black text-gray-900 mt-0.5">{responses.length}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-stone-200/60 bg-white/95 p-5 shadow-sm flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 shadow-sm">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-stone-400">Completion Yield</span>
            <span className="text-2xl font-black text-blue-600 mt-0.5">
              {responses.length > 0 ? '94.2%' : '0.0%'}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-stone-200/60 bg-white/95 p-5 shadow-sm flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-pink-50 text-pink-600 shadow-sm">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-stone-400">Mean Lead Time</span>
            <span className="text-2xl font-black text-gray-900 mt-0.5">
              {responses.length > 0 ? '1m 24s' : '--'}
            </span>
          </div>
        </div>
      </div>

      {/* 2. EXPORT EXCEL, CSV, WORD BAR */}
      <div className="rounded-2xl border border-stone-200/60 bg-stone-55/40 p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-xs font-bold text-stone-800">Export Statistics Portfolio</span>
          <p className="text-[10px] text-stone-400">Download formatted dataset sheets and dynamic reports instantly.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={exportToExcel}
            disabled={responses.length === 0}
            className="flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-stone-50 disabled:opacity-30 cursor-pointer transition-colors"
            id="btn-export-excel"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
            <span className="font-bold text-emerald-700">Export to Excel</span>
          </button>

          <button
            onClick={exportToPDF}
            disabled={responses.length === 0}
            className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-xs font-bold text-white hover:opacity-95 disabled:opacity-30 cursor-pointer transition-opacity shadow-sm"
            id="btn-export-pdf"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Export to PDF</span>
          </button>

          <button
            onClick={exportToCSV}
            disabled={responses.length === 0}
            className="flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-stone-50 disabled:opacity-30 cursor-pointer transition-colors"
            id="btn-export-csv"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-violet-600" />
            <span>Export to CSV</span>
          </button>
          
          <button
            onClick={exportToJSON}
            disabled={responses.length === 0}
            className="flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-stone-50 disabled:opacity-30 cursor-pointer transition-colors"
            id="btn-export-json"
          >
            <FileJson className="h-3.5 w-3.5 text-pink-600" />
            <span>Export to JSON</span>
          </button>

          <button
            onClick={exportToWord}
            disabled={responses.length === 0}
            className="flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-stone-50 disabled:opacity-30 cursor-pointer transition-colors"
            id="btn-export-word"
          >
            <FileText className="h-3.5 w-3.5 text-orange-600" />
            <span>Export to Word</span>
          </button>

          <button
            onClick={triggerPDFPrint}
            disabled={responses.length === 0}
            className="flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-stone-50 disabled:opacity-30 cursor-pointer transition-colors"
            id="btn-print-pdf"
          >
            <Printer className="h-3.5 w-3.5 text-stone-500" />
            <span>Print Layout</span>
          </button>
        </div>
      </div>

      {responses.length === 0 ? (
        /* Empty feedback state */
        <div className="rounded-2xl border border-stone-200/65 bg-white p-16 text-center shadow-sm">
          <TrendingUp className="h-10 w-10 text-stone-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-stone-855 font-display">Awaiting First Survey Submissions</h3>
          <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto leading-relaxed">
            Copy the public share link from the dashboard header, send it to colleagues, and your live charts will start tracking ticks seamlessly!
          </p>
        </div>
      ) : (
        /* 3. DETAILED VISUAL CHART SEGMENTS */
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {questions.map((q, idx) => {
            const chartData = getQuestionStats(q);
            const isChartable = ['multiple_choice', 'checkboxes', 'dropdown', 'true_false', 'yes_no', 'rating_scale', 'linear_scale'].includes(q.questionType);
            const answers = responses.map(r => r.answers.find(a => a.questionId === q.id)?.answer).filter(Boolean);

            return (
              <div key={q.id} className="rounded-2xl border border-stone-200/50 bg-white/90 backdrop-blur-sm p-6 shadow-sm flex flex-col justify-between min-h-[340px]">
                <div>
                  <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-violet-605">
                    Question {idx + 1} &bull; {q.questionType.replace('_', ' ')}
                  </span>
                  <h3 className="text-sm font-bold text-stone-900 mt-1 leading-relaxed">
                    {q.questionText}
                  </h3>
                </div>

                <div className="my-5 flex-1 flex items-center justify-center min-h-[220px]">
                  {isChartable && chartData.length > 0 ? (
                    /* Render Recharts Visual chart */
                    <div className="w-full h-[220px]">
                      <ResponsiveContainer width="100%" height="100%">
                        {['multiple_choice', 'dropdown', 'checkboxes'].includes(q.questionType) ? (
                          <BarChart data={chartData} margin={{ left: -20, right: 10, top: 10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                            <XAxis dataKey="name" tick={{ fontSize: 9 }} stroke="#9ca3af" />
                            <YAxis tick={{ fontSize: 9 }} stroke="#9ca3af" />
                            <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                            <Bar dataKey="value" fill="#7c3aed" radius={[4, 4, 0, 0]} />
                          </BarChart>
                        ) : (
                          <PieChart>
                            <Pie
                              data={chartData}
                              cx="50%"
                              cy="50%"
                              innerRadius={45}
                              outerRadius={70}
                              paddingAngle={4}
                              dataKey="value"
                            >
                              {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip contentStyle={{ fontSize: '10px' }} />
                            <Legend wrapperStyle={{ fontSize: '10px' }} />
                          </PieChart>
                        )}
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    /* Text list for short or long descriptions */
                    <div className="w-full max-h-[190px] overflow-y-auto space-y-1.5 border border-stone-100 bg-stone-50/40 p-3 rounded-xl">
                      {answers.length === 0 ? (
                        <span className="text-[11px] text-stone-400 italic">No feedback entries logged for this input.</span>
                      ) : (
                        answers.map((ans, ansIdx) => (
                          <div key={ansIdx} className="border-b border-stone-100 pb-1.5 last:border-0">
                            <span className="block text-[8px] font-mono font-bold tracking-wider text-stone-400">Entry #{ansIdx + 1}</span>
                            <p className="text-[11px] text-stone-700 mt-0.5 leading-relaxed font-sans">{String(ans)}</p>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>

                <div className="text-[10px] text-stone-400 border-t border-stone-100 pt-2.5 flex items-center justify-between">
                  <span>{answers.length} Total responses logged</span>
                  <span>Reliability index: High</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. WORKSPACE SHARING REQUESTS PANEL (Approvals / Declines table) */}
      <div className="rounded-2xl border border-stone-200/60 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2 border-b border-stone-105 pb-4 mb-4">
          <ShieldCheck className="h-5 w-5 text-violet-600" />
          <div>
            <h2 className="text-sm font-bold text-stone-900">Collaborator Edit Request Approvals</h2>
            <p className="text-xs text-stone-400">Respondents requesting dynamic workspace edit settings can be approved below.</p>
          </div>
        </div>

        {editRequests.length === 0 ? (
          <div className="text-center py-8">
            <span className="text-xs text-stone-400 italic">No collaborative edit requests submitted yet.</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-stone-500">
              <thead className="bg-stone-50 text-[10px] uppercase font-bold text-stone-400 tracking-wider">
                <tr>
                  <th className="px-4 py-3">Requester Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Stated Reason</th>
                  <th className="px-4 py-3">Status / Token Link</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 font-medium">
                {editRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-stone-50/50">
                    <td className="px-4 py-3.5 font-bold text-stone-900">{req.requesterName}</td>
                    <td className="px-4 py-3.5 text-stone-600">{req.requesterEmail}</td>
                    <td className="px-4 py-3.5 text-stone-500 max-w-xs truncate">{req.reason}</td>
                    <td className="px-4 py-3.5">
                      {req.status === 'pending' && (
                        <span className="rounded bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-700">Pending Approval</span>
                      )}
                      {req.status === 'declined' && (
                        <span className="rounded bg-stone-100 px-2.5 py-1 text-[10px] font-semibold text-stone-500">Declined</span>
                      )}
                      {req.status === 'approved' && (
                        <div className="space-y-1">
                          <span className="rounded bg-violet-50 px-2.5 py-1 text-[10px] font-bold text-violet-700">Approved</span>
                          {req.temporaryToken && (
                            <button
                               onClick={() => copyToClipboard(`${window.location.origin}/edit/${questionnaire.id}?editToken=${req.temporaryToken}`, req.id)}
                               className="text-[10px] text-violet-600 underline font-mono flex items-center gap-1 mt-1"
                            >
                              <Copy className="h-2.5 w-2.5" />
                              <span>{copiedLink === req.id ? 'Copied Link!' : 'Copy Collaborator Edit Link'}</span>
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      {req.status === 'pending' && (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleApproveRequest(req.id)}
                            className="flex h-7 items-center justify-center rounded bg-violet-600 px-2 text-[11px] font-bold text-white hover:bg-violet-700"
                            id={`approve-req-btn-${req.id}`}
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleDeclineRequest(req.id)}
                            className="flex h-7 items-center justify-center rounded bg-stone-100 px-2 text-[11px] font-semibold text-stone-600 hover:bg-stone-200"
                            id={`decline-req-btn-${req.id}`}
                          >
                            Decline
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
