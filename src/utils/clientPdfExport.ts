import type { FormCDocument } from '../types/formC';
import {
  PDF_FONT_FILES,
  buildSpecimenPdfBytes,
  type PdfBuildAssets,
  type PdfFontName,
} from './pdfRenderer';

let cachedAssetsPromise: Promise<PdfBuildAssets> | null = null;
let cachedPdfKitPromise: Promise<any> | null = null;

function arrayBufferToDataUrl(buffer: ArrayBuffer, mimeType: string): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return `data:${mimeType};base64,${btoa(binary)}`;
}

async function fetchBinary(url: string): Promise<ArrayBuffer> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to load ${url} (HTTP ${res.status})`);
  }
  return res.arrayBuffer();
}

async function loadBrowserAssets(): Promise<PdfBuildAssets> {
  if (!cachedAssetsPromise) {
    cachedAssetsPromise = (async () => {
      const fontKeys = Object.keys(PDF_FONT_FILES) as PdfFontName[];
      const [fontBuffers, watermarkBuf, bannerBuf, footerBuf] = await Promise.all([
        Promise.all(fontKeys.map((k) => fetchBinary(`/fonts/${PDF_FONT_FILES[k]}`))),
        fetchBinary('/assets/specimen-watermark-overlay.png'),
        fetchBinary('/assets/specimen-banner-stamp.png'),
        fetchBinary('/assets/specimen-footer-stamp.png'),
      ]);

      const fonts = {} as Record<PdfFontName, ArrayBuffer>;
      fontKeys.forEach((k, idx) => {
        fonts[k] = fontBuffers[idx];
      });

      return {
        fonts,
        images: {
          // Base64 data URLs let PDFKit deduplicate each image stamp once across all 7 pages
          watermark: arrayBufferToDataUrl(watermarkBuf, 'image/png'),
          bannerStamp: arrayBufferToDataUrl(bannerBuf, 'image/png'),
          footerStamp: arrayBufferToDataUrl(footerBuf, 'image/png'),
        },
      };
    })().catch((err) => {
      cachedAssetsPromise = null;
      throw err;
    });
  }
  return cachedAssetsPromise;
}

async function loadPdfDocumentCtor(): Promise<any> {
  if (!cachedPdfKitPromise) {
    cachedPdfKitPromise = Promise.all([
      import('pdfkit'),
      import('pdfkit/standard-fonts/Helvetica'),
    ])
      .then(([pdfMod, helvMod]: [any, any]) => {
        if (typeof pdfMod.registerStdFonts === 'function') {
          pdfMod.registerStdFonts(helvMod.default || helvMod.Helvetica || helvMod);
        }
        return pdfMod.default || pdfMod.PDFDocument || pdfMod;
      })
      .catch((err) => {
        cachedPdfKitPromise = null;
        throw err;
      });
  }
  return cachedPdfKitPromise;
}

export async function generateClientSpecimenPdfBlob(doc: FormCDocument): Promise<Blob> {
  const [PDFDocumentCtor, assets] = await Promise.all([
    loadPdfDocumentCtor(),
    loadBrowserAssets(),
  ]);
  const bytes = await buildSpecimenPdfBytes(PDFDocumentCtor, doc, assets);
  return new Blob([bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer], {
    type: 'application/pdf',
  });
}

export async function downloadSpecimenPdfClient(doc: FormCDocument): Promise<void> {
  const blob = await generateClientSpecimenPdfBlob(doc);
  const safeNo = (doc.licenseNumber || 'draft').replace(/[^a-zA-Z0-9_-]/g, '');
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `fssai-form-c-specimen-${safeNo || 'draft'}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Delay revoke slightly so Safari/Chrome complete reading the blob stream
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
