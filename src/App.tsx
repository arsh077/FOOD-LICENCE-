import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import type {
  EditorSectionId,
  FormCDocument,
  SavedDraft,
  WorkspaceTab,
} from './types/formC';
import { EDITOR_SECTIONS, createDefaultSpecimen } from './data/defaultSpecimen';
import { createId, runFormAudit, sanitizeDraftData } from './utils/formCUtils';
import { EditorPane } from './components/editor/EditorPane';
import { PreviewPane } from './components/preview/PreviewPane';
import { AllDocumentPages } from './components/preview/DocumentPages';
import { DraftsView } from './components/DraftsView';
import { ValidationView } from './components/ValidationView';

const ACTIVE_DOC_STORAGE_KEY = 'trademarkapply_fssai_active_v1';
const SAVED_DRAFTS_STORAGE_KEY = 'trademarkapply_fssai_drafts_v1';

function loadInitialDoc(): FormCDocument {
  try {
    const raw = localStorage.getItem(ACTIVE_DOC_STORAGE_KEY);
    if (raw) {
      return sanitizeDraftData(JSON.parse(raw));
    }
  } catch {
    // Fallback to clean default specimen
  }
  return createDefaultSpecimen();
}

function loadInitialDrafts(): SavedDraft[] {
  try {
    const raw = localStorage.getItem(SAVED_DRAFTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((d) => ({
          id: String(d.id || createId('draft')),
          name: String(d.name || 'Untitled Draft'),
          updatedAt: String(d.updatedAt || new Date().toISOString()),
          data: sanitizeDraftData(d.data),
        }));
      }
    }
  } catch {
    // Fallback to seeded specimen draft
  }
  return [
    {
      id: 'seed-aarogya',
      name: 'M/S AAROGYA — Original Specimen',
      updatedAt: new Date().toISOString(),
      data: createDefaultSpecimen(),
    },
  ];
}

