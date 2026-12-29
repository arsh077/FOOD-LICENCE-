import React from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Trash2 } from 'lucide-react';
import type { FormCDocument, PersonDetails } from '../../types/formC';
import {
  INDIAN_STATES,
  PHOTO_ID_PRESETS,
  createDefaultSpecimen,
} from '../../data/defaultSpecimen';
import {
  validateEmail,
  validateMobile,
  validatePanNumber,
  validatePinCode,
} from '../../utils/formCUtils';
import { ComboField, GroupBlock, TextAreaField, TextField } from './FormControls';

interface SectionProps {
  doc: FormCDocument;
  updateDoc: (patch: Partial<FormCDocument>) => void;
}

const PersonFormFields: React.FC<{
  prefix: 'pic' | 'rp';
  person: PersonDetails;
  showFostac?: boolean;
  onChange: (patch: Partial<PersonDetails>) => void;
}> = ({ prefix, person, showFostac = false, onChange }) => {
  const isPan = person.photoIdCard.toLowerCase().includes('pan');
  const idError = isPan
    ? validatePanNumber(person.photoIdNo)
    : !person.photoIdNo.trim()
      ? 'Photo ID number is required.'
      : null;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField
          id={`field-${prefix}-name`}
          label="Full Name"
          required
          value={person.name}
          onChange={(v) => onChange({ name: v })}
        />
        <TextField
          id={`field-${prefix}-qualification`}
          label="Qualification"
          value={person.qualification}
          onChange={(v) => onChange({ qualification: v })}
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField
          id={`field-${prefix}-contactNo`}
          label="Contact No"
          mono
          value={person.contactNo}
          onChange={(v) => onChange({ contactNo: v })}
        />
        <TextField
          id={`field-${prefix}-mobileNo`}
          label="Mobile No"
          required
          mono
          value={person.mobileNo}
          onChange={(v) => onChange({ mobileNo: v })}
          error={validateMobile(person.mobileNo, false)}
        />
      </div>
      <TextField
        id={`field-${prefix}-emailId`}
        label="Email-ID"
        required
        value={person.emailId}
        onChange={(v) => onChange({ emailId: v })}
        error={validateEmail(person.emailId, false)}
      />
      <TextAreaField
        id={`field-${prefix}-address`}
        label="Residential / Office Address"
        rows={3}
        value={person.address}
        onChange={(v) => onChange({ address: v })}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <ComboField
          id={`field-${prefix}-state`}
          label="State"
          options={INDIAN_STATES}
          value={person.state}
          onChange={(v) => onChange({ state: v })}
        />
        <TextField
          id={`field-${prefix}-district`}
          label="District"
          value={person.district}
          onChange={(v) => onChange({ district: v })}
        />
        <TextField
          id={`field-${prefix}-pinCode`}
          label="Pin Code"
          required
          mono
          maxLength={6}
          value={person.pinCode}
          onChange={(v) => onChange({ pinCode: v })}
          error={validatePinCode(person.pinCode)}
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <ComboField
          id={`field-${prefix}-photoIdCard`}
          label="Photo Id Card"
          options={PHOTO_ID_PRESETS}
          value={person.photoIdCard}
          onChange={(v) => onChange({ photoIdCard: v })}
        />
        <TextField
          id={`field-${prefix}-photoIdNo`}
          label="Photo Id No"
          required
          mono
          value={person.photoIdNo}
          onChange={(v) => onChange({ photoIdNo: isPan ? v.toUpperCase() : v })}
          error={idError}
        />
        <TextField
          id={`field-${prefix}-photoIdExpiryDate`}
          label="Photo Id Expiry Date"
          value={person.photoIdExpiryDate}
          onChange={(v) => onChange({ photoIdExpiryDate: v })}
          placeholder="N/A"
        />
      </div>
      {showFostac && (
        <TextField
          id={`field-${prefix}-fostacNo`}
          label="FoSTaC No"
          value={person.fostacNo ?? ''}
          onChange={(v) => onChange({ fostacNo: v })}
          placeholder="Not Provided"
        />
      )}
    </div>
  );
};

