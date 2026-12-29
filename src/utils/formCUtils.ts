import type { AuditIssue, FormCDocument } from '../types/formC';
import { createDefaultSpecimen } from '../data/defaultSpecimen';

export function validateLicenseNumber(value: string): string | null {
  const cleaned = value.trim();
  if (!cleaned) return 'License Number is required.';
  if (!/^\d{14}$/.test(cleaned)) {
    return `License Number should be exactly 14 digits (currently ${cleaned.length} characters).`;
  }
  return null;
}

export function validatePinCode(value: string): string | null {
  const cleaned = value.trim();
  if (!cleaned) return 'Pin Code is required.';
  if (!/^[1-9]\d{5}$/.test(cleaned)) {
    return 'Pin Code must be a valid 6-digit Indian postal code.';
  }
  return null;
}

export function validateMobile(value: string, allowMasked = false): string | null {
  const cleaned = value.trim();
  if (!cleaned) return 'Mobile number is required.';
  if (allowMasked && /^[0-9xX]{10}$/.test(cleaned)) return null;
  if (!/^[6-9]\d{9}$/.test(cleaned)) {
    return 'Enter a valid 10-digit Indian mobile number.';
  }
  return null;
}

export function validateEmail(value: string, allowMasked = false): string | null {
  const cleaned = value.trim();
  if (!cleaned) return 'Email address is required.';
  if (allowMasked && /x{3,}/i.test(cleaned)) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleaned)) {
    return 'Enter a valid email address.';
  }
  return null;
}

export function validatePanNumber(value: string): string | null {
  const cleaned = value.trim().toUpperCase();
  if (!cleaned) return 'PAN number is required.';
  if (!/^[A-Z]{5}\d{4}[A-Z]$/.test(cleaned)) {
    return 'PAN format must be 5 letters, 4 digits, 1 letter (e.g. IKYPS0888E).';
  }
  return null;
}

