import React from 'react';
import { ArrowDown, ArrowUp, Copy, Plus, Trash2, Wand2 } from 'lucide-react';
import type { FormCDocument, LicenseHistoryItem, ProductCategoryItem } from '../../types/formC';
import {
  FSSAI_KIND_OF_BUSINESS_PRESETS,
  FSSAI_PRODUCT_CATEGORIES,
  HISTORY_TYPE_PRESETS,
  ISSUING_AUTHORITY_PRESETS,
  LICENSE_CATEGORY_PRESETS,
} from '../../data/defaultSpecimen';
import {
  compareDMYDates,
  createId,
  formatLicenseCategoryShort,
  maskEmail,
  maskMobile,
  validateEmail,
  validateLicenseNumber,
  validateMobile,
} from '../../utils/formCUtils';
import { ComboField, GroupBlock, TextAreaField, TextField } from './FormControls';

interface SectionProps {
  doc: FormCDocument;
  updateDoc: (patch: Partial<FormCDocument>) => void;
}

export const FormCSection: React.FC<SectionProps> = ({ doc, updateDoc }) => {
  const dateOrderError = (() => {
    const cmp = compareDMYDates(doc.issuedOn, doc.feePaidUpto);
    if (cmp !== null && cmp >= 0) {
      return 'Fee Paid Upto must be after Issued On date.';
    }
    return null;
  })();

  const handleCategoryChange = (value: string) => {
    updateDoc({
      categoryOfLicense: value,
      licenseCategoryShort: formatLicenseCategoryShort(value),
    });
  };

  return (
    <div className="space-y-6">
      <GroupBlock
        title="Header & Authority Lines"
        subtitle="Repeated automatically on Pages 1, 3, 4, and 5"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField
            id="field-formTitle"
            label="Form Title"
            value={doc.formTitle}
            onChange={(v) => updateDoc({ formTitle: v })}
          />
          <TextField
            id="field-governmentLine"
            label="State Government"
            value={doc.governmentLine}
            onChange={(v) => updateDoc({ governmentLine: v })}
          />
        </div>
        <TextField
          id="field-departmentLine"
          label="Department Line"
          value={doc.departmentLine}
          onChange={(v) => updateDoc({ departmentLine: v })}
        />
        <TextField
          id="field-authorityLine"
          label="Authority Name"
          value={doc.authorityLine}
          onChange={(v) => updateDoc({ authorityLine: v })}
        />
        <TextField
          id="field-actLine"
          label="Act Line"
          value={doc.actLine}
          onChange={(v) => updateDoc({ actLine: v })}
        />
      </GroupBlock>

      <GroupBlock
        title="License Identification"
        subtitle="14-digit FSSAI license number synced across all annexures"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField
            id="field-licenseNumber"
            label="License Number (अनुज्ञप्ति संख्या)"
            required
            mono
            maxLength={16}
            hint={`${doc.licenseNumber.trim().length}/14 digits`}
            value={doc.licenseNumber}
            onChange={(v) => updateDoc({ licenseNumber: v })}
            error={validateLicenseNumber(doc.licenseNumber)}
          />
          <ComboField
            id="field-categoryOfLicense"
            label="4. Category of License"
            required
            options={LICENSE_CATEGORY_PRESETS}
            value={doc.categoryOfLicense}
            onChange={handleCategoryChange}
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <ComboField
            id="field-kindOfBusiness"
            label="3. Kind of Business (कारोबार का प्रकार)"
            required
            options={FSSAI_KIND_OF_BUSINESS_PRESETS}
            value={doc.kindOfBusiness}
            onChange={(v) => updateDoc({ kindOfBusiness: v })}
          />
          <TextField
            id="field-licenseCategoryShort"
            label="Subtitle Under License No."
            value={doc.licenseCategoryShort}
            onChange={(v) => updateDoc({ licenseCategoryShort: v })}
            placeholder="(State License)"
          />
        </div>
      </GroupBlock>

      <GroupBlock
        title="1 & 2. Licensee & Premises Addresses"
        subtitle="Verify spelling, landmark, district, and PIN code carefully"
      >
        <TextField
          id="field-licenseeName"
          label="1. Licensee / Firm Name"
          required
          value={doc.licenseeName}
          onChange={(v) => updateDoc({ licenseeName: v })}
        />
        <TextAreaField
          id="field-registeredOfficeAddress"
          label="Registered Office Address (पंजीकृत कार्यालय का पता)"
          required
          rows={3}
          value={doc.registeredOfficeAddress}
          onChange={(v) => updateDoc({ registeredOfficeAddress: v })}
        />
        <div className="space-y-2">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                updateDoc({ authorizedPremisesAddress: doc.registeredOfficeAddress })
              }
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] hover:underline whitespace-nowrap shrink-0"
            >
              <Copy className="h-3.5 w-3.5" />
              Copy from Registered Office
            </button>
          </div>
          <TextAreaField
            id="field-authorizedPremisesAddress"
            label="2. Address of Authorized Premises (प्राधिकृत परिसर का पता)"
            required
            rows={3}
            value={doc.authorizedPremisesAddress}
            onChange={(v) => updateDoc({ authorizedPremisesAddress: v })}
          />
        </div>
      </GroupBlock>

      <GroupBlock
        title="Issuance Details & Designated Officer"
        subtitle="Dates use DD-MM-YYYY format"
        action={
          <button
            type="button"
            onClick={() =>
              updateDoc({
                nonFormCOfficerPlace: doc.place,
                nonFormCIssuedOn: doc.issuedOn,
                nonFormCOfficerDateTime: `${doc.officerDate} ${doc.officerTime}`.trim(),
                nonFormCOfficerUserId: doc.officerUserId,
                nonFormCOfficerMobile: doc.officerVerifiedMobile,
              })
            }
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] hover:underline whitespace-nowrap shrink-0"
          >
            <Copy className="h-3.5 w-3.5" />
            Sync to Page 5 Officer Block
          </button>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <TextField
            id="field-place"
            label="Place (स्थान)"
            value={doc.place}
            onChange={(v) => updateDoc({ place: v })}
          />
          <TextField
            id="field-issuedOn"
            label="Issued On (दिनांक)"
            mono
            placeholder="DD-MM-YYYY"
            value={doc.issuedOn}
            onChange={(v) => updateDoc({ issuedOn: v })}
          />
          <TextField
            id="field-feePaidUpto"
            label="Fee Paid Upto"
            mono
            placeholder="DD-MM-YYYY"
            value={doc.feePaidUpto}
            onChange={(v) => updateDoc({ feePaidUpto: v })}
            error={dateOrderError}
          />
        </div>
        <TextField
          id="field-feePaidUptoSuffix"
          label="Fee Paid Upto Note Suffix"
          value={doc.feePaidUptoSuffix}
          onChange={(v) => updateDoc({ feePaidUptoSuffix: v })}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField
            id="field-officerDate"
            label="Officer Date"
            mono
            value={doc.officerDate}
            onChange={(v) => updateDoc({ officerDate: v })}
          />
          <TextField
            id="field-officerTime"
            label="Officer Time"
            mono
            value={doc.officerTime}
            onChange={(v) => updateDoc({ officerTime: v })}
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField
            id="field-officerUserId"
            label="Officer User Id"
            mono
            value={doc.officerUserId}
            onChange={(v) => updateDoc({ officerUserId: v })}
          />
          <TextField
            id="field-officerVerifiedMobile"
            label="Verified Through Mobile (Masked)"
            mono
            value={doc.officerVerifiedMobile}
            onChange={(v) => updateDoc({ officerVerifiedMobile: v })}
          />
        </div>
      </GroupBlock>

      <GroupBlock title="Statutory Grant Line & Annexures">
        <TextAreaField
          id="field-legalGrantClause"
          label="Legal Grant Clause (English + Hindi)"
          rows={3}
          value={doc.legalGrantClause}
          onChange={(v) => updateDoc({ legalGrantClause: v })}
        />
        <TextField
          id="field-qrHeading"
          label="App QR Section Caption"
          value={doc.qrHeading}
          onChange={(v) => updateDoc({ qrHeading: v })}
        />
      </GroupBlock>
    </div>
  );
};

