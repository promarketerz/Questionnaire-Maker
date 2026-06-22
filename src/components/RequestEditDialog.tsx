/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShieldAlert, Send, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

interface RequestEditDialogProps {
  questionnaireId: string;
  onClosed: () => void;
}

export default function RequestEditDialog({ questionnaireId, onClosed }: RequestEditDialogProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSendRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !reason.trim()) {
      setErrorBanner('All fields are required.');
      return;
    }
    setLoading(true);
    setErrorBanner('');

    try {
      const resp = await fetch(`/api/questionnaires/${questionnaireId}/edit-requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requesterName: name,
          requesterEmail: email,
          reason: reason
        })
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Request failure');
      }
      setSuccess(true);
    } catch (err: any) {
      setErrorBanner(err.message || 'System failure logging request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-xl max-w-md mx-auto space-y-4">
      
      <div className="flex items-center gap-3 border-b border-gray-50 pb-3 mb-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
          <ShieldAlert className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-gray-900">Request Form Editing Rights</h2>
          <p className="text-[10px] text-gray-400">Ask the questionnaire owner for a temporary admin token.</p>
        </div>
      </div>

      {success ? (
        <div className="space-y-4 text-center py-4">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-fuchsia-50 text-fuchsia-600">
            <CheckCircle className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-gray-900">Collaboration Request Logged!</h3>
            <p className="text-[11px] text-gray-500 mt-1">
              Your credentials are saved. When the owner reviews and approves your request, they will share a transient token link.
            </p>
          </div>
          <button
            onClick={onClosed}
            className="w-full rounded-lg bg-stone-900 py-2 text-xs font-bold text-white hover:bg-black cursor-pointer"
          >
            Close Window
          </button>
        </div>
      ) : (
        <form onSubmit={handleSendRequest} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-500">Your Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Robin Banks"
              className="mt-1 block w-full rounded-lg border border-stone-250 px-3 py-1.5 text-xs text-gray-800 outline-none focus:border-violet-500"
              id="req-name-input"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-500">Your Contact Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. robin@agency.com"
              className="mt-1 block w-full rounded-lg border border-stone-250 px-3 py-1.5 text-xs text-gray-800 outline-none focus:border-violet-500"
              id="req-email-input"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-500">Why do you require edit access?</label>
            <textarea
              required
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Describe what segments you need to append or reword..."
              className="mt-1 block w-full rounded-lg border border-stone-250 px-3 py-1.5 text-xs text-gray-800 outline-none focus:border-violet-500"
              id="req-reason-input"
            />
          </div>

          {errorBanner && (
            <div className="flex items-center gap-1.5 rounded-lg bg-red-50 p-3 text-[11px] font-medium text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
              <span>{errorBanner}</span>
            </div>
          )}

          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={onClosed}
              className="flex-1 rounded-xl border border-stone-150 py-2.5 text-xs font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 py-2.5 text-xs font-bold text-white hover:opacity-95 cursor-pointer"
              id="req-submit-btn"
            >
              {loading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <>
                  <Send className="h-3 w-3" />
                  <span>Send Request</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}

    </div>
  );
}