export default function App() {
  const [doc, setDoc] = useState<FormCDocument>(loadInitialDoc);
  const [drafts, setDrafts] = useState<SavedDraft[]>(loadInitialDrafts);
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('editor');
  const [activeSection, setActiveSection] = useState<EditorSectionId>('form-c');
  const [activePage, setActivePage] = useState<number>(1);
  const [mobilePane, setMobilePane] = useState<'form' | 'preview'>('form');
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [toast, setToast] = useState<{ message: string; tone: 'success' | 'error' } | null>(null);
  const [pendingFocusId, setPendingFocusId] = useState<string | null>(null);

  const issues = useMemo(() => runFormAudit(doc), [doc]);
  const errorCount = issues.filter((i) => i.severity === 'error').length;

  useEffect(() => {
    try {
      localStorage.setItem(ACTIVE_DOC_STORAGE_KEY, JSON.stringify(doc));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [doc]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_DRAFTS_STORAGE_KEY, JSON.stringify(drafts));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [drafts]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!pendingFocusId || workspaceTab !== 'editor') return;
    const timer = setTimeout(() => {
      const el = document.getElementById(pendingFocusId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if ('focus' in el && typeof (el as HTMLElement).focus === 'function') {
          (el as HTMLElement).focus();
        }
      }
      setPendingFocusId(null);
    }, 80);
    return () => clearTimeout(timer);
  }, [pendingFocusId, workspaceTab, activeSection]);

  const showToast = (message: string, tone: 'success' | 'error' = 'success') => {
    setToast({ message, tone });
  };

  const updateDoc = (patch: Partial<FormCDocument>) => {
    setDoc((prev) => ({ ...prev, ...patch }));
  };

  const handleSelectSection = (section: EditorSectionId, page: number) => {
    setActiveSection(section);
    setActivePage(page);
  };

  const handleChangePreviewPage = (page: number) => {
    setActivePage(page);
    const matching = EDITOR_SECTIONS.find((s) => s.page === page);
    if (matching) setActiveSection(matching.id);
  };

  const handleSaveDraft = (customName?: string) => {
    const label =
      customName?.trim() ||
      `${doc.licenseeName.trim() || 'Draft'} — ${doc.licenseNumber.trim() || 'Unnumbered'}`;
    const nextDraft: SavedDraft = {
      id: createId('draft'),
      name: label,
      updatedAt: new Date().toISOString(),
      data: structuredClone(doc),
    };
    setDrafts((prev) => [nextDraft, ...prev]);
    showToast(`Saved draft "${label}".`);
  };

  const handleLoadDraft = (draft: SavedDraft) => {
    setDoc(sanitizeDraftData(draft.data));
    setWorkspaceTab('editor');
    showToast(`Loaded "${draft.name}".`);
  };

  const handleDuplicateDraft = (draft: SavedDraft) => {
    const copy: SavedDraft = {
      id: createId('draft'),
      name: `${draft.name} (Copy)`,
      updatedAt: new Date().toISOString(),
      data: structuredClone(draft.data),
    };
    setDrafts((prev) => [copy, ...prev]);
    showToast(`Duplicated "${draft.name}".`);
  };

  const handleDeleteDraft = (id: string) => {
    setDrafts((prev) => prev.filter((d) => d.id !== id));
    showToast('Draft deleted.');
  };

  const handleResetSpecimen = () => {
    setDoc(createDefaultSpecimen());
    setActiveSection('form-c');
    setActivePage(1);
    setWorkspaceTab('editor');
    showToast('Reset all fields to the original specimen.');
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeName = (doc.licenseNumber || 'specimen').replace(/[^a-zA-Z0-9_-]/g, '');
    link.href = url;
    link.download = `fssai-form-c-specimen-${safeName}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Draft JSON downloaded.');
  };

  const handleImportJson = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      setDoc(sanitizeDraftData(parsed));
      setWorkspaceTab('editor');
      showToast(`Imported "${file.name}".`);
    } catch {
      showToast('Invalid JSON file. Please import an exported draft JSON.', 'error');
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleDownloadPdf = async () => {
    if (isExportingPdf) return;
    setIsExportingPdf(true);
    try {
      const response = await fetch('/api/export-pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(doc),
      });

      if (!response.ok) {
        throw new Error(`Export failed with HTTP ${response.status}`);
      }

      const blob = await response.blob();
      const safeNo = (doc.licenseNumber || 'draft').replace(/[^a-zA-Z0-9_-]/g, '');
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `fssai-form-c-specimen-${safeNo || 'draft'}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      showToast('7-page selectable vector PDF downloaded.');
    } catch {
      showToast('Vector PDF download failed. You can also use Print -> Save as PDF.', 'error');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleJumpToIssue = (section: EditorSectionId, page: number, fieldId: string) => {
    setActiveSection(section);
    setActivePage(page);
    setWorkspaceTab('editor');
    setMobilePane('form');
    setPendingFocusId(fieldId);
  };

  return (
    <>
      <div id="app-shell" className="flex h-screen flex-col overflow-hidden bg-[#F1F5F9]">
        {/* Top Bar Contract: 3 zones, single row, dark navy Legal SaaS theme */}
        <header className="flex h-14 shrink-0 items-center justify-between gap-8 border-b border-slate-800 bg-[#0F172A] px-5 text-white">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setWorkspaceTab('editor')}
            className="font-display text-base font-semibold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            Trademarkapply
          </button>

          {/* Zone 2: Primary Navigation */}
          <nav
            aria-label="Primary workspace navigation"
            className="hidden items-center gap-6 text-sm font-medium md:flex"
          >
            <button
              type="button"
              onClick={() => setWorkspaceTab('editor')}
              className={`border-b-2 py-1 whitespace-nowrap shrink-0 transition-colors ${
                workspaceTab === 'editor'
                  ? 'border-[#3B82F6] text-white'
                  : 'border-transparent text-slate-300 hover:text-white'
              }`}
            >
              Editor
            </button>
            <button
              type="button"
              onClick={() => setWorkspaceTab('preview')}
              className={`border-b-2 py-1 whitespace-nowrap shrink-0 transition-colors ${
                workspaceTab === 'preview'
                  ? 'border-[#3B82F6] text-white'
                  : 'border-transparent text-slate-300 hover:text-white'
              }`}
            >
              Preview
            </button>
            <button
              type="button"
              onClick={() => setWorkspaceTab('drafts')}
              className={`border-b-2 py-1 whitespace-nowrap shrink-0 transition-colors ${
                workspaceTab === 'drafts'
                  ? 'border-[#3B82F6] text-white'
                  : 'border-transparent text-slate-300 hover:text-white'
              }`}
            >
              Saved Drafts
            </button>
            <button
              type="button"
              onClick={() => setWorkspaceTab('validation')}
              className={`border-b-2 py-1 whitespace-nowrap shrink-0 transition-colors ${
                workspaceTab === 'validation'
                  ? 'border-[#3B82F6] text-white'
                  : 'border-transparent text-slate-300 hover:text-white'
              }`}
            >
              Validation{errorCount > 0 ? ` (${errorCount})` : ''}
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isExportingPdf}
            className="rounded-md bg-[#2563EB] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {isExportingPdf ? 'Generating...' : 'Export PDF'}
          </button>
        </header>

        {/* Mobile Nav Row */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2 md:hidden">
          <div className="flex items-center gap-1 overflow-x-auto">
            {(
              [
                ['editor', 'Editor'],
                ['drafts', 'Drafts'],
                ['validation', `Audit${errorCount > 0 ? ` (${errorCount})` : ''}`],
              ] as const
            ).map(([tab, label]) => (
              <button
                key={tab}
                type="button"
                onClick={() => setWorkspaceTab(tab)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                  workspaceTab === tab ? 'bg-[#0F172A] text-white' : 'text-slate-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          {workspaceTab === 'editor' && (
            <div className="flex items-center rounded-md bg-slate-100 p-0.5">
              <button
                type="button"
                onClick={() => setMobilePane('form')}
                className={`rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                  mobilePane === 'form' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Form
              </button>
              <button
                type="button"
                onClick={() => setMobilePane('preview')}
                className={`rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                  mobilePane === 'preview' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                PDF
              </button>
            </div>
          )}
        </div>

        {/* Main Workspace Content */}
        <div className="min-h-0 flex-1 overflow-hidden">
          {workspaceTab === 'editor' && (
            <div className="grid h-full min-h-0 grid-cols-1 lg:grid-cols-[minmax(500px,47%)_1fr]">
              <div className={`min-h-0 ${mobilePane === 'preview' ? 'hidden lg:block' : 'block'}`}>
                <EditorPane
                  doc={doc}
                  activeSection={activeSection}
                  issues={issues}
                  onSelectSection={handleSelectSection}
                  updateDoc={updateDoc}
                  onSaveDraft={() => handleSaveDraft()}
                  onResetSpecimen={handleResetSpecimen}
                />
              </div>
              <div className={`min-h-0 ${mobilePane === 'form' ? 'hidden lg:block' : 'block'}`}>
                <PreviewPane
                  doc={doc}
                  activePage={activePage}
                  onChangePage={handleChangePreviewPage}
                  onPrintPdf={handlePrintPdf}
                  onDownloadPdf={handleDownloadPdf}
                  isExportingPdf={isExportingPdf}
                  onExportJson={handleExportJson}
                  onImportJson={handleImportJson}
                />
              </div>
            </div>
          )}

          {workspaceTab === 'preview' && (
            <div className="h-full min-h-0">
              <PreviewPane
                doc={doc}
                activePage={activePage}
                onChangePage={handleChangePreviewPage}
                onPrintPdf={handlePrintPdf}
                onDownloadPdf={handleDownloadPdf}
                isExportingPdf={isExportingPdf}
                onExportJson={handleExportJson}
                onImportJson={handleImportJson}
              />
            </div>
          )}

          {workspaceTab === 'drafts' && (
            <div className="studio-scroll h-full overflow-y-auto">
              <DraftsView
                drafts={drafts}
                onSaveNewDraft={(name) => handleSaveDraft(name)}
                onLoadDraft={handleLoadDraft}
                onDuplicateDraft={handleDuplicateDraft}
                onDeleteDraft={handleDeleteDraft}
                onResetOriginal={handleResetSpecimen}
                onImportJson={handleImportJson}
              />
            </div>
          )}

          {workspaceTab === 'validation' && (
            <div className="studio-scroll h-full overflow-y-auto">
              <ValidationView doc={doc} issues={issues} onJumpToIssue={handleJumpToIssue} />
            </div>
          )}
        </div>

        {/* Toast Notification */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className={`fixed right-5 bottom-5 z-50 flex items-center gap-2.5 rounded-lg border px-4 py-2.5 text-sm font-medium shadow-md ${
              toast.tone === 'error'
                ? 'border-red-200 bg-red-50 text-red-800'
                : 'border-slate-200 bg-[#0F172A] text-white'
            }`}
          >
            {toast.tone === 'success' && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
            <span>{toast.message}</span>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => setToast(null)}
              className="ml-1 opacity-75 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Dedicated Vector Print Root for crisp window.print() PDF output */}
      <div id="print-root" aria-hidden="true">
        <AllDocumentPages doc={doc} />
      </div>
    </>
  );
}
