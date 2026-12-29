import React, { useState } from 'react';
import { Copy, FileUp, FolderOpen, Plus, Trash2 } from 'lucide-react';
import type { SavedDraft } from '../types/formC';

interface DraftsViewProps {
  drafts: SavedDraft[];
  onSaveNewDraft: (name: string) => void;
  onLoadDraft: (draft: SavedDraft) => void;
  onDuplicateDraft: (draft: SavedDraft) => void;
  onDeleteDraft: (id: string) => void;
  onResetOriginal: () => void;
  onImportJson: (file: File) => void;
}

export const DraftsView: React.FC<DraftsViewProps> = ({
  drafts,
  onSaveNewDraft,
  onLoadDraft,
  onDuplicateDraft,
  onDeleteDraft,
  onResetOriginal,
  onImportJson,
}) => {
  const [draftName, setDraftName] = useState('');
  const [search, setSearch] = useState('');
  const fileRef = React.useRef<HTMLInputElement>(null);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftName.trim();
    if (!cleaned) return;
    onSaveNewDraft(cleaned);
    setDraftName('');
  };

  const filtered = drafts.filter((d) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      d.name.toLowerCase().includes(q) ||
      d.data.licenseeName.toLowerCase().includes(q) ||
      d.data.licenseNumber.toLowerCase().includes(q)
    );
  });

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-900">Saved Drafts</h1>
          <p className="mt-1 text-sm text-slate-600">
            Store client Form C drafts in your browser to catch mistakes and revise anytime.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onImportJson(f);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <FileUp className="h-4 w-4" />
            Import JSON
          </button>
          <button
            type="button"
            onClick={onResetOriginal}
            className="inline-flex h-9 items-center rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            Load Original Specimen
          </button>
        </div>
      </div>

      {/* Save Current Form as Named Draft */}
      <form
        onSubmit={handleCreate}
        className="mb-6 flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <label htmlFor="new-draft-name" className="mb-1.5 block text-xs font-medium text-slate-700">
            Save Current Editor State as Draft
          </label>
          <input
            id="new-draft-name"
            type="text"
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            placeholder="e.g. M/S AAROGYA — Corrected Address v2"
            className="h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={!draftName.trim()}
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-[#2563EB] px-4 text-sm font-medium text-white hover:bg-[#1D4ED8] disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          Save Named Draft
        </button>
      </form>

      {/* Search & Drafts Table */}
      <div className="mb-3 flex items-center justify-between gap-4">
        <input
          type="search"
          aria-label="Search saved drafts"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter by draft name, business, or license number..."
          className="h-9 w-full max-w-sm rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
        />
        <span className="text-xs text-slate-500 tabular-nums whitespace-nowrap shrink-0">
          {filtered.length} draft{filtered.length === 1 ? '' : 's'}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-800">No matching drafts found</p>
          <p className="mt-1 text-xs text-slate-500">
            Save your current editor form above or clear the search filter.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="px-4 py-3">Draft Name</th>
                <th className="px-4 py-3">Licensee</th>
                <th className="px-4 py-3">License Number</th>
                <th className="px-4 py-3">Last Updated</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filtered.map((draft) => (
                <tr key={draft.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-medium text-slate-900">{draft.name}</td>
                  <td className="px-4 py-3 text-slate-700">{draft.data.licenseeName || '—'}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-700 tabular-nums">
                    {draft.data.licenseNumber || '—'}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500 tabular-nums">
                    {new Date(draft.updatedAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onLoadDraft(draft)}
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-800 hover:bg-slate-100 whitespace-nowrap shrink-0"
                      >
                        <FolderOpen className="h-3.5 w-3.5" />
                        Open
                      </button>
                      <button
                        type="button"
                        aria-label={`Duplicate ${draft.name}`}
                        onClick={() => onDuplicateDraft(draft)}
                        className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${draft.name}`}
                        onClick={() => onDeleteDraft(draft.id)}
                        className="flex h-8 w-8 items-center justify-center rounded-md border border-red-200 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
};
