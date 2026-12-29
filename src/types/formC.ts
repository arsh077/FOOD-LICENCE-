export interface ProductCategoryItem {
  id: string;
  slNo: number;
  category: string;
}

export interface LicenseHistoryItem {
  id: string;
  issuedOn: string;
  feePaidOn: string;
  feePaidUpto: string;
  feePaid: string;
  type: string;
  issuingAuthority: string;
}

export interface PersonDetails {
  name: string;
  qualification: string;
  contactNo: string;
  mobileNo: string;
  emailId: string;
  address: string;
  state: string;
  district: string;
  pinCode: string;
  photoIdCard: string;
  photoIdNo: string;
  photoIdExpiryDate: string;
  fostacNo?: string;
}

export interface FormCDocument {
  // Header metadata (repeated on pages 1, 3, 4, 5)
  formTitle: string;
  governmentLine: string;
  departmentLine: string;
  authorityLine: string;
  actLine: string;

  // Core license identification
  licenseNumber: string;
  licenseCategoryShort: string; // e.g. "(State License)"

  // Page 1 — Form C Fields 1-4
  licenseeName: string;
  registeredOfficeAddress: string;
  authorizedPremisesAddress: string;
  kindOfBusiness: string;
  categoryOfLicense: string;
  legalGrantClause: string;

  // Page 1 — Meta & Designated Officer
  place: string;
  issuedOn: string;
  feePaidUpto: string;
  feePaidUptoSuffix: string;
  officerDate: string;
  officerTime: string;
  officerUserId: string;
  officerVerifiedMobile: string;

  // Page 1 — Annexures list & QR caption
  annexuresList: string[];
  qrHeading: string;

  // Page 1 & 2 — Notes
  note1: string;
  note2: string;
  note3: string;
  commEmail1: string;
  commEmail2: string;
  commMobile1: string;
  commMobile2: string;
  note4Suffix: string;

  // Page 3 — Product Annexure
  productAnnexureTitle: string;
  products: ProductCategoryItem[];

  // Page 4 — License History Annexure
  historyAnnexureTitle: string;
  history: LicenseHistoryItem[];
  historyNotes: string[];

  // Page 5 — Non-Form C Annexure
  nonFormCAnnexureTitle: string;
  personInCharge: PersonDetails;
  sameAsPersonInCharge: boolean;
  responsiblePerson: PersonDetails;
  nonFormCOfficerPlace: string;
  nonFormCIssuedOn: string;
  nonFormCOfficerDateTime: string;
  nonFormCOfficerUserId: string;
  nonFormCOfficerMobile: string;
  nonFormCNote: string;

  // Page 6 — Condition of License
  conditionsTitle: string;
  conditionsIntro: string;
  conditionsHeading: string;
  conditionsList: string[];

  // Page 7 — Other Condition
  otherConditionsTitle: string;
  otherConditionsList: string[];
  otherCondition6SubItems: string[];
}

export interface SavedDraft {
  id: string;
  name: string;
  updatedAt: string;
  data: FormCDocument;
}

export type EditorSectionId =
  | 'form-c'
  | 'notes'
  | 'products'
  | 'history'
  | 'non-form-c'
  | 'conditions'
  | 'other-conditions';

export type WorkspaceTab = 'editor' | 'preview' | 'drafts' | 'validation';

export type AuditSeverity = 'error' | 'warning' | 'info';

export interface AuditIssue {
  id: string;
  page: number;
  section: EditorSectionId;
  fieldId: string;
  fieldLabel: string;
  severity: AuditSeverity;
  message: string;
}
