import React from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, Save } from 'lucide-react';
import type { AuditIssue, EditorSectionId, FormCDocument } from '../../types/formC';
import { EDITOR_SECTIONS } from '../../data/defaultSpecimen';
import {
  FormCSection,
  HistorySection,
  NotesSection,
  ProductsSection,
} from './EditorSectionsA';
import {
  ConditionsSection,
  NonFormCSection,
  OtherConditionsSection,
} from './EditorSectionsB';

interface EditorPaneProps {
  doc: FormCDocument;
  activeSection: EditorSectionId;
  issues: AuditIssue[];
  onSelectSection: (section: EditorSectionId, page: number) => void;
  updateDoc: (patch: Partial<FormCDocument>) => void;
  onSaveDraft: () => void;
  onResetSpecimen: () => void;
}

export const EditorPane: React.FC<EditorPaneProps> = ({
  doc,
  activeSection,
  issues,
  onSelectSection,
  updateDoc,
  onSaveDraft,
  onResetSpecimen,
}) => {
  const currentIndex = EDITOR_SECTIONS.findIndex((s) => s.id === activeSection);
  const currentMeta = EDITOR_SECTIONS[currentIndex] ?? EDITOR_SECTIONS[0];

  const errorCountBySection = (sectionId: EditorSectionId) =>
    issues.filter((i) => i.section === sectionId && i.severity === 'error').length;

  const renderSection = () => {
    switch (activeSection) {
      case 'form-c':
        return <FormCSection doc={doc} updateDoc={updateDoc} />;
      case 'notes':
        return <NotesSection doc={doc} updateDoc={updateDoc} />;
      case 'products':
        return <ProductsSection doc={doc} updateDoc={updateDoc} />;
      case 'history':
        return <HistorySection doc={doc} updateDoc={updateDoc} />;
      case 'non-form-c':
        return <NonFormCSection doc={doc} updateDoc={updateDoc} />;
      case 'conditions':
        return <ConditionsSection doc={doc} updateDoc={updateDoc} />;
      case 'other-conditions':
        return <OtherConditionsSection doc={doc} updateDoc={updateDoc} />;
      default:
        return <FormCSection doc={doc} updateDoc={updateDoc} />;
    }
  };

  return (
    <section
      aria-label="Form C detailed editor"
      className="flex h-full min-h-0 flex-col border-r border-slate-200 bg-white"
    >
      {/* Section Tabs Strip */}
      <div className="border-b border-slate-200 bg-slate-50 px-3 pt-2.5 pb-2">
        <div
          role="tablist"
          aria-label="PDF Page Sections"
          className="studio-scroll flex items-center gap-1 overflow-x-auto pb-1"
        >
          {EDITOR_SECTIONS.map((sec) => {
            const active = sec.id === activeSection;
            const errCount = errorCountBySection(sec.id);
            return (
              <button
                key={sec.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onSelectSection(sec.id, sec.page)}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#0F172A] text-white'
                    : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                }`}
              >
                <span className="font-mono text-[11px] opacity-75">{sec.page}.</span>
                <span>{sec.shortLabel}</span>
                {errCount > 0 && (
                  <span
                    className={`font-mono text-[10px] font-semibold tabular-nums ${
                      active ? 'text-red-300' : 'text-red-600'
                    }`}
                  >
                    ({errCount})
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-1.5 flex items-center justify-between gap-2 px-1">
          <div className="min-w-0">
            <h2 className="truncate font-display text-sm font-semibold text-slate-900">
              Page {currentMeta.page}: {currentMeta.label}
            </h2>
            <p className="truncate text-xs text-slate-500">{currentMeta.description}</p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onResetSpecimen}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-300 bg-white px-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
              title="Reset all fields back to original attached specimen"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
            <button
              type="button"
              onClick={onSaveDraft}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-[#2563EB] bg-white px-2.5 text-xs font-medium text-[#2563EB] hover:bg-blue-50 whitespace-nowrap shrink-0"
            >
              <Save className="h-3.5 w-3.5" />
              Save Draft
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable Form Content */}
      <div className="studio-scroll flex-1 overflow-y-auto px-5 py-5">{renderSection()}</div>

      {/* Bottom Step Navigation */}
      <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-3">
        <button
          type="button"
          disabled={currentIndex <= 0}
          onClick={() => {
            const prev = EDITOR_SECTIONS[currentIndex - 1];
            if (prev) onSelectSection(prev.id, prev.page);
          }}
          className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap shrink-0"
        >
          <ChevronLeft className="h-4 w-4" />
          Previous Page
        </button>

        <span className="font-mono text-xs text-slate-500 tabular-nums">
          Section {currentIndex + 1} of {EDITOR_SECTIONS.length}
        </span>

        <button
          type="button"
          disabled={currentIndex >= EDITOR_SECTIONS.length - 1}
          onClick={() => {
            const next = EDITOR_SECTIONS[currentIndex + 1];
            if (next) onSelectSection(next.id, next.page);
          }}
          className="inline-flex h-8 items-center gap-1 rounded-md bg-[#0F172A] px-3 text-xs font-medium text-white hover:bg-[#1E293B] disabled:opacity-40 whitespace-nowrap shrink-0"
        >
          Next Page
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
};
