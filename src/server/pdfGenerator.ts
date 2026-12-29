import PDFDocument from 'pdfkit';
import fs from 'node:fs';
import path from 'node:path';
import type { FormCDocument } from '../types/formC.ts';
import {
  PDF_FONT_FILES,
  buildSpecimenPdfBytes,
  type PdfFontName,
} from '../utils/pdfRenderer.ts';

function resolveFontsDir(): string {
  const candidates = [
    path.resolve(process.cwd(), 'public', 'fonts'),
    path.resolve(process.cwd(), 'dist', 'fonts'),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, PDF_FONT_FILES.sans))) {
      return dir;
    }
  }
  throw new Error('Required Noto Sans / Devanagari font files not found.');
}

function resolvePublicAssetPath(fileName: string): string {
  const candidates = [
    path.resolve(process.cwd(), 'public', 'assets', fileName),
    path.resolve(process.cwd(), 'dist', 'assets', fileName),
  ];
  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      return filePath;
    }
  }
  throw new Error(`Required asset file not found: ${fileName}`);
}

export async function generateSpecimenPdfBuffer(doc: FormCDocument): Promise<Buffer> {
  const fontsDir = resolveFontsDir();
  const fonts = {} as Record<PdfFontName, Uint8Array>;
  for (const key of Object.keys(PDF_FONT_FILES) as PdfFontName[]) {
    fonts[key] = fs.readFileSync(path.join(fontsDir, PDF_FONT_FILES[key]));
  }

  const bytes = await buildSpecimenPdfBytes(PDFDocument as any, doc, {
    fonts,
    images: {
      watermark: resolvePublicAssetPath('specimen-watermark-overlay.png'),
      bannerStamp: resolvePublicAssetPath('specimen-banner-stamp.png'),
      footerStamp: resolvePublicAssetPath('specimen-footer-stamp.png'),
    },
  });

  return Buffer.from(bytes);
}
