import PDFDocument from 'pdfkit';
import fs from 'node:fs';
import path from 'node:path';
import type { FormCDocument, PersonDetails } from '../types/formC.ts';
import { formatLicenseCategoryShort } from '../utils/formCUtils.ts';

// A4 dimensions in PDF points matching 794×1123px preview canvas 1:1
const PAGE_W = 595.28;
const PAGE_H = 841.89;
const PX_TO_PT = PAGE_W / 794; // ~0.74972
const pt = (px: number): number => px * PX_TO_PT;

const FONT_FILES = {
  sans: 'NotoSans-Regular.ttf',
  sansBold: 'NotoSans-Bold.ttf',
  sansBoldItalic: 'NotoSans-BoldItalic.ttf',
  serifBoldItalic: 'NotoSerif-BoldItalic.ttf',
  dev: 'NotoSansDevanagari-Regular.ttf',
  devBold: 'NotoSansDevanagari-Bold.ttf',
} as const;

type FontName = keyof typeof FONT_FILES;

interface TextSpan {
  text: string;
  font: FontName;
  color: string;
  underline: boolean;
}

const DEVANAGARI_CHAR_RE = /[\u0900-\u097F\u200C\u200D]/;
const URL_SPLIT_RE = /(https?:\/\/[^\s)]+)/g;
const URL_TEST_RE = /^https?:\/\//;

// Non-scannable decorative placeholder matrices matching SpecimenChrome.tsx
const PATTERN_ANDROID = [
  1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1,
  1, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1,
  1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1,
  1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1,
  0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 1,
  1, 0, 1, 1, 0, 1, 0, 1, 0, 1, 0,
  0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0,
  1, 1, 1, 1, 0, 1, 0, 1, 0, 0, 1,
  1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0,
  1, 0, 1, 1, 0, 1, 0, 1, 0, 1, 1,
  1, 1, 1, 1, 0, 0, 1, 1, 0, 0, 1,
];

const PATTERN_IOS = [
  1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1,
  1, 0, 0, 1, 1, 0, 0, 1, 0, 0, 1,
  1, 0, 1, 1, 0, 1, 1, 1, 1, 0, 1,
  1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1,
  1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0,
  0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1,
  1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0,
  1, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1,
  1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 1,
  1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0,
  1, 1, 1, 1, 0, 1, 0, 0, 1, 0, 1,
];

function resolveFontsDir(): string {
  const candidates = [
    path.resolve(process.cwd(), 'public', 'fonts'),
    path.resolve(process.cwd(), 'dist', 'fonts'),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, FONT_FILES.sans))) {
      return dir;
    }
  }
  throw new Error('Required Noto Sans / Devanagari font files not found.');
}

interface SpecimenAssets {
  watermarkPath: string;
  bannerStampPath: string;
  footerStampPath: string;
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

function resolveSpecimenAssets(): SpecimenAssets {
  return {
    watermarkPath: resolvePublicAssetPath('specimen-watermark-overlay.png'),
    bannerStampPath: resolvePublicAssetPath('specimen-banner-stamp.png'),
    footerStampPath: resolvePublicAssetPath('specimen-footer-stamp.png'),
  };
}

function splitByScript(
  text: string,
  bold: boolean,
  color: string,
  underline: boolean
): TextSpan[] {
  if (!text) return [];
  const spans: TextSpan[] = [];
  let current = '';
  let currentIsDev = DEVANAGARI_CHAR_RE.test(text[0]);

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const isDev = DEVANAGARI_CHAR_RE.test(ch);
    // Keep neutral whitespace attached to active run to reduce unnecessary font switches
    const keepWithCurrent = ch === ' ' && current.length > 0;
    if (!keepWithCurrent && isDev !== currentIsDev && current.length > 0) {
      spans.push({
        text: current,
        font: currentIsDev ? (bold ? 'devBold' : 'dev') : bold ? 'sansBold' : 'sans',
        color,
        underline,
      });
      current = ch;
      currentIsDev = isDev;
    } else {
      current += ch;
    }
  }

  if (current.length > 0) {
    spans.push({
      text: current,
      font: currentIsDev ? (bold ? 'devBold' : 'dev') : bold ? 'sansBold' : 'sans',
      color,
      underline,
    });
  }
  return spans;
}

function buildSpans(
  text: string,
  options: {
    bold?: boolean;
    color?: string;
    underline?: boolean;
    highlightUrls?: boolean;
  } = {}
): TextSpan[] {
  const bold = options.bold ?? false;
  const color = options.color ?? '#111111';
  const underline = options.underline ?? false;

  if (!options.highlightUrls) {
    return splitByScript(text, bold, color, underline);
  }

  const parts = text.split(URL_SPLIT_RE);
  const out: TextSpan[] = [];
  for (const part of parts) {
    if (!part) continue;
    if (URL_TEST_RE.test(part)) {
      out.push(...splitByScript(part, bold, '#1d4ed8', true));
    } else {
      out.push(...splitByScript(part, bold, color, underline));
    }
  }
  return out;
}

interface PositionedToken {
  text: string;
  font: FontName;
  color: string;
  underline: boolean;
  width: number;
  isSpace: boolean;
  isNewline: boolean;
}