export function parseDMYDate(value: string): Date | null {
  const match = value.trim().match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

export function compareDMYDates(first: string, second: string): number | null {
  const d1 = parseDMYDate(first);
  const d2 = parseDMYDate(second);
  if (!d1 || !d2) return null;
  if (d1.getTime() < d2.getTime()) return -1;
  if (d1.getTime() > d2.getTime()) return 1;
  return 0;
}

export function maskEmail(email: string): string {
  const trimmed = email.trim();
  if (!trimmed) return '';
  if (trimmed.length <= 5) return 'x'.repeat(trimmed.length);
  const start = trimmed.slice(0, 2);
  const end = trimmed.slice(-3);
  const maskedLen = Math.max(8, trimmed.length - 5);
  return `${start}${'x'.repeat(maskedLen)}${end}`;
}

export function maskMobile(mobile: string): string {
  const digits = mobile.replace(/\D/g, '');
  if (digits.length < 5) return 'x'.repeat(Math.max(digits.length, 6));
  const start = digits.slice(0, 2);
  const end = digits.slice(-3);
  const middleLen = Math.max(3, digits.length - 5);
  return `${start}${'x'.repeat(middleLen)}${end}`;
}

export function formatLicenseCategoryShort(category: string): string {
  const clean = category.trim();
  if (!clean) return '';
  if (clean.startsWith('(') && clean.endsWith(')')) return clean;
  return `(${clean})`;
}

export function runFormAudit(doc: FormCDocument): AuditIssue[] {
  const issues: AuditIssue[] = [];

  // Page 1 checks
  const licErr = validateLicenseNumber(doc.licenseNumber);
  if (licErr) {
    issues.push({
      id: 'lic-no',
      page: 1,
      section: 'form-c',
      fieldId: 'field-licenseNumber',
      fieldLabel: 'License Number',
      severity: 'error',
      message: licErr,
    });
  }

  if (!doc.licenseeName.trim()) {
    issues.push({
      id: 'licensee-name',
      page: 1,
      section: 'form-c',
      fieldId: 'field-licenseeName',
      fieldLabel: 'Licensee Name',
      severity: 'error',
      message: 'Name of Licensee / Business is required.',
    });
  }

  if (!doc.registeredOfficeAddress.trim()) {
    issues.push({
      id: 'reg-addr',
      page: 1,
      section: 'form-c',
      fieldId: 'field-registeredOfficeAddress',
      fieldLabel: 'Registered Office Address',
      severity: 'error',
      message: 'Registered office address is required.',
    });
  }

  if (!doc.authorizedPremisesAddress.trim()) {
    issues.push({
      id: 'auth-addr',
      page: 1,
      section: 'form-c',
      fieldId: 'field-authorizedPremisesAddress',
      fieldLabel: 'Authorized Premises Address',
      severity: 'error',
      message: 'Authorized premises address is required.',
    });
  }

  if (!doc.kindOfBusiness.trim()) {
    issues.push({
      id: 'kob',
      page: 1,
      section: 'form-c',
      fieldId: 'field-kindOfBusiness',
      fieldLabel: 'Kind of Business',
      severity: 'error',
      message: 'Kind of Business cannot be empty.',
    });
  }

  if (!doc.place.trim()) {
    issues.push({
      id: 'place',
      page: 1,
      section: 'form-c',
      fieldId: 'field-place',
      fieldLabel: 'Place',
      severity: 'warning',
      message: 'Issuance place is blank.',
    });
  }

  const issuedDate = parseDMYDate(doc.issuedOn);
  const feeUptoDate = parseDMYDate(doc.feePaidUpto);
  if (!issuedDate) {
    issues.push({
      id: 'issued-date',
      page: 1,
      section: 'form-c',
      fieldId: 'field-issuedOn',
      fieldLabel: 'Issued On',
      severity: 'warning',
      message: 'Use DD-MM-YYYY format for Issued On date.',
    });
  }
  if (!feeUptoDate) {
    issues.push({
      id: 'fee-upto-date',
      page: 1,
      section: 'form-c',
      fieldId: 'field-feePaidUpto',
      fieldLabel: 'Fee Paid Upto',
      severity: 'warning',
      message: 'Use DD-MM-YYYY format for Fee Paid Upto date.',
    });
  }
  if (issuedDate && feeUptoDate && feeUptoDate.getTime() <= issuedDate.getTime()) {
    issues.push({
      id: 'date-order',
      page: 1,
      section: 'form-c',
      fieldId: 'field-feePaidUpto',
      fieldLabel: 'Fee Paid Upto',
      severity: 'error',
      message: 'Fee Paid Upto date must be later than the Issued On date.',
    });
  }

  if (doc.officerUserId.trim() && !/^\d+$/.test(doc.officerUserId.trim())) {
    issues.push({
      id: 'officer-uid',
      page: 1,
      section: 'form-c',
      fieldId: 'field-officerUserId',
      fieldLabel: 'Designated Officer User Id',
      severity: 'warning',
      message: 'User Id normally contains numeric digits only.',
    });
  }

  // Page 2 checks
  const commEmail1Err = validateEmail(doc.commEmail1, true);
  if (commEmail1Err) {
    issues.push({
      id: 'comm-email-1',
      page: 2,
      section: 'notes',
      fieldId: 'field-commEmail1',
      fieldLabel: 'FoSCoS Communication Email 1',
      severity: 'warning',
      message: commEmail1Err,
    });
  }
  const commMobile1Err = validateMobile(doc.commMobile1, true);
  if (commMobile1Err) {
    issues.push({
      id: 'comm-mobile-1',
      page: 2,
      section: 'notes',
      fieldId: 'field-commMobile1',
      fieldLabel: 'FoSCoS Communication Mobile 1',
      severity: 'warning',
      message: commMobile1Err,
    });
  }

  // Page 3 checks
  if (doc.products.length === 0) {
    issues.push({
      id: 'prod-empty',
      page: 3,
      section: 'products',
      fieldId: 'field-products-section',
      fieldLabel: 'Product Annexure Table',
      severity: 'error',
      message: 'At least one Food Product Category row is required.',
    });
  } else {
    doc.products.forEach((p, idx) => {
      if (!p.category.trim()) {
        issues.push({
          id: `prod-cat-${p.id}`,
          page: 3,
          section: 'products',
          fieldId: `field-product-${idx}`,
          fieldLabel: `Product Row ${idx + 1}`,
          severity: 'error',
          message: `Product Category in row ${idx + 1} cannot be empty.`,
        });
      }
    });
  }

  // Page 4 checks
  if (doc.history.length === 0) {
    issues.push({
      id: 'hist-empty',
      page: 4,
      section: 'history',
      fieldId: 'field-history-section',
      fieldLabel: 'License History Table',
      severity: 'error',
      message: 'At least one License History entry is required.',
    });
  } else {
    doc.history.forEach((h, idx) => {
      const cmp = compareDMYDates(h.issuedOn, h.feePaidUpto);
      if (cmp !== null && cmp >= 0) {
        issues.push({
          id: `hist-date-${h.id}`,
          page: 4,
          section: 'history',
          fieldId: `field-history-${idx}`,
          fieldLabel: `History Row ${idx + 1} Dates`,
          severity: 'error',
          message: `Row ${idx + 1}: Fee Paid Upto (${h.feePaidUpto}) should be after Issued On (${h.issuedOn}).`,
        });
      }
      if (!h.feePaid.trim()) {
        issues.push({
          id: `hist-fee-${h.id}`,
          page: 4,
          section: 'history',
          fieldId: `field-history-${idx}`,
          fieldLabel: `History Row ${idx + 1} Fee`,
          severity: 'warning',
          message: `Row ${idx + 1}: Fee Paid amount is empty.`,
        });
      }
    });
  }

  // Page 5 checks — Person in charge
  const pic = doc.personInCharge;
  if (!pic.name.trim()) {
    issues.push({
      id: 'pic-name',
      page: 5,
      section: 'non-form-c',
      fieldId: 'field-pic-name',
      fieldLabel: 'Person in Charge Name',
      severity: 'error',
      message: 'Name of person in charge of operations is required.',
    });
  }
  const picMobErr = validateMobile(pic.mobileNo, false);
  if (picMobErr) {
    issues.push({
      id: 'pic-mobile',
      page: 5,
      section: 'non-form-c',
      fieldId: 'field-pic-mobileNo',
      fieldLabel: 'Person in Charge Mobile',
      severity: 'error',
      message: picMobErr,
    });
  }
  const picEmailErr = validateEmail(pic.emailId, false);
  if (picEmailErr) {
    issues.push({
      id: 'pic-email',
      page: 5,
      section: 'non-form-c',
      fieldId: 'field-pic-emailId',
      fieldLabel: 'Person in Charge Email',
      severity: 'error',
      message: picEmailErr,
    });
  }
  const picPinErr = validatePinCode(pic.pinCode);
  if (picPinErr) {
    issues.push({
      id: 'pic-pin',
      page: 5,
      section: 'non-form-c',
      fieldId: 'field-pic-pinCode',
      fieldLabel: 'Person in Charge Pin Code',
      severity: 'error',
      message: picPinErr,
    });
  }
  if (pic.photoIdCard.toLowerCase().includes('pan')) {
    const panErr = validatePanNumber(pic.photoIdNo);
    if (panErr) {
      issues.push({
        id: 'pic-pan',
        page: 5,
        section: 'non-form-c',
        fieldId: 'field-pic-photoIdNo',
        fieldLabel: 'Person in Charge PAN No',
        severity: 'error',
        message: panErr,
      });
    }
  } else if (!pic.photoIdNo.trim()) {
    issues.push({
      id: 'pic-id',
      page: 5,
      section: 'non-form-c',
      fieldId: 'field-pic-photoIdNo',
      fieldLabel: 'Person in Charge Photo ID No',
      severity: 'error',
      message: 'Photo ID Number is required.',
    });
  }

  // Page 5 checks — Responsible person (Form IX) when separate
  if (!doc.sameAsPersonInCharge) {
    const rp = doc.responsiblePerson;
    if (!rp.name.trim()) {
      issues.push({
        id: 'rp-name',
        page: 5,
        section: 'non-form-c',
        fieldId: 'field-rp-name',
        fieldLabel: 'Form IX Responsible Person Name',
        severity: 'error',
        message: 'Name of responsible person (Form IX) is required.',
      });
    }
    const rpMobErr = validateMobile(rp.mobileNo, false);
    if (rpMobErr) {
      issues.push({
        id: 'rp-mobile',
        page: 5,
        section: 'non-form-c',
        fieldId: 'field-rp-mobileNo',
        fieldLabel: 'Form IX Mobile',
        severity: 'error',
        message: rpMobErr,
      });
    }
    const rpPinErr = validatePinCode(rp.pinCode);
    if (rpPinErr) {
      issues.push({
        id: 'rp-pin',
        page: 5,
        section: 'non-form-c',
        fieldId: 'field-rp-pinCode',
        fieldLabel: 'Form IX Pin Code',
        severity: 'error',
        message: rpPinErr,
      });
    }
    if (rp.photoIdCard.toLowerCase().includes('pan')) {
      const rpPanErr = validatePanNumber(rp.photoIdNo);
      if (rpPanErr) {
        issues.push({
          id: 'rp-pan',
          page: 5,
          section: 'non-form-c',
          fieldId: 'field-rp-photoIdNo',
          fieldLabel: 'Form IX PAN No',
          severity: 'error',
          message: rpPanErr,
        });
      }
    }
  }

  // Category vs Issuing Authority alignment hint
  const catLower = doc.categoryOfLicense.toLowerCase();
  const firstAuth = doc.history[0]?.issuingAuthority.toLowerCase() ?? '';
  if (catLower.includes('state') && firstAuth.includes('central')) {
    issues.push({
      id: 'auth-mismatch',
      page: 4,
      section: 'history',
      fieldId: 'field-history-0',
      fieldLabel: 'Category / Authority Match',
      severity: 'warning',
      message: 'Category is State License, but License History lists Central Licensing Authority.',
    });
  } else if (catLower.includes('central') && firstAuth.includes('state')) {
    issues.push({
      id: 'auth-mismatch',
      page: 4,
      section: 'history',
      fieldId: 'field-history-0',
      fieldLabel: 'Category / Authority Match',
      severity: 'warning',
      message: 'Category is Central License, but License History lists State Licensing Authority.',
    });
  }

  return issues;
}

export function sanitizeDraftData(input: unknown): FormCDocument {
  const base = createDefaultSpecimen();
  if (!input || typeof input !== 'object') return base;
  const src = input as Partial<FormCDocument>;

  const merged: FormCDocument = {
    ...base,
    ...src,
    annexuresList: Array.isArray(src.annexuresList) ? src.annexuresList : base.annexuresList,
    products: Array.isArray(src.products) ? src.products : base.products,
    history: Array.isArray(src.history) ? src.history : base.history,
    historyNotes: Array.isArray(src.historyNotes) ? src.historyNotes : base.historyNotes,
    conditionsList: Array.isArray(src.conditionsList) ? src.conditionsList : base.conditionsList,
    otherConditionsList: Array.isArray(src.otherConditionsList)
      ? src.otherConditionsList
      : base.otherConditionsList,
    otherCondition6SubItems: Array.isArray(src.otherCondition6SubItems)
      ? src.otherCondition6SubItems
      : base.otherCondition6SubItems,
    personInCharge: {
      ...base.personInCharge,
      ...(src.personInCharge && typeof src.personInCharge === 'object' ? src.personInCharge : {}),
    },
    responsiblePerson: {
      ...base.responsiblePerson,
      ...(src.responsiblePerson && typeof src.responsiblePerson === 'object'
        ? src.responsiblePerson
        : {}),
    },
  };

  return merged;
}

export function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
