import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultSpecimen } from '../data/defaultSpecimen.ts';
import { generateSpecimenPdfBuffer } from './pdfGenerator.ts';

test('generates 7-page selectable PDF with 3 deduplicated specimen image stamps', async () => {
  const doc = createDefaultSpecimen();
  const buf = await generateSpecimenPdfBuffer(doc);
  const latin = buf.toString('latin1');

  assert.ok(buf.length > 20_000, `Expected non-empty PDF, got ${buf.length} bytes`);
  assert.equal(latin.slice(0, 5), '%PDF-', 'Expected standard PDF header');

  const pageMatches = latin.match(/\/Type\s*\/Page(?!s)\b/g) ?? [];
  assert.equal(pageMatches.length, 7, `Expected 7 pages, found ${pageMatches.length}`);

  const imageMatches = latin.match(/\/Subtype\s*\/Image\b/g) ?? [];
  assert.equal(
    imageMatches.length,
    6,
    `Expected 3 deduplicated specimen image stamps + SMasks (6 XObjects), found ${imageMatches.length}`
  );

  const fontMatches = latin.match(/\/Type\s*\/Font\b/g) ?? [];
  assert.ok(fontMatches.length >= 4, `Expected embedded fonts, found ${fontMatches.length}`);
});

test('generates clean 7-page PDF when optional lists are empty and responsible person differs', async () => {
  const doc = createDefaultSpecimen();
  doc.products = [];
  doc.history = [];
  doc.sameAsPersonInCharge = false;
  doc.responsiblePerson = {
    ...doc.personInCharge,
    name: 'ANITA SHARMA',
    qualification: 'B.SC FOOD TECH',
    mobileNo: '9876543210',
    emailId: 'anita.example@domain.in',
  };

  const buf = await generateSpecimenPdfBuffer(doc);
  const latin = buf.toString('latin1');
  const pageMatches = latin.match(/\/Type\s*\/Page(?!s)\b/g) ?? [];
  assert.equal(pageMatches.length, 7);
});