function layoutWrappedLines(
  pdf: PDFKit.PDFDocument,
  spans: TextSpan[],
  fontSizePt: number,
  maxWidth: number
): PositionedToken[][] {
  const tokens: PositionedToken[] = [];

  for (const span of spans) {
    pdf.font(span.font).fontSize(fontSizePt);
    // Split preserving newlines and spaces
    const rawParts = span.text.split(/(\n| +)/);
    for (const part of rawParts) {
      if (!part) continue;
      if (part === '\n') {
        tokens.push({
          text: '',
          font: span.font,
          color: span.color,
          underline: span.underline,
          width: 0,
          isSpace: false,
          isNewline: true,
        });
        continue;
      }
      const isSpace = /^ +$/.test(part);
      const width = pdf.widthOfString(part);

      // Force-break extraordinarily long single words (e.g., masked email strings)
      if (!isSpace && width > maxWidth && maxWidth > 20) {
        let chunk = '';
        let chunkWidth = 0;
        for (const ch of part) {
          const cw = pdf.widthOfString(ch);
          if (chunk.length > 0 && chunkWidth + cw > maxWidth) {
            tokens.push({
              text: chunk,
              font: span.font,
              color: span.color,
              underline: span.underline,
              width: chunkWidth,
              isSpace: false,
              isNewline: false,
            });
            chunk = ch;
            chunkWidth = cw;
          } else {
            chunk += ch;
            chunkWidth += cw;
          }
        }
        if (chunk.length > 0) {
          tokens.push({
            text: chunk,
            font: span.font,
            color: span.color,
            underline: span.underline,
            width: chunkWidth,
            isSpace: false,
            isNewline: false,
          });
        }
      } else {
        tokens.push({
          text: part,
          font: span.font,
          color: span.color,
          underline: span.underline,
          width,
          isSpace,
          isNewline: false,
        });
      }
    }
  }

  const lines: PositionedToken[][] = [[]];
  let lineWidth = 0;

  for (const tok of tokens) {
    if (tok.isNewline) {
      lines.push([]);
      lineWidth = 0;
      continue;
    }

    const currentLine = lines[lines.length - 1];
    if (tok.isSpace && currentLine.length === 0) {
      continue;
    }

    if (!tok.isSpace && currentLine.length > 0 && lineWidth + tok.width > maxWidth + 0.5) {
      // Trim trailing whitespace on previous line
      while (currentLine.length > 0 && currentLine[currentLine.length - 1].isSpace) {
        currentLine.pop();
      }
      lines.push([tok]);
      lineWidth = tok.width;
    } else {
      currentLine.push(tok);
      lineWidth += tok.width;
    }
  }

  // Trim trailing whitespace on final line
  const last = lines[lines.length - 1];
  while (last.length > 0 && last[last.length - 1].isSpace) {
    last.pop();
  }

  return lines;
}

function measureRichText(
  pdf: PDFKit.PDFDocument,
  text: string,
  width: number,
  options: {
    fontSizePx: number;
    lineHeight?: number;
    bold?: boolean;
    color?: string;
    underline?: boolean;
    highlightUrls?: boolean;
  }
): number {
  const fontSizePt = pt(options.fontSizePx);
  const lineH = fontSizePt * (options.lineHeight ?? 1.38);
  const spans = buildSpans(text, options);
  const lines = layoutWrappedLines(pdf, spans, fontSizePt, width);
  return Math.max(1, lines.length) * lineH;
}

function drawRichText(
  pdf: PDFKit.PDFDocument,
  text: string,
  x: number,
  y: number,
  width: number,
  options: {
    fontSizePx: number;
    lineHeight?: number;
    bold?: boolean;
    color?: string;
    underline?: boolean;
    highlightUrls?: boolean;
    align?: 'left' | 'center' | 'right';
  }
): number {
  const fontSizePt = pt(options.fontSizePx);
  const lineH = fontSizePt * (options.lineHeight ?? 1.38);
  const align = options.align ?? 'left';
  const spans = buildSpans(text, options);
  const lines = layoutWrappedLines(pdf, spans, fontSizePt, width);

  let curY = y;
  for (const line of lines) {
    const totalW = line.reduce((sum, t) => sum + t.width, 0);
    let curX = x;
    if (align === 'center') {
      curX = x + (width - totalW) / 2;
    } else if (align === 'right') {
      curX = x + width - totalW;
    }

    for (const tok of line) {
      if (tok.width > 0 && tok.text) {
        pdf.font(tok.font).fontSize(fontSizePt).fillColor(tok.color);
        pdf.text(tok.text, curX, curY, {
          lineBreak: false,
          underline: tok.underline,
        });
      }
      curX += tok.width;
    }
    curY += lineH;
  }
  return Math.max(1, lines.length) * lineH;
}

function drawMixedSpansLine(
  pdf: PDFKit.PDFDocument,
  spans: TextSpan[],
  x: number,
  y: number,
  width: number,
  fontSizePx: number,
  align: 'left' | 'center' | 'right' = 'left'
): number {
  const fontSizePt = pt(fontSizePx);
  const widths = spans.map((sp) => {
    pdf.font(sp.font).fontSize(fontSizePt);
    return pdf.widthOfString(sp.text);
  });
  const totalW = widths.reduce((a, b) => a + b, 0);
  let curX = x;
  if (align === 'center') curX = x + (width - totalW) / 2;
  else if (align === 'right') curX = x + width - totalW;

  spans.forEach((sp, idx) => {
    pdf.font(sp.font).fontSize(fontSizePt).fillColor(sp.color);
    pdf.text(sp.text, curX, y, { lineBreak: false, underline: sp.underline });
    curX += widths[idx];
  });
  return totalW;
}

// Frame layout metrics mirroring SpecimenChrome.tsx
const OUTER_PAD_X = pt(18);
const OUTER_PAD_TOP = pt(12);
const BANNER_H = pt(21);
const BANNER_GAP = pt(6);
const BOTTOM_DISCLAIMER_H = pt(16);
const FRAME_X = OUTER_PAD_X;
const FRAME_Y = OUTER_PAD_TOP + BANNER_H + BANNER_GAP;
const FRAME_W = PAGE_W - OUTER_PAD_X * 2;
const FRAME_H = PAGE_H - FRAME_Y - pt(10) - BOTTOM_DISCLAIMER_H;

const CONTENT_PAD_X = pt(26);
const CONTENT_PAD_TOP = pt(18);
const CONTENT_X = FRAME_X + CONTENT_PAD_X;
const CONTENT_Y = FRAME_Y + CONTENT_PAD_TOP;
const CONTENT_W = FRAME_W - CONTENT_PAD_X * 2;

function drawSpecimenFrameUnderlay(pdf: PDFKit.PDFDocument): void {
  // White page fill
  pdf.save().rect(0, 0, PAGE_W, PAGE_H).fill('#ffffff').restore();

  // Crisp 1px black outer page frame border
  pdf
    .save()
    .lineWidth(pt(1))
    .strokeColor('#111111')
    .rect(FRAME_X, FRAME_Y, FRAME_W, FRAME_H)
    .stroke()
    .restore();
}