export const NonFormCSection: React.FC<SectionProps> = ({ doc, updateDoc }) => {
  const patchPic = (patch: Partial<PersonDetails>) => {
    const updatedPic = { ...doc.personInCharge, ...patch };
    updateDoc({
      personInCharge: updatedPic,
      ...(doc.sameAsPersonInCharge
        ? {
            responsiblePerson: {
              ...updatedPic,
            },
          }
        : {}),
    });
  };

  const patchRp = (patch: Partial<PersonDetails>) => {
    updateDoc({
      responsiblePerson: { ...doc.responsiblePerson, ...patch },
    });
  };

  const toggleSame = (checked: boolean) => {
    updateDoc({
      sameAsPersonInCharge: checked,
      responsiblePerson: checked ? { ...doc.personInCharge } : doc.responsiblePerson,
    });
  };

  return (
    <div className="space-y-6">
      <GroupBlock title="Non-Form C Header (Page 5)">
        <TextField
          id="field-nonFormCAnnexureTitle"
          label="Annexure Heading"
          value={doc.nonFormCAnnexureTitle}
          onChange={(v) => updateDoc({ nonFormCAnnexureTitle: v })}
        />
      </GroupBlock>

      <GroupBlock
        title="Person in charge of operations"
        subtitle="Check PAN, mobile, email, address, and PIN code accuracy"
      >
        <PersonFormFields
          prefix="pic"
          person={doc.personInCharge}
          showFostac={true}
          onChange={patchPic}
        />
      </GroupBlock>

      <GroupBlock
        title="Person responsible for complying with conditions (Form IX)"
        subtitle="Per FSS Regulations, 2011"
        action={
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 select-none">
            <input
              type="checkbox"
              checked={doc.sameAsPersonInCharge}
              onChange={(e) => toggleSame(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
            />
            Same as Person in charge
          </label>
        }
      >
        {doc.sameAsPersonInCharge ? (
          <p className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-600">
            Synced automatically with &ldquo;{doc.personInCharge.name || 'Person in charge'}&rdquo;.
            Uncheck the box above to enter a different Form IX responsible person.
          </p>
        ) : (
          <PersonFormFields
            prefix="rp"
            person={doc.responsiblePerson}
            showFostac={false}
            onChange={patchRp}
          />
        )}
      </GroupBlock>

      <GroupBlock title="Page 5 Officer Meta & Footer Note">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField
            id="field-nonFormCOfficerPlace"
            label="Place (स्थान)"
            value={doc.nonFormCOfficerPlace}
            onChange={(v) => updateDoc({ nonFormCOfficerPlace: v })}
          />
          <TextField
            id="field-nonFormCIssuedOn"
            label="Issued On (दिनांक)"
            mono
            value={doc.nonFormCIssuedOn}
            onChange={(v) => updateDoc({ nonFormCIssuedOn: v })}
          />
          <TextField
            id="field-nonFormCOfficerDateTime"
            label="Officer Date & Time"
            mono
            value={doc.nonFormCOfficerDateTime}
            onChange={(v) => updateDoc({ nonFormCOfficerDateTime: v })}
          />
          <TextField
            id="field-nonFormCOfficerUserId"
            label="Officer User Id"
            mono
            value={doc.nonFormCOfficerUserId}
            onChange={(v) => updateDoc({ nonFormCOfficerUserId: v })}
          />
        </div>
        <TextField
          id="field-nonFormCOfficerMobile"
          label="Verified Through Mobile"
          mono
          value={doc.nonFormCOfficerMobile}
          onChange={(v) => updateDoc({ nonFormCOfficerMobile: v })}
        />
        <TextAreaField
          id="field-nonFormCNote"
          label="Bottom Note"
          rows={3}
          value={doc.nonFormCNote}
          onChange={(v) => updateDoc({ nonFormCNote: v })}
        />
      </GroupBlock>
    </div>
  );
};

export const ConditionsSection: React.FC<SectionProps> = ({ doc, updateDoc }) => {
  const defaults = createDefaultSpecimen();

  const moveClause = (idx: number, delta: number) => {
    const target = idx + delta;
    if (target < 0 || target >= doc.conditionsList.length) return;
    const copy = [...doc.conditionsList];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    updateDoc({ conditionsList: copy });
  };

  return (
    <div className="space-y-6">
      <GroupBlock
        title="Condition of License (Page 6)"
        subtitle="Edit, reorder, add, or reset the 14 operating conditions"
        action={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                updateDoc({
                  conditionsTitle: defaults.conditionsTitle,
                  conditionsIntro: defaults.conditionsIntro,
                  conditionsHeading: defaults.conditionsHeading,
                  conditionsList: defaults.conditionsList,
                })
              }
              className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Clauses
            </button>
            <button
              type="button"
              onClick={() => updateDoc({ conditionsList: [...doc.conditionsList, ''] })}
              className="inline-flex items-center gap-1 rounded-md bg-[#2563EB] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#1D4ED8] whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Clause
            </button>
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField
            id="field-conditionsTitle"
            label="Page Heading"
            value={doc.conditionsTitle}
            onChange={(v) => updateDoc({ conditionsTitle: v })}
          />
          <TextField
            id="field-conditionsHeading"
            label="Sub-heading"
            value={doc.conditionsHeading}
            onChange={(v) => updateDoc({ conditionsHeading: v })}
          />
        </div>
        <TextAreaField
          id="field-conditionsIntro"
          label="Introductory Paragraph"
          rows={2}
          value={doc.conditionsIntro}
          onChange={(v) => updateDoc({ conditionsIntro: v })}
        />

        <div className="space-y-3">
          {doc.conditionsList.map((clause, idx) => (
            <div key={idx} className="rounded-md border border-slate-200 bg-slate-50/60 p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 tabular-nums">
                  Condition {idx + 1}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label={`Move condition ${idx + 1} up`}
                    disabled={idx === 0}
                    onClick={() => moveClause(idx, -1)}
                    className="flex h-7 w-7 items-center justify-center rounded border border-slate-300 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move condition ${idx + 1} down`}
                    disabled={idx === doc.conditionsList.length - 1}
                    onClick={() => moveClause(idx, 1)}
                    className="flex h-7 w-7 items-center justify-center rounded border border-slate-300 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete condition ${idx + 1}`}
                    onClick={() =>
                      updateDoc({
                        conditionsList: doc.conditionsList.filter((_, i) => i !== idx),
                      })
                    }
                    className="flex h-7 w-7 items-center justify-center rounded border border-red-200 bg-white text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <textarea
                aria-label={`Condition ${idx + 1} text`}
                rows={clause.length > 220 ? 4 : 2}
                value={clause}
                onChange={(e) => {
                  const next = [...doc.conditionsList];
                  next[idx] = e.target.value;
                  updateDoc({ conditionsList: next });
                }}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm leading-relaxed text-slate-900 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none"
              />
            </div>
          ))}
        </div>
      </GroupBlock>
    </div>
  );
};

export const OtherConditionsSection: React.FC<SectionProps> = ({ doc, updateDoc }) => {
  const defaults = createDefaultSpecimen();

  return (
    <div className="space-y-6">
      <GroupBlock
        title="Other Condition (Page 7)"
        subtitle="7 additional conditions including oils & flours exemption list"
        action={
          <button
            type="button"
            onClick={() =>
              updateDoc({
                otherConditionsTitle: defaults.otherConditionsTitle,
                otherConditionsList: defaults.otherConditionsList,
                otherCondition6SubItems: defaults.otherCondition6SubItems,
              })
            }
            className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Clauses
          </button>
        }
      >
        <TextField
          id="field-otherConditionsTitle"
          label="Page Heading"
          value={doc.otherConditionsTitle}
          onChange={(v) => updateDoc({ otherConditionsTitle: v })}
        />

        <div className="space-y-3">
          {doc.otherConditionsList.map((clause, idx) => (
            <div key={idx} className="rounded-md border border-slate-200 bg-slate-50/60 p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 tabular-nums">
                  Other Condition {idx + 1}
                </span>
                <button
                  type="button"
                  aria-label={`Delete other condition ${idx + 1}`}
                  onClick={() =>
                    updateDoc({
                      otherConditionsList: doc.otherConditionsList.filter((_, i) => i !== idx),
                    })
                  }
                  className="flex h-7 w-7 items-center justify-center rounded border border-red-200 bg-white text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <textarea
                aria-label={`Other Condition ${idx + 1} text`}
                rows={clause.length > 220 ? 4 : 2}
                value={clause}
                onChange={(e) => {
                  const next = [...doc.otherConditionsList];
                  next[idx] = e.target.value;
                  updateDoc({ otherConditionsList: next });
                }}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm leading-relaxed text-slate-900 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none"
              />

              {idx === 5 && (
                <div className="mt-3 space-y-2 border-t border-slate-200 pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-700">
                      Clause 6 Sub-items (1–{doc.otherCondition6SubItems.length})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateDoc({
                          otherCondition6SubItems: [...doc.otherCondition6SubItems, ''],
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Sub-item
                    </button>
                  </div>
                  {doc.otherCondition6SubItems.map((sub, sIdx) => (
                    <div key={sIdx} className="flex items-center gap-2">
                      <span className="w-5 text-right font-mono text-xs text-slate-500 tabular-nums">
                        {sIdx + 1}.
                      </span>
                      <input
                        type="text"
                        aria-label={`Clause 6 sub-item ${sIdx + 1}`}
                        value={sub}
                        onChange={(e) => {
                          const next = [...doc.otherCondition6SubItems];
                          next[sIdx] = e.target.value;
                          updateDoc({ otherCondition6SubItems: next });
                        }}
                        className="h-8 flex-1 rounded-md border border-slate-300 bg-white px-2.5 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none"
                      />
                      <button
                        type="button"
                        aria-label={`Delete sub-item ${sIdx + 1}`}
                        onClick={() =>
                          updateDoc({
                            otherCondition6SubItems: doc.otherCondition6SubItems.filter(
                              (_, i) => i !== sIdx
                            ),
                          })
                        }
                        className="flex h-8 w-8 items-center justify-center rounded-md border border-red-200 bg-white text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </GroupBlock>
    </div>
  );
};
