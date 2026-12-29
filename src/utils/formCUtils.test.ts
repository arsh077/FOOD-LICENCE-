import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultSpecimen } from '../data/defaultSpecimen';
import {
  validateLicenseNumber,
  validatePinCode,
  validateMobile,
  validateEmail,
  validatePanNumber,
  parseDMYDate,
  compareDMYDates,
  maskEmail,
  maskMobile,
  formatLicenseCategoryShort,
  runFormAudit,
  sanitizeDraftData,
} from './formCUtils';

test('default specimen passes full 7-page audit with zero errors', () => {
  const doc = createDefaultSpecimen();
  const issues = runFormAudit(doc);
  const errors = issues.filter((i) => i.severity === 'error');
  assert.equal(errors.length, 0, `Unexpected errors: ${JSON.stringify(errors)}`);
});

test('validateLicenseNumber accepts 14 digits and rejects wrong length or alpha', () => {
  assert.equal(validateLicenseNumber('12826015000118'), null);
  assert.ok(validateLicenseNumber('12345'));
  assert.ok(validateLicenseNumber('1282601500011A'));
  assert.ok(validateLicenseNumber(''));
});

test('validatePinCode enforces valid 6-digit Indian PIN code', () => {
  assert.equal(validatePinCode('721655'), null);
  assert.ok(validatePinCode('021655'));
  assert.ok(validatePinCode('7216'));
  assert.ok(validatePinCode('ABCDEF'));
});

test('validateMobile handles real and masked FoSCoS mobile strings', () => {
  assert.equal(validateMobile('8910790375'), null);
  assert.ok(validateMobile('12345'));
  assert.equal(validateMobile('89xxxxx375', true), null);
  assert.ok(validateMobile('89xxxxx375', false));
});

test('validateEmail handles standard and masked emails', () => {
  assert.equal(validateEmail('legalsuccessindia@gmail.com'), null);
  assert.ok(validateEmail('not-an-email'));
  assert.equal(validateEmail('lexxxxxxxxxxxxxxxxxxxxxcom', true), null);
});

test('validatePanNumber enforces Indian PAN format', () => {
  assert.equal(validatePanNumber('IKYPS0888E'), null);
  assert.equal(validatePanNumber('ikyps0888e'), null);
  assert.ok(validatePanNumber('12345ABCDE'));
  assert.ok(validatePanNumber('IKYPS088'));
});

test('parseDMYDate and compareDMYDates validate calendar dates accurately', () => {
  assert.ok(parseDMYDate('11-08-2026'));
  assert.equal(parseDMYDate('32-08-2026'), null);
  assert.equal(parseDMYDate('2026-08-11'), null);
  assert.equal(compareDMYDates('11-08-2026', '10-08-2027'), -1);
  assert.equal(compareDMYDates('10-08-2027', '11-08-2026'), 1);
  assert.equal(compareDMYDates('11-08-2026', '11-08-2026'), 0);
});

test('maskEmail and maskMobile match FoSCoS specimen masking style', () => {
  const maskedE = maskEmail('legalsuccessindia@gmail.com');
  assert.ok(maskedE.startsWith('le'));
  assert.ok(maskedE.endsWith('com'));
  assert.ok(maskedE.includes('xxxxx'));

  assert.equal(maskMobile('8910790375'), '89xxxxx375');
});

test('formatLicenseCategoryShort wraps label in parentheses once', () => {
  assert.equal(formatLicenseCategoryShort('State License'), '(State License)');
  assert.equal(formatLicenseCategoryShort('(Central License)'), '(Central License)');
});

test('runFormAudit catches invalid date order, bad PIN, and empty products', () => {
  const doc = createDefaultSpecimen();
  doc.licenseNumber = '123';
  doc.feePaidUpto = '10-08-2025';
  doc.personInCharge.pinCode = '99';
  doc.products = [];

  const issues = runFormAudit(doc);
  const ids = issues.map((i) => i.id);
  assert.ok(ids.includes('lic-no'));
  assert.ok(ids.includes('date-order'));
  assert.ok(ids.includes('pic-pin'));
  assert.ok(ids.includes('prod-empty'));
});

test('sanitizeDraftData merges partial imported JSON safely with defaults', () => {
  const partial = { licenseeName: 'M/S TEST BAKERY', licenseNumber: '11122233344455' };
  const merged = sanitizeDraftData(partial);
  assert.equal(merged.licenseeName, 'M/S TEST BAKERY');
  assert.equal(merged.licenseNumber, '11122233344455');
  assert.equal(merged.conditionsList.length, 14);
  assert.equal(merged.otherCondition6SubItems.length, 7);
});