function drawSpecimenFrameOverlay(
  pdf: PDFKit.PDFDocument,
  pageNumber: number,
  assets: SpecimenAssets,
  totalPages = 7
): void {
  // Page X of 7 inside bottom of frame
  drawRichText(
    pdf,
    `Page ${pageNumber} of ${totalPages}`,
    FRAME_X,
    FRAME_Y + FRAME_H - pt(33),
    FRAME_W,
    {
      fontSizePx: 15,
      color: '#111111',
      align: 'center',
    }
  );

  // Locked top red banner (topmost layer) with crisp PNG image stamp + page label
  pdf
    .save()
    .lineWidth(pt(1.5))
    .fillColor('#fef2f2')
    .strokeColor('#b91c1c')
    .rect(OUTER_PAD_X, OUTER_PAD_TOP, FRAME_W, BANNER_H)
    .fillAndStroke()
    .restore();

  const bannerStampH = pt(8.5);
  const bannerStampW = bannerStampH * (1015 / 36);
  const pageSuffix = `| PAGE ${pageNumber} OF ${totalPages}`;
  pdf.font('sansBold').fontSize(pt(9.5));
  const suffixW = pdf.widthOfString(pageSuffix);
  const gap = pt(6);
  const groupW = bannerStampW + gap + suffixW;
  const startX = OUTER_PAD_X + (FRAME_W - groupW) / 2;

  pdf.image(
    assets.bannerStampPath,
    startX,
    OUTER_PAD_TOP + (BANNER_H - bannerStampH) / 2,
    { width: bannerStampW, height: bannerStampH }
  );
  pdf
    .font('sansBold')
    .fontSize(pt(9.5))
    .fillColor('#b91c1c')
    .text(pageSuffix, startX + bannerStampW + gap, OUTER_PAD_TOP + pt(4.6), {
      lineBreak: false,
    });

  // Locked bottom disclaimer crisp PNG image stamp
  const footerStampH = pt(9);
  const footerStampW = footerStampH * (954 / 39);
  pdf.image(
    assets.footerStampPath,
    OUTER_PAD_X + (FRAME_W - footerStampW) / 2,
    FRAME_Y + FRAME_H + pt(5.5),
    { width: footerStampW, height: footerStampH }
  );

  // Locked transparent PNG watermark image overlay — topmost layer above every element
  pdf.save();
  pdf.rect(0, FRAME_Y + 1, PAGE_W, FRAME_H - 2).clip();
  pdf.image(assets.watermarkPath, 0, 0, {
    width: PAGE_W,
    height: PAGE_H,
  });
  pdf.restore();
}

function drawSpecimenLeftMark(pdf: PDFKit.PDFDocument, x: number, y: number): void {
  const w = pt(102);
  const h = pt(102);
  pdf
    .save()
    .lineWidth(pt(1))
    .fillColor('#ffffff')
    .strokeColor('#d1d5db')
    .rect(x, y, w, h)
    .fillAndStroke()
    .restore();

  // Stylized draft swoosh & green bar (not the official FSSAI emblem)
  const sx = x + pt(7);
  const sy = y + pt(14);
  const k = pt(88) / 100;

  pdf
    .save()
    .lineWidth(2.5 * k)
    .lineCap('round')
    .strokeColor('#e67e22')
    .moveTo(sx + 14 * k, sy + 66 * k)
    .quadraticCurveTo(sx + 45 * k, sy + 60 * k, sx + 88 * k, sy + 26 * k)
    .stroke()
    .restore();

  pdf
    .save()
    .lineWidth(3 * k)
    .lineCap('round')
    .strokeColor('#15803d')
    .moveTo(sx + 12 * k, sy + 72 * k)
    .lineTo(sx + 88 * k, sy + 72 * k)
    .stroke()
    .restore();

  pdf
    .save()
    .font('serifBoldItalic')
    .fontSize(30 * k)
    .fillColor('#0d3b66');
  const word = 'fssai';
  const ww = pdf.widthOfString(word);
  pdf.text(word, sx + (100 * k - ww) / 2, sy + 30 * k, { lineBreak: false });
  pdf.restore();

  pdf.save().font('sansBold').fontSize(7 * k).fillColor('#9ca3af');
  const cap = 'DRAFT MARK';
  const cw = pdf.widthOfString(cap);
  pdf.text(cap, sx + (100 * k - cw) / 2, sy + 76 * k, { lineBreak: false });
  pdf.restore();
}

function drawSpecimenXrefBox(pdf: PDFKit.PDFDocument, x: number, y: number): void {
  const w = pt(108);
  const h = pt(104);
  pdf
    .save()
    .lineWidth(pt(1))
    .fillColor('#eef2f6')
    .strokeColor('#b8c2cc')
    .rect(x, y, w, h)
    .fillAndStroke()
    .restore();

  drawRichText(pdf, 'XREF 6', x + pt(12), y + pt(31), w - pt(16), {
    fontSizePx: 9,
    bold: true,
    color: '#475569',
  });
  drawRichText(pdf, '735×587px', x + pt(12), y + pt(44), w - pt(16), {
    fontSizePx: 7.5,
    color: '#64748b',
  });
  drawRichText(pdf, 'PLACEHOLDER', x + pt(12), y + pt(58), w - pt(16), {
    fontSizePx: 6.5,
    color: '#94a3b8',
  });
}

function drawDummyQr(
  pdf: PDFKit.PDFDocument,
  centerX: number,
  y: number,
  variant: 'android' | 'ios',
  sizePx = 92,
  label?: string
): void {
  const size = pt(sizePx);
  const pad = pt(sizePx < 70 ? 3 : 4);
  const x = centerX - size / 2;
  const pattern = variant === 'android' ? PATTERN_ANDROID : PATTERN_IOS;
  const cell = (size - pad * 2) / 11;

  pdf
    .save()
    .lineWidth(pt(1))
    .fillColor('#f8fafc')
    .strokeColor('#cbd5e1')
    .rect(x, y, size, size)
    .fillAndStroke()
    .restore();

  pdf.save();
  for (let row = 0; row < 11; row++) {
    for (let col = 0; col < 11; col++) {
      const dark = pattern[row * 11 + col] === 1;
      pdf
        .fillColor(dark ? '#2c353d' : '#eef1f4')
        .rect(x + pad + col * cell, y + pad + row * cell, cell + 0.15, cell + 0.15)
        .fill();
    }
  }
  pdf.restore();

  if (label) {
    drawRichText(pdf, label, x - pt(12), y + size + pt(3), size + pt(24), {
      fontSizePx: sizePx < 70 ? 7 : 11,
      bold: true,
      color: sizePx < 70 ? '#64748b' : '#111111',
      align: 'center',
    });
  }
}

