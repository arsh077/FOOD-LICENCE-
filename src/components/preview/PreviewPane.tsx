import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileDown,
  Loader2,
  Printer,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { FormCDocument } from '../../types/formC';
import { DocumentPageRenderer } from './DocumentPages';

interface PreviewPaneProps {
  doc: FormCDocument;
  activePage: number;
  onChangePage: (page: number) => void;
  onPrintPdf: () => void;
  onDownloadPdf: () => void;
  isExportingPdf: boolean;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
}

const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;

export const PreviewPane: React.FC<PreviewPaneProps> = ({
  doc,
  activePage,
  onChangePage,
  onPrintPdf,
  onDownloadPdf,
  isExportingPdf,
  onExportJson,
  onImportJson,
}) => {
  const [viewMode, setViewMode] = useState<'single' | 'all'>('single');
  const [zoomMode, setZoomMode] = useState<'fit' | number>('fit');
  const [containerWidth, setContainerWidth] = useState(660);
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => {
      setContainerWidth(Math.max(300, el.clientWidth - 48));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const computedScale =
    zoomMode === 'fit'
      ? Math.min(1, Math.max(0.36, containerWidth / A4_WIDTH_PX))
      : zoomMode;

  const zoomPercent = Math.round(computedScale * 100);

  const handleZoomIn = () => {
    const next = Math.min(1.25, Number((computedScale + 0.1).toFixed(2)));
    setZoomMode(next);
  };

  const handleZoomOut = () => {
    const next = Math.max(0.35, Number((computedScale - 0.1).toFixed(2)));
    setZoomMode(next);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportJson(file);
    }
    e.target.value = '';
  };

  const pagesToShow = viewMode === 'all' ? [1, 2, 3, 4, 5, 6, 7] : [activePage];

  return (
    <section
      aria-label="Live A4 specimen PDF preview"
      className="flex h-full min-h-0 flex-col bg-[#E2E8F0]"
    >
      {/* Preview Toolbar — single crisp row */}
      <div className="flex items-center justify-between gap-2 overflow-x-auto border-b border-slate-300 bg-white px-4 py-2">
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center rounded-md bg-slate-100 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('single')}
              className={`rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                viewMode === 'single'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Single
            </button>
            <button
              type="button"
              onClick={() => setViewMode('all')}
              className={`rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                viewMode === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All 7
            </button>
          </div>

          {viewMode === 'single' && (
            <div className="flex items-center gap-1 border-l border-slate-200 pl-2">
              <button
                type="button"
                aria-label="Previous page"
                disabled={activePage <= 1}
                onClick={() => onChangePage(Math.max(1, activePage - 1))}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="min-w-[46px] text-center font-mono text-xs font-medium text-slate-800 tabular-nums">
                {activePage} / 7
              </span>
              <button
                type="button"
                aria-label="Next page"
                disabled={activePage >= 7}
                onClick={() => onChangePage(Math.min(7, activePage + 1))}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          <div className="hidden items-center gap-1 border-l border-slate-200 pl-2 sm:flex">
            <button
              type="button"
              aria-label="Zoom out preview"
              onClick={handleZoomOut}
              className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoomMode('fit')}
              className="h-7 rounded-md border border-slate-200 px-2 font-mono text-xs text-slate-700 tabular-nums hover:bg-slate-50 whitespace-nowrap shrink-0"
              title="Reset zoom to fit panel"
            >
              {zoomPercent}%
            </button>
            <button
              type="button"
              aria-label="Zoom in preview"
              onClick={handleZoomIn}
              className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleFileChange}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="h-7 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            Import
          </button>
          <button
            type="button"
            onClick={onExportJson}
            className="flex h-7 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <FileDown className="h-3.5 w-3.5" />
            JSON
          </button>
          <button
            type="button"
            onClick={onPrintPdf}
            className="flex h-7 items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Printer className="h-3.5 w-3.5" />
            Print
          </button>
          <button
            type="button"
            onClick={onDownloadPdf}
            disabled={isExportingPdf}
            className="flex h-7 items-center gap-1 rounded-md border border-slate-800 bg-[#0F172A] px-2.5 text-xs font-medium text-white hover:bg-[#1E293B] disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {isExportingPdf ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            {isExportingPdf ? 'Saving...' : 'PDF'}
          </button>
        </div>
      </div>

      {/* Scrollable A4 Canvas */}
      <div ref={containerRef} className="studio-scroll flex-1 overflow-auto p-6">
        <div className="mx-auto flex flex-col items-center gap-6">
          {pagesToShow.map((pageNum) => (
            <div
              key={pageNum}
              className="flex flex-col items-center"
              style={{
                width: `${A4_WIDTH_PX * computedScale}px`,
              }}
            >
              {viewMode === 'all' && (
                <div className="mb-1.5 flex w-full items-center justify-between text-xs text-slate-600">
                  <span className="font-medium">Page {pageNum} of 7</span>
                  <button
                    type="button"
                    onClick={() => onChangePage(pageNum)}
                    className="text-[#2563EB] hover:underline whitespace-nowrap shrink-0"
                  >
                    Edit Page {pageNum}
                  </button>
                </div>
              )}
              <div
                onClick={() => viewMode === 'all' && onChangePage(pageNum)}
                className={`overflow-hidden rounded-[2px] border border-slate-300 bg-white shadow-sm ${
                  viewMode === 'all' ? 'cursor-pointer hover:border-[#2563EB]' : ''
                }`}
                style={{
                  width: `${A4_WIDTH_PX * computedScale}px`,
                  height: `${A4_HEIGHT_PX * computedScale}px`,
                }}
              >
                <div
                  style={{
                    width: `${A4_WIDTH_PX}px`,
                    height: `${A4_HEIGHT_PX}px`,
                    transform: `scale(${computedScale})`,
                    transformOrigin: 'top left',
                  }}
                >
                  <DocumentPageRenderer doc={doc} pageNumber={pageNum} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
