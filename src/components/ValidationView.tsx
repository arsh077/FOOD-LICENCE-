import React from 'react';
import { AlertCircle, AlertTriangle, ArrowRight, CheckCircle2 } from 'lucide-react';
import type { AuditIssue, EditorSectionId, FormCDocument } from '../types/formC';

interface ValidationViewProps {
  doc: FormCDocument;
  issues: AuditIssue[];
  onJumpToIssue: (section: EditorSectionId, page: number, fieldId: string) => void;
}

export const ValidationView: React.FC<ValidationViewProps> = ({
  doc,
  issues,
  onJumpToIssue,
}) => {
  const errorCount = issues.filter((i) => i.severity === 'error').length;
  const warningCount = issues.filter((i) => i.severity === 'warning').length;

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-6 border-b border-slate-200 pb-5">
        <h1 className="font-display text-2xl font-semibold text-slate-900">
          Proofreading Checklist
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Automatic audit across all 7 pages of {doc.licenseeName || 'current draft'} to catch
          typos, invalid numbers, and date mismatches before exporting PDF.
        </p>
      </div>

      {/* Summary Metrics Strip */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white px-4 py-3.5">
          <div className="text-xs font-medium text-slate-500">Critical Errors</div>
          <div
            className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${
              errorCount > 0 ? 'text-red-600' : 'text-emerald-700'
            }`}
          >
            {errorCount}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white px-4 py-3.5">
          <div className="text-xs font-medium text-slate-500">Warnings</div>
          <div
            className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${
              warningCount > 0 ? 'text-amber-600' : 'text-slate-900'
            }`}
          >
            {warningCount}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white px-4 py-3.5">
          <div className="text-xs font-medium text-slate-500">Pages Audited</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">7</div>
        </div>
      </div>

      {issues.length === 0 ? (
        <div className="flex flex-col items-center rounded-lg border border-emerald-200 bg-emerald-50/70 px-6 py-10 text-center">
          <CheckCircle2 className="h-9 w-9 text-emerald-700" />
          <h2 className="mt-3 font-display text-base font-semibold text-slate-900">
            All automated checks passed
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-600">
            License number length, dates, PIN codes, PAN format, mobile numbers, emails, and
            annexure rows look consistent across all 7 pages.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
          {issues.map((issue) => (
            <div
              key={issue.id}
              className="flex flex-col justify-between gap-3 px-4 py-3.5 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3">
                {issue.severity === 'error' ? (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                )}
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-slate-900">
                    <span>{issue.fieldLabel}</span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-xs font-normal text-slate-500">Page {issue.page}</span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        issue.severity === 'error' ? 'text-red-700' : 'text-amber-700'
                      }`}
                    >
                      {issue.severity === 'error' ? 'Error' : 'Warning'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600">{issue.message}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onJumpToIssue(issue.section, issue.page, issue.fieldId)}
                className="inline-flex h-8 items-center gap-1 self-start rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-800 hover:bg-slate-50 sm:self-center whitespace-nowrap shrink-0"
              >
                Fix Field
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </main>
  );
};