function drawDocHeader(
  pdf: PDFKit.PDFDocument,
  doc: FormCDocument,
  y: number,
  showFormCTitle = true
): number {
  drawSpecimenLeftMark(pdf, CONTENT_X, y);
  drawSpecimenXrefBox(pdf, CONTENT_X + CONTENT_W - pt(108), y);

  const midX = CONTENT_X + pt(116);
  const midW = CONTENT_W - pt(232);
  let cy = y + pt(2);

  if (showFormCTitle) {
    cy += drawRichText(pdf, doc.formTitle, midX, cy, midW, {
      fontSizePx: 18,
      bold: true,
      lineHeight: 1.28,
      align: 'center',
    });
    cy += pt(1.5);
  }
  cy += drawRichText(pdf, doc.governmentLine, midX, cy, midW, {
    fontSizePx: 17,
    bold: true,
    lineHeight: 1.28,
    align: 'center',
  });
  cy += drawRichText(pdf, doc.departmentLine, midX, cy, midW, {
    fontSizePx: 15.5,
    bold: true,
    lineHeight: 1.28,
    align: 'center',
  });
  cy += drawRichText(pdf, doc.authorityLine, midX, cy, midW, {
    fontSizePx: 15.5,
    bold: true,
    lineHeight: 1.28,
    align: 'center',
  });
  cy += drawRichText(pdf, doc.actLine, midX, cy, midW, {
    fontSizePx: 15.5,
    bold: true,
    lineHeight: 1.28,
    align: 'center',
  });

  return Math.max(y + pt(104), cy) + pt(14);
}

function drawLicenseNumberRow(
  pdf: PDFKit.PDFDocument,
  doc: FormCDocument,
  y: number,
  options: { showCategorySub?: boolean; showSideQrSlot?: boolean } = {}
): number {
  const showCategorySub = options.showCategorySub ?? false;
  const showSideQrSlot = options.showSideQrSlot ?? false;

  const spans = [
    ...buildSpans('अनुज्ञप्ति संख्या / License Number:  ', { bold: false }),
    ...buildSpans(doc.licenseNumber, { bold: true }),
  ];

  const textBlockW = CONTENT_W - (showSideQrSlot ? pt(100) : 0);
  const textX = CONTENT_X + (showSideQrSlot ? pt(44) : 0);

  const labelY = showSideQrSlot ? y + pt(13) : y;
  const lineW = drawMixedSpansLine(pdf, spans, textX, labelY, textBlockW, 13.5, 'center');

  if (showCategorySub) {
    drawRichText(
      pdf,
      formatLicenseCategoryShort(doc.licenseCategoryShort || doc.categoryOfLicense),
      textX,
      labelY + pt(21),
      textBlockW,
      {
        fontSizePx: 13.5,
        bold: true,
        align: 'center',
      }
    );
  }

  if (showSideQrSlot) {
    const qrCenterX = Math.min(
      CONTENT_X + CONTENT_W - pt(32),
      textX + (textBlockW + lineW) / 2 + pt(54)
    );
    drawDummyQr(pdf, qrCenterX, y, 'android', 58, 'QR PLACEHOLDER');
    return y + pt(82);
  }

  return y + (showCategorySub ? pt(50) : pt(32));
}

function drawPersonGrid(
  pdf: PDFKit.PDFDocument,
  person: PersonDetails,
  x: number,
  y: number,
  width: number,
  showFostac: boolean
): number {
  const c1 = pt(90);
  const c2 = pt(236);
  const c3 = pt(144);
  const c4 = width - c1 - c2 - c3;
  const fsPx = 12.2;
  const lh = 1.38;
  const rowGap = pt(6.5);

  let cy = y;

  const drawRow4 = (l1: string, v1: string, l2: string, v2: string) => {
    const h1 = measureRichText(pdf, l1, c1 - pt(4), { fontSizePx: fsPx, lineHeight: lh });
    const h2 = measureRichText(pdf, v1 || '-', c2 - pt(10), { fontSizePx: fsPx, lineHeight: lh });
    const h3 = measureRichText(pdf, l2, c3 - pt(4), { fontSizePx: fsPx, lineHeight: lh });
    const h4 = measureRichText(pdf, v2 || '-', c4, { fontSizePx: fsPx, lineHeight: lh });
    drawRichText(pdf, l1, x, cy, c1 - pt(4), { fontSizePx: fsPx, lineHeight: lh });
    drawRichText(pdf, v1 || '-', x + c1, cy, c2 - pt(10), { fontSizePx: fsPx, lineHeight: lh });
    drawRichText(pdf, l2, x + c1 + c2, cy, c3 - pt(4), { fontSizePx: fsPx, lineHeight: lh });
    drawRichText(pdf, v2 || '-', x + c1 + c2 + c3, cy, c4, { fontSizePx: fsPx, lineHeight: lh });
    cy += Math.max(h1, h2, h3, h4) + rowGap;
  };

  const drawRowSpan = (l1: string, v1: string) => {
    const h1 = measureRichText(pdf, l1, c1 - pt(4), { fontSizePx: fsPx, lineHeight: lh });
    const h2 = measureRichText(pdf, v1 || '-', width - c1, { fontSizePx: fsPx, lineHeight: lh });
    drawRichText(pdf, l1, x, cy, c1 - pt(4), { fontSizePx: fsPx, lineHeight: lh });
    drawRichText(pdf, v1 || '-', x + c1, cy, width - c1, { fontSizePx: fsPx, lineHeight: lh });
    cy += Math.max(h1, h2) + rowGap;
  };

  drawRow4('Name:', person.name, 'Qualification:', person.qualification);
  drawRow4('Contact No:', person.contactNo, 'Mobile No:', person.mobileNo);
  drawRowSpan('Email-ID:', person.emailId);
  drawRowSpan('Address :', person.address);
  drawRow4('State:', person.state, 'District:', person.district);
  drawRow4('Pin Code:', person.pinCode, 'Photo Id Card:', person.photoIdCard);
  drawRow4('Photo Id No:', person.photoIdNo, 'Photo Id Expiry Date:', person.photoIdExpiryDate);
  if (showFostac) {
    drawRowSpan('FoSTaC No:', person.fostacNo || 'Not Provided');
  }
  return cy;
}