export const NotesSection: React.FC<SectionProps> = ({ doc, updateDoc }) => {
  const handleAutoMask = () => {
    const email = maskEmail(doc.personInCharge.emailId);
    const mobile = maskMobile(doc.personInCharge.mobileNo);
    updateDoc({
      commEmail1: email,
      commEmail2: email,
      commMobile1: mobile,
      commMobile2: mobile,
    });
  };

  return (
    <div className="space-y-6">
      <GroupBlock
        title="FoSCoS Communication Contacts (Note 4, Page 2)"
        subtitle="Displayed in masked format matching the specimen PDF"
        action={
          <button
            type="button"
            onClick={handleAutoMask}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Wand2 className="h-3.5 w-3.5" />
            Auto-mask from Page 5
          </button>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField
            id="field-commEmail1"
            label="Communication Email 1"
            mono
            value={doc.commEmail1}
            onChange={(v) => updateDoc({ commEmail1: v })}
            error={validateEmail(doc.commEmail1, true)}
          />
          <TextField
            id="field-commEmail2"
            label="Communication Email 2"
            mono
            value={doc.commEmail2}
            onChange={(v) => updateDoc({ commEmail2: v })}
            error={validateEmail(doc.commEmail2, true)}
          />
          <TextField
            id="field-commMobile1"
            label="Communication Mobile 1"
            mono
            value={doc.commMobile1}
            onChange={(v) => updateDoc({ commMobile1: v })}
            error={validateMobile(doc.commMobile1, true)}
          />
          <TextField
            id="field-commMobile2"
            label="Communication Mobile 2"
            mono
            value={doc.commMobile2}
            onChange={(v) => updateDoc({ commMobile2: v })}
            error={validateMobile(doc.commMobile2, true)}
          />
        </div>
        <TextField
          id="field-note4Suffix"
          label="Note 4 Closing Sentence"
          value={doc.note4Suffix}
          onChange={(v) => updateDoc({ note4Suffix: v })}
        />
      </GroupBlock>

      <GroupBlock title="Page 1 & Page 2 Notes Text" subtitle="Edit any wording if correction is needed">
        <TextAreaField
          id="field-note1"
          label="Note 1 (Shown on Page 1)"
          rows={4}
          value={doc.note1}
          onChange={(v) => updateDoc({ note1: v })}
        />
        <TextAreaField
          id="field-note2"
          label="Note 2 (Shown on Page 1)"
          rows={2}
          value={doc.note2}
          onChange={(v) => updateDoc({ note2: v })}
        />
        <TextAreaField
          id="field-note3"
          label="Note 3 (Shown on Page 2)"
          rows={2}
          value={doc.note3}
          onChange={(v) => updateDoc({ note3: v })}
        />
      </GroupBlock>
    </div>
  );
};

export const ProductsSection: React.FC<SectionProps> = ({ doc, updateDoc }) => {
  const updateProducts = (next: ProductCategoryItem[]) => {
    updateDoc({
      products: next.map((p, idx) => ({ ...p, slNo: idx + 1 })),
    });
  };

  const addRow = () => {
    updateProducts([
      ...doc.products,
      { id: createId('prod'), slNo: doc.products.length + 1, category: '' },
    ]);
  };

  const moveRow = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= doc.products.length) return;
    const copy = [...doc.products];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    updateProducts(copy);
  };

  return (
    <div id="field-products-section" className="space-y-6">
      <GroupBlock
        title="Product Annexure (Page 3)"
        subtitle="Kind of Business automatically mirrors Page 1 Field 3"
        action={
          <button
            type="button"
            onClick={addRow}
            className="inline-flex items-center gap-1 rounded-md bg-[#2563EB] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1D4ED8] whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Category
          </button>
        }
      >
        <TextField
          id="field-productAnnexureTitle"
          label="Annexure Heading"
          value={doc.productAnnexureTitle}
          onChange={(v) => updateDoc({ productAnnexureTitle: v })}
        />

        {doc.products.length === 0 ? (
          <div className="rounded-md border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm text-slate-600">
            No food product categories listed. Click &ldquo;Add Category&rdquo; to insert a row.
          </div>
        ) : (
          <div className="space-y-3">
            {doc.products.map((item, idx) => (
              <div
                key={item.id}
                className="flex flex-col gap-2 rounded-md border border-slate-200 bg-slate-50/70 p-3 sm:flex-row sm:items-end"
              >
                <div className="flex-1">
                  <ComboField
                    id={`field-product-${idx}`}
                    label={`Sl.No. ${idx + 1} — Food Product Category`}
                    required
                    options={FSSAI_PRODUCT_CATEGORIES}
                    value={item.category}
                    placeholder="Select or type FSSAI category..."
                    onChange={(v) => {
                      const next = doc.products.map((p, i) =>
                        i === idx ? { ...p, category: v } : p
                      );
                      updateProducts(next);
                    }}
                  />
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label={`Move product ${idx + 1} up`}
                    disabled={idx === 0}
                    onClick={() => moveRow(idx, -1)}
                    className="flex h-9 w-8 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move product ${idx + 1} down`}
                    disabled={idx === doc.products.length - 1}
                    onClick={() => moveRow(idx, 1)}
                    className="flex h-9 w-8 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete product ${idx + 1}`}
                    onClick={() => updateProducts(doc.products.filter((_, i) => i !== idx))}
                    className="flex h-9 w-8 items-center justify-center rounded-md border border-red-200 bg-white text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </GroupBlock>
    </div>
  );
};

export const HistorySection: React.FC<SectionProps> = ({ doc, updateDoc }) => {
  const addRow = () => {
    const newRow: LicenseHistoryItem = {
      id: createId('hist'),
      issuedOn: doc.issuedOn,
      feePaidOn: doc.issuedOn,
      feePaidUpto: doc.feePaidUpto,
      feePaid: '5000 INR',
      type: 'Renewal',
      issuingAuthority:
        doc.categoryOfLicense.toLowerCase().includes('central')
          ? 'Central Licensing Authority'
          : 'State Licensing Authority',
    };
    updateDoc({ history: [...doc.history, newRow] });
  };

  const patchRow = (idx: number, patch: Partial<LicenseHistoryItem>) => {
    updateDoc({
      history: doc.history.map((row, i) => (i === idx ? { ...row, ...patch } : row)),
    });
  };

  return (
    <div id="field-history-section" className="space-y-6">
      <GroupBlock
        title="License History Table (Page 4)"
        subtitle="Add renewals, modifications, or fee receipt rows"
        action={
          <button
            type="button"
            onClick={addRow}
            className="inline-flex items-center gap-1 rounded-md bg-[#2563EB] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1D4ED8] whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            Add History Row
          </button>
        }
      >
        <TextField
          id="field-historyAnnexureTitle"
          label="Annexure Heading"
          value={doc.historyAnnexureTitle}
          onChange={(v) => updateDoc({ historyAnnexureTitle: v })}
        />

        {doc.history.length === 0 ? (
          <div className="rounded-md border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm text-slate-600">
            No history entries added. Click &ldquo;Add History Row&rdquo; above.
          </div>
        ) : (
          <div className="space-y-4">
            {doc.history.map((row, idx) => (
              <div
                key={row.id}
                id={`field-history-${idx}`}
                className="space-y-3 rounded-md border border-slate-200 bg-slate-50/70 p-3.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">Entry #{idx + 1}</span>
                  <button
                    type="button"
                    aria-label={`Delete history entry ${idx + 1}`}
                    onClick={() => updateDoc({ history: doc.history.filter((_, i) => i !== idx) })}
                    className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <TextField
                    id={`field-hist-issued-${idx}`}
                    label="Issued On"
                    mono
                    value={row.issuedOn}
                    onChange={(v) => patchRow(idx, { issuedOn: v })}
                  />
                  <TextField
                    id={`field-hist-paidOn-${idx}`}
                    label="Fee Paid On"
                    mono
                    value={row.feePaidOn}
                    onChange={(v) => patchRow(idx, { feePaidOn: v })}
                  />
                  <TextField
                    id={`field-hist-upto-${idx}`}
                    label="Fee Paid Upto"
                    mono
                    value={row.feePaidUpto}
                    onChange={(v) => patchRow(idx, { feePaidUpto: v })}
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <TextField
                    id={`field-hist-fee-${idx}`}
                    label="Fee Paid"
                    mono
                    placeholder="5000 INR"
                    value={row.feePaid}
                    onChange={(v) => patchRow(idx, { feePaid: v })}
                  />
                  <ComboField
                    id={`field-hist-type-${idx}`}
                    label="Type"
                    options={HISTORY_TYPE_PRESETS}
                    value={row.type}
                    onChange={(v) => patchRow(idx, { type: v })}
                  />
                  <ComboField
                    id={`field-hist-auth-${idx}`}
                    label="Issuing Authority"
                    options={ISSUING_AUTHORITY_PRESETS}
                    value={row.issuingAuthority}
                    onChange={(v) => patchRow(idx, { issuingAuthority: v })}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </GroupBlock>

      <GroupBlock title="Annexure Notes (1 to 5)" subtitle="All statutory notes shown under the table on Page 4">
        {doc.historyNotes.map((note, idx) => (
          <TextAreaField
            key={idx}
            id={`field-hist-note-${idx}`}
            label={`Note ${idx + 1}`}
            rows={3}
            value={note}
            onChange={(v) => {
              const next = [...doc.historyNotes];
              next[idx] = v;
              updateDoc({ historyNotes: next });
            }}
          />
        ))}
      </GroupBlock>
    </div>
  );
};