function drawPage1(pdf: PDFKit.PDFDocument, doc: FormCDocument, assets: SpecimenAssets): void {
  drawSpecimenFrameUnderlay(pdf);
  let y = drawDocHeader(pdf, doc, CONTENT_Y, true);
  y = drawLicenseNumberRow(pdf, doc, y, { showCategorySub: true, showSideQrSlot: true });

  // Fields 1 to 4
  const numW = pt(24);
  const labelW = pt(286);
  const valX = CONTENT_X + numW + labelW + pt(12);
  const valW = CONTENT_X + CONTENT_W - valX;

  const drawFieldRow = (
    num: string,
    label: string,
    valueLines: { text: string; bold?: boolean }[],
    gapPx = 15
  ) => {
    drawRichText(pdf, num, CONTENT_X, y, numW, { fontSizePx: 12.8 });
    const lh1 = drawRichText(pdf, label, CONTENT_X + numW, y, labelW, {
      fontSizePx: 12.8,
      lineHeight: 1.38,
    });
    let vy = y;
    for (const part of valueLines) {
      vy += drawRichText(pdf, part.text, valX, vy, valW, {
        fontSizePx: 12.8,
        bold: part.bold,
        lineHeight: 1.4,
      });
    }
    y += Math.max(lh1, vy - y) + pt(gapPx);
  };

  drawFieldRow(
    '1.',
    'Name & Registered Office address of Licensee / अनुज्ञप्तिधारी के पंजीकृत कार्यालय का नाम और पता:',
    [{ text: doc.licenseeName, bold: true }, { text: doc.registeredOfficeAddress }],
    15
  );
  drawFieldRow(
    '2.',
    'Address of Authorized Premises / प्राधिकृत परिसरो का पता:',
    [{ text: doc.authorizedPremisesAddress }],
    15
  );
  drawFieldRow(
    '3.',
    'Kind of Business / कारोबार का प्रकार:',
    [{ text: doc.kindOfBusiness }],
    15
  );
  drawFieldRow(
    '4.',
    'Category of License / अनुज्ञप्ति का वर्ग:',
    [{ text: doc.categoryOfLicense, bold: true }],
    12
  );

  // Legal Grant Clause
  y += drawRichText(pdf, doc.legalGrantClause, CONTENT_X, y, CONTENT_W, {
    fontSizePx: 9.8,
    lineHeight: 1.42,
  });
  y += pt(24);

  // Place / Issued On / Fee Paid Upto + Designated Officer
  const leftW = CONTENT_W * 0.54;
  const rightX = CONTENT_X + CONTENT_W * 0.6;
  const rightW = CONTENT_W * 0.4;

  let ly = y;
  const lLabW = pt(178);
  const lValX = CONTENT_X + lLabW;
  const lValW = leftW - lLabW;

  const drawLeftRow = (label: string, val: string) => {
    const h1 = drawRichText(pdf, label, CONTENT_X, ly, lLabW - pt(6), { fontSizePx: 12.6, lineHeight: 1.35 });
    const h2 = drawRichText(pdf, val, lValX, ly, lValW, { fontSizePx: 12.6, lineHeight: 1.35 });
    ly += Math.max(h1, h2) + pt(7);
  };
  drawLeftRow('Place / स्थान:', doc.place);
  drawLeftRow('Issued On / दिनांक:', doc.issuedOn);
  drawLeftRow('Fee Paid Upto: / भुगतान फीस तिथि की वैधता:', `${doc.feePaidUpto} ${doc.feePaidUptoSuffix}`.trim());

  let ry = y;
  ry += drawRichText(pdf, 'Designated Officer', rightX, ry, rightW, {
    fontSizePx: 12.8,
    bold: true,
    lineHeight: 1.3,
  });
  ry += pt(7);

  const rLabW = pt(138);
  const rValX = rightX + rLabW;
  const rValW = rightW - rLabW;

  const drawRightRow = (label: string, val: string) => {
    const h1 = drawRichText(pdf, label, rightX, ry, rLabW - pt(4), { fontSizePx: 12.2, lineHeight: 1.35 });
    const h2 = drawRichText(pdf, val, rValX, ry, rValW, { fontSizePx: 12.2, lineHeight: 1.35 });
    ry += Math.max(h1, h2) + pt(6.5);
  };
  drawRightRow('Date :', `${doc.officerDate}\n${doc.officerTime}`);
  drawRightRow('User Id :', doc.officerUserId);
  drawRightRow('Verified through Mobile :', doc.officerVerifiedMobile);

  y = Math.max(ly, ry) + pt(22);

  // Annexures (underlined dark blue) & Android / iOS Dummy QR Placeholders
  let ay = y;
  const ax = CONTENT_X + pt(12);
  ay += drawRichText(pdf, 'Annexures:', ax, ay, CONTENT_W * 0.44, {
    fontSizePx: 13,
    bold: true,
    lineHeight: 1.35,
  });
  ay += pt(3);
  doc.annexuresList.forEach((item, idx) => {
    const numStr = `${idx + 1}. `;
    drawRichText(pdf, numStr, ax + pt(2), ay, pt(18), {
      fontSizePx: 12.8,
      color: '#1e3a8a',
      lineHeight: 1.5,
    });
    ay += drawRichText(pdf, item, ax + pt(18), ay, CONTENT_W * 0.42, {
      fontSizePx: 12.8,
      color: '#1e3a8a',
      underline: true,
      lineHeight: 1.5,
    });
  });

  const qrAreaX = CONTENT_X + CONTENT_W * 0.5;
  const qrAreaW = CONTENT_W * 0.5;
  drawRichText(pdf, doc.qrHeading, qrAreaX, y, qrAreaW, {
    fontSizePx: 10.3,
    bold: true,
    align: 'center',
    lineHeight: 1.3,
  });
  drawDummyQr(pdf, qrAreaX + qrAreaW * 0.3, y + pt(24), 'android', 90, 'Android');
  drawDummyQr(pdf, qrAreaX + qrAreaW * 0.7, y + pt(24), 'ios', 90, 'iOS');

  y = Math.max(ay, y + pt(138)) + pt(20);

  // Note Start (1 & 2)
  y += drawRichText(pdf, 'Note:', CONTENT_X, y, CONTENT_W, {
    fontSizePx: 12.8,
    bold: true,
    lineHeight: 1.35,
  });
  y += pt(7);

  drawRichText(pdf, '1.', CONTENT_X, y, pt(18), { fontSizePx: 12.6, bold: true });
  y += drawRichText(pdf, doc.note1, CONTENT_X + pt(16), y, CONTENT_W - pt(16), {
    fontSizePx: 12.6,
    bold: true,
    lineHeight: 1.4,
    highlightUrls: true,
  });
  y += pt(11);

  drawRichText(pdf, '2.', CONTENT_X, y, pt(18), { fontSizePx: 12.6, bold: true });
  drawRichText(pdf, doc.note2, CONTENT_X + pt(16), y, CONTENT_W - pt(16), {
    fontSizePx: 12.6,
    bold: true,
    lineHeight: 1.4,
  });

  drawSpecimenFrameOverlay(pdf, 1, assets);
}

function drawPage2(pdf: PDFKit.PDFDocument, doc: FormCDocument, assets: SpecimenAssets): void {
  pdf.addPage({ size: 'A4', margin: 0 });
  drawSpecimenFrameUnderlay(pdf);

  let y = CONTENT_Y + pt(14);
  drawRichText(pdf, '3.', CONTENT_X, y, pt(20), { fontSizePx: 13, bold: true });
  y += drawRichText(pdf, doc.note3, CONTENT_X + pt(18), y, CONTENT_W - pt(18), {
    fontSizePx: 13,
    bold: true,
    lineHeight: 1.46,
  });
  y += pt(14);

  const note4 = `Communications from FoSCoS are being sent to ${doc.commEmail1} , ${doc.commEmail2} and ${doc.commMobile1} , ${doc.commMobile2}.${doc.note4Suffix}`;
  drawRichText(pdf, '4.', CONTENT_X, y, pt(20), { fontSizePx: 13, bold: true });
  drawRichText(pdf, note4, CONTENT_X + pt(18), y, CONTENT_W - pt(18), {
    fontSizePx: 13,
    bold: true,
    lineHeight: 1.46,
  });

  drawSpecimenFrameOverlay(pdf, 2, assets);
}

function drawPage3(pdf: PDFKit.PDFDocument, doc: FormCDocument, assets: SpecimenAssets): void {
  pdf.addPage({ size: 'A4', margin: 0 });
  drawSpecimenFrameUnderlay(pdf);

  let y = CONTENT_Y;
  y += drawRichText(pdf, doc.productAnnexureTitle, CONTENT_X, y, CONTENT_W, {
    fontSizePx: 13,
    bold: true,
    align: 'center',
  });
  y += pt(12);
  y = drawDocHeader(pdf, doc, y, true);
  y = drawLicenseNumberRow(pdf, doc, y);

  y += drawRichText(pdf, `Kind Of Business:  ${doc.kindOfBusiness}`, CONTENT_X, y + pt(4), CONTENT_W, {
    fontSizePx: 14.8,
    bold: true,
    align: 'center',
  });
  y += pt(14);

  // Bordered Table with #c8c8c8 shaded header row
  const col1W = pt(66);
  const col2W = CONTENT_W - col1W;
  const headerH = pt(30);

  pdf
    .save()
    .lineWidth(pt(1))
    .fillColor('#c8c8c8')
    .strokeColor('#111111')
    .rect(CONTENT_X, y, col1W, headerH)
    .fillAndStroke()
    .rect(CONTENT_X + col1W, y, col2W, headerH)
    .fillAndStroke()
    .restore();

  drawRichText(pdf, 'Sl.No.', CONTENT_X, y + pt(8), col1W, {
    fontSizePx: 13,
    bold: true,
    align: 'center',
  });
  drawRichText(pdf, 'Food Product Category', CONTENT_X + col1W, y + pt(8), col2W, {
    fontSizePx: 13,
    bold: true,
    align: 'center',
  });
  y += headerH;

  if (doc.products.length === 0) {
    const emptyH = pt(38);
    pdf
      .save()
      .lineWidth(pt(1))
      .strokeColor('#111111')
      .rect(CONTENT_X, y, CONTENT_W, emptyH)
      .stroke()
      .restore();
    drawRichText(pdf, 'No food product categories added yet.', CONTENT_X, y + pt(11), CONTENT_W, {
      fontSizePx: 12.5,
      color: '#64748b',
      align: 'center',
    });
  } else {
    const maxY = FRAME_Y + FRAME_H - pt(48);
    for (let i = 0; i < doc.products.length; i++) {
      const item = doc.products[i];
      const textH = measureRichText(pdf, item.category, col2W - pt(20), {
        fontSizePx: 12.6,
        lineHeight: 1.35,
      });
      const rowH = Math.max(pt(26), textH + pt(11));
      if (y + rowH > maxY) break;

      pdf
        .save()
        .lineWidth(pt(1))
        .fillColor('#ffffff')
        .strokeColor('#111111')
        .rect(CONTENT_X, y, col1W, rowH)
        .fillAndStroke()
        .rect(CONTENT_X + col1W, y, col2W, rowH)
        .fillAndStroke()
        .restore();

      drawRichText(pdf, String(i + 1), CONTENT_X, y + (rowH - pt(14)) / 2, col1W, {
        fontSizePx: 12.6,
        align: 'center',
      });
      drawRichText(pdf, item.category, CONTENT_X + col1W + pt(10), y + (rowH - textH) / 2, col2W - pt(20), {
        fontSizePx: 12.6,
        lineHeight: 1.35,
        align: 'center',
      });
      y += rowH;
    }
  }

  drawSpecimenFrameOverlay(pdf, 3, assets);
}

function drawPage4(pdf: PDFKit.PDFDocument, doc: FormCDocument, assets: SpecimenAssets): void {
  pdf.addPage({ size: 'A4', margin: 0 });
  drawSpecimenFrameUnderlay(pdf);

  let y = CONTENT_Y;
  y += drawRichText(pdf, doc.historyAnnexureTitle, CONTENT_X, y, CONTENT_W, {
    fontSizePx: 13,
    bold: true,
    align: 'center',
  });
  y += pt(12);
  y = drawDocHeader(pdf, doc, y, true);
  y = drawLicenseNumberRow(pdf, doc, y);

  // 6-Column Bordered Table with #c8c8c8 shaded header
  const colWidths = [
    CONTENT_W * 0.16,
    CONTENT_W * 0.16,
    CONTENT_W * 0.16,
    CONTENT_W * 0.15,
    CONTENT_W * 0.12,
    CONTENT_W * 0.25,
  ];
  const headers = ['Issued On', 'Fee Paid On', 'Fee Paid Upto', 'Fee Paid', 'Type', 'Issuing Authority'];
  const headerH = pt(34);

  let cx = CONTENT_X;
  headers.forEach((h, i) => {
    pdf
      .save()
      .lineWidth(pt(1))
      .fillColor('#c8c8c8')
      .strokeColor('#111111')
      .rect(cx, y, colWidths[i], headerH)
      .fillAndStroke()
      .restore();
    const th = measureRichText(pdf, h, colWidths[i] - pt(8), { fontSizePx: 12, lineHeight: 1.25 });
    drawRichText(pdf, h, cx + pt(4), y + (headerH - th) / 2, colWidths[i] - pt(8), {
      fontSizePx: 12,
      bold: true,
      align: 'center',
      lineHeight: 1.25,
    });
    cx += colWidths[i];
  });
  y += headerH;

  if (doc.history.length === 0) {
    const emptyH = pt(34);
    pdf
      .save()
      .lineWidth(pt(1))
      .strokeColor('#111111')
      .rect(CONTENT_X, y, CONTENT_W, emptyH)
      .stroke()
      .restore();
    drawRichText(pdf, 'No license history records added.', CONTENT_X, y + pt(10), CONTENT_W, {
      fontSizePx: 12,
      color: '#64748b',
      align: 'center',
    });
    y += emptyH;
  } else {
    for (const row of doc.history) {
      const vals = [
        row.issuedOn,
        row.feePaidOn,
        row.feePaidUpto,
        row.feePaid,
        row.type,
        row.issuingAuthority,
      ];
      const cellHeights = vals.map((v, i) =>
        measureRichText(pdf, v || '-', colWidths[i] - pt(8), { fontSizePx: 12, lineHeight: 1.3 })
      );
      const rowH = Math.max(pt(30), ...cellHeights) + pt(10);

      let rx = CONTENT_X;
      vals.forEach((v, i) => {
        pdf
          .save()
          .lineWidth(pt(1))
          .fillColor('#ffffff')
          .strokeColor('#111111')
          .rect(rx, y, colWidths[i], rowH)
          .fillAndStroke()
          .restore();
        drawRichText(
          pdf,
          v || '-',
          rx + pt(4),
          y + (rowH - cellHeights[i]) / 2,
          colWidths[i] - pt(8),
          { fontSizePx: 12, align: 'center', lineHeight: 1.3 }
        );
        rx += colWidths[i];
      });
      y += rowH;
    }
  }

  y += pt(22);

  // Notes 1–5 with underlined blue URLs
  y += drawRichText(pdf, 'Note:', CONTENT_X, y, CONTENT_W, {
    fontSizePx: 12.6,
    bold: true,
    lineHeight: 1.4,
  });
  y += pt(8);

  doc.historyNotes.forEach((note, idx) => {
    drawRichText(pdf, `${idx + 1}.`, CONTENT_X, y, pt(18), { fontSizePx: 12.4, bold: true });
    y += drawRichText(pdf, note, CONTENT_X + pt(18), y, CONTENT_W - pt(18), {
      fontSizePx: 12.4,
      bold: true,
      lineHeight: 1.42,
      highlightUrls: true,
    });
    y += pt(11);
  });

  drawSpecimenFrameOverlay(pdf, 4, assets);
}

function drawShadedSectionBar(
  pdf: PDFKit.PDFDocument,
  title: string,
  x: number,
  y: number,
  width: number
): number {
  const th = measureRichText(pdf, title, width - pt(20), {
    fontSizePx: 12.8,
    bold: true,
    lineHeight: 1.34,
  });
  const barH = th + pt(9);
  pdf
    .save()
    .lineWidth(pt(1))
    .fillColor('#c8c8c8')
    .strokeColor('#111111')
    .rect(x, y, width, barH)
    .fillAndStroke()
    .restore();
  drawRichText(pdf, title, x + pt(10), y + pt(4.5), width - pt(20), {
    fontSizePx: 12.8,
    bold: true,
    lineHeight: 1.34,
  });
  return y + barH;
}

function drawPage5(pdf: PDFKit.PDFDocument, doc: FormCDocument, assets: SpecimenAssets): void {
  pdf.addPage({ size: 'A4', margin: 0 });
  drawSpecimenFrameUnderlay(pdf);

  let y = CONTENT_Y;
  y += drawRichText(pdf, doc.nonFormCAnnexureTitle, CONTENT_X, y, CONTENT_W, {
    fontSizePx: 13,
    bold: true,
    align: 'center',
  });
  y += pt(10);
  y = drawDocHeader(pdf, doc, y, false);
  y = drawLicenseNumberRow(pdf, doc, y);

  // Section 1: Person in charge of operations
  y = drawShadedSectionBar(pdf, 'Person in charge of operations', CONTENT_X, y, CONTENT_W);
  y += pt(10);
  y = drawPersonGrid(pdf, doc.personInCharge, CONTENT_X + pt(6), y, CONTENT_W - pt(12), true);
  y += pt(14);

  // Section 2: Person responsible (Form IX)
  const effectiveResponsible = doc.sameAsPersonInCharge
    ? doc.personInCharge
    : doc.responsiblePerson;
  y = drawShadedSectionBar(
    pdf,
    'Person responsible for complying with conditions of license(The person must be same as mentioned in Form IX, as per FSS Regulations, 2011)',
    CONTENT_X,
    y,
    CONTENT_W
  );
  y += pt(10);
  y = drawPersonGrid(pdf, effectiveResponsible, CONTENT_X + pt(6), y, CONTENT_W - pt(12), false);
  y += pt(26);

  // Bottom Officer Block
  const lx = CONTENT_X + pt(8);
  const rx = CONTENT_X + CONTENT_W * 0.56;
  const rw = CONTENT_W * 0.44;
  let ly = y;
  const drawOL = (l: string, v: string) => {
    const h1 = drawRichText(pdf, l, lx, ly, pt(126), { fontSizePx: 12.2 });
    const h2 = drawRichText(pdf, v, lx + pt(128), ly, CONTENT_W * 0.34, { fontSizePx: 12.2 });
    ly += Math.max(h1, h2) + pt(7);
  };
  drawOL('Place / स्थान:', doc.nonFormCOfficerPlace);
  drawOL('Issued On / दिनांक:', doc.nonFormCIssuedOn);

  let ry = y;
  ry += drawRichText(pdf, 'Designated Officer', rx, ry, rw, { fontSizePx: 12.4, bold: true });
  ry += pt(7);
  const drawOR = (l: string, v: string) => {
    const h1 = drawRichText(pdf, l, rx, ry, pt(144), { fontSizePx: 12.2 });
    const h2 = drawRichText(pdf, v, rx + pt(146), ry, rw - pt(146), { fontSizePx: 12.2 });
    ry += Math.max(h1, h2) + pt(6);
  };
  drawOR('Date :', doc.nonFormCOfficerDateTime);
  drawOR('User Id :', doc.nonFormCOfficerUserId);
  drawOR('Verified through Mobile :', doc.nonFormCOfficerMobile);

  y = Math.max(ly, ry) + pt(22);

  // Bottom bold note with underlined blue URL
  drawRichText(pdf, `Note: ${doc.nonFormCNote}`, CONTENT_X, y, CONTENT_W, {
    fontSizePx: 12.3,
    bold: true,
    lineHeight: 1.42,
    highlightUrls: true,
  });

  drawSpecimenFrameOverlay(pdf, 5, assets);
}

function drawPage6(pdf: PDFKit.PDFDocument, doc: FormCDocument, assets: SpecimenAssets): void {
  pdf.addPage({ size: 'A4', margin: 0 });
  drawSpecimenFrameUnderlay(pdf);

  let y = CONTENT_Y + pt(16);
  y += drawRichText(pdf, doc.conditionsTitle, CONTENT_X, y, CONTENT_W, {
    fontSizePx: 23,
    bold: true,
    align: 'center',
  });
  y += pt(32);

  y += drawRichText(pdf, doc.conditionsIntro, CONTENT_X, y, CONTENT_W, {
    fontSizePx: 12.6,
    lineHeight: 1.44,
  });
  y += pt(24);

  y += drawRichText(pdf, doc.conditionsHeading, CONTENT_X, y, CONTENT_W, {
    fontSizePx: 14.2,
    bold: true,
  });
  y += pt(16);

  doc.conditionsList.forEach((clause, idx) => {
    const label = `${idx + 1}.`;
    drawRichText(pdf, label, CONTENT_X + pt(4), y, pt(22), {
      fontSizePx: 12.4,
      lineHeight: 1.44,
    });
    y += drawRichText(pdf, clause, CONTENT_X + pt(28), y, CONTENT_W - pt(28), {
      fontSizePx: 12.4,
      lineHeight: 1.44,
    });
    y += pt(11);
  });

  drawSpecimenFrameOverlay(pdf, 6, assets);
}

function drawPage7(pdf: PDFKit.PDFDocument, doc: FormCDocument, assets: SpecimenAssets): void {
  pdf.addPage({ size: 'A4', margin: 0 });
  drawSpecimenFrameUnderlay(pdf);

  let y = CONTENT_Y + pt(16);
  y += drawRichText(pdf, doc.otherConditionsTitle, CONTENT_X, y, CONTENT_W, {
    fontSizePx: 23,
    bold: true,
    align: 'center',
  });
  y += pt(32);

  doc.otherConditionsList.forEach((clause, idx) => {
    drawRichText(pdf, `${idx + 1}.`, CONTENT_X + pt(4), y, pt(22), {
      fontSizePx: 12.4,
      lineHeight: 1.45,
    });
    y += drawRichText(pdf, clause, CONTENT_X + pt(28), y, CONTENT_W - pt(28), {
      fontSizePx: 12.4,
      lineHeight: 1.45,
    });

    if (idx === 5 && doc.otherCondition6SubItems.length > 0) {
      y += pt(4);
      doc.otherCondition6SubItems.forEach((sub, sIdx) => {
        drawRichText(pdf, `${sIdx + 1}.`, CONTENT_X + pt(30), y, pt(18), {
          fontSizePx: 12.3,
          lineHeight: 1.38,
        });
        y += drawRichText(pdf, sub, CONTENT_X + pt(46), y, CONTENT_W - pt(46), {
          fontSizePx: 12.3,
          lineHeight: 1.38,
        });
        y += pt(2);
      });
    }

    y += pt(13);
  });

  drawSpecimenFrameOverlay(pdf, 7, assets);
}

export async function generateSpecimenPdfBuffer(doc: FormCDocument): Promise<Buffer> {
  const fontsDir = resolveFontsDir();
  const assets = resolveSpecimenAssets();

  return new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = [];
    const pdf = new PDFDocument({
      size: 'A4',
      margin: 0,
      autoFirstPage: true,
      compress: true,
      info: {
        Title: `FSSAI Form C Educational Specimen - ${doc.licenseNumber || 'Draft'}`,
        Author: 'Trademarkapply Specimen Editor',
        Subject: 'Educational Specimen - Not Valid for Official Use',
        Keywords: 'FSSAI, Form C, Specimen, Educational Draft',
      },
    });

    pdf.on('data', (chunk: Buffer) => chunks.push(chunk));
    pdf.on('end', () => resolve(Buffer.concat(chunks)));
    pdf.on('error', reject);

    for (const [key, fileName] of Object.entries(FONT_FILES)) {
      pdf.registerFont(key, path.join(fontsDir, fileName));
    }

    drawPage1(pdf, doc, assets);
    drawPage2(pdf, doc, assets);
    drawPage3(pdf, doc, assets);
    drawPage4(pdf, doc, assets);
    drawPage5(pdf, doc, assets);
    drawPage6(pdf, doc, assets);
    drawPage7(pdf, doc, assets);

    pdf.end();
  });
}
