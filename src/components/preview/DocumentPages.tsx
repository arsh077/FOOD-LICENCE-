import React from 'react';
import type { FormCDocument, PersonDetails } from '../../types/formC';
import { formatLicenseCategoryShort } from '../../utils/formCUtils';
import {
  DummyQrBlock,
  SpecimenLeftMark,
  SpecimenPageFrame,
  SpecimenXrefBox,
} from './SpecimenChrome';

interface DocPageProps {
  doc: FormCDocument;
}

const DocHeader: React.FC<{ doc: FormCDocument; showFormCTitle?: boolean }> = ({
  doc,
  showFormCTitle = true,
}) => {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: '14px',
        marginBottom: '12px',
      }}
    >
      <SpecimenLeftMark />
      <div style={{ flex: 1, textAlign: 'center', lineHeight: 1.32, paddingTop: '2px' }}>
        {showFormCTitle && (
          <div style={{ fontSize: '18px', fontWeight: 700, color: '#111111', marginBottom: '2px' }}>
            {doc.formTitle}
          </div>
        )}
        <div style={{ fontSize: '17px', fontWeight: 700, color: '#111111' }}>
          {doc.governmentLine}
        </div>
        <div style={{ fontSize: '15.5px', fontWeight: 700, color: '#111111' }}>
          {doc.departmentLine}
        </div>
        <div style={{ fontSize: '15.5px', fontWeight: 700, color: '#111111' }}>
          {doc.authorityLine}
        </div>
        <div style={{ fontSize: '15.5px', fontWeight: 700, color: '#111111' }}>
          {doc.actLine}
        </div>
      </div>
      <SpecimenXrefBox />
    </div>
  );
};

function renderTextWithUrls(text: string): React.ReactNode {
  const parts = text.split(/(https?:\/\/[^\s)]+)/g);
  return parts.map((part, idx) =>
    /^https?:\/\//.test(part) ? (
      <span
        key={idx}
        style={{ color: '#1d4ed8', textDecoration: 'underline' }}
      >
        {part}
      </span>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

const LicenseNumberRow: React.FC<{
  doc: FormCDocument;
  showCategorySub?: boolean;
  showSideQrSlot?: boolean;
}> = ({ doc, showCategorySub = false, showSideQrSlot = false }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '16px',
      marginBottom: showCategorySub ? '14px' : '16px',
    }}
  >
    <div style={{ textAlign: 'center', marginLeft: showSideQrSlot ? '76px' : '0px' }}>
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'baseline',
          justifyContent: 'center',
          gap: '10px',
          fontSize: '13.5px',
        }}
      >
        <span style={{ color: '#111111' }}>अनुज्ञप्ति संख्या / License Number:</span>
        <span
          style={{
            fontWeight: 700,
            fontSize: '14px',
            letterSpacing: '0.02em',
            color: '#111111',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {doc.licenseNumber}
        </span>
      </div>
      {showCategorySub && (
        <div style={{ fontSize: '13.5px', fontWeight: 700, marginTop: '6px', color: '#111111' }}>
          {formatLicenseCategoryShort(doc.licenseCategoryShort || doc.categoryOfLicense)}
        </div>
      )}
    </div>
    {showSideQrSlot && <DummyQrBlock variant="android" size={58} label="QR PLACEHOLDER" />}
  </div>
);

export const FormCPage1: React.FC<DocPageProps> = ({ doc }) => (
  <SpecimenPageFrame pageNumber={1}>
    <DocHeader doc={doc} showFormCTitle={true} />
    <LicenseNumberRow doc={doc} showCategorySub={true} showSideQrSlot={true} />

    {/* Fields 1 to 4 */}
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', marginBottom: '12px' }}>
      <tbody>
        <tr>
          <td style={{ width: '24px', verticalAlign: 'top', paddingBottom: '16px', paddingRight: '4px' }}>
            1.
          </td>
          <td style={{ width: '286px', verticalAlign: 'top', paddingBottom: '16px', paddingRight: '14px', lineHeight: 1.4 }}>
            Name &amp; Registered Office address of Licensee / अनुज्ञप्तिधारी के पंजीकृत कार्यालय का नाम और पता:
          </td>
          <td style={{ verticalAlign: 'top', paddingBottom: '16px', lineHeight: 1.42 }}>
            <div style={{ fontWeight: 600 }}>{doc.licenseeName}</div>
            <div>{doc.registeredOfficeAddress}</div>
          </td>
        </tr>
        <tr>
          <td style={{ verticalAlign: 'top', paddingBottom: '16px', paddingRight: '4px' }}>2.</td>
          <td style={{ verticalAlign: 'top', paddingBottom: '16px', paddingRight: '14px', lineHeight: 1.4 }}>
            Address of Authorized Premises / प्राधिकृत परिसरो का पता:
          </td>
          <td style={{ verticalAlign: 'top', paddingBottom: '16px', lineHeight: 1.42 }}>
            {doc.authorizedPremisesAddress}
          </td>
        </tr>
        <tr>
          <td style={{ verticalAlign: 'top', paddingBottom: '16px', paddingRight: '4px' }}>3.</td>
          <td style={{ verticalAlign: 'top', paddingBottom: '16px', paddingRight: '14px', lineHeight: 1.4 }}>
            Kind of Business / कारोबार का प्रकार:
          </td>
          <td style={{ verticalAlign: 'top', paddingBottom: '16px' }}>{doc.kindOfBusiness}</td>
        </tr>
        <tr>
          <td style={{ verticalAlign: 'top', paddingBottom: '10px', paddingRight: '4px' }}>4.</td>
          <td style={{ verticalAlign: 'top', paddingBottom: '10px', paddingRight: '14px', lineHeight: 1.4 }}>
            Category of License / अनुज्ञप्ति का वर्ग:
          </td>
          <td style={{ verticalAlign: 'top', paddingBottom: '10px', fontWeight: 700 }}>
            {doc.categoryOfLicense}
          </td>
        </tr>
      </tbody>
    </table>

    {/* Legal Grant Clause */}
    <p
      style={{
        fontSize: '10px',
        lineHeight: 1.42,
        color: '#111111',
        marginTop: '2px',
        marginBottom: '26px',
      }}
    >
      {doc.legalGrantClause}
    </p>

    {/* Place / Issued On / Fee Paid Upto + Designated Officer */}
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px', fontSize: '13px', marginBottom: '26px' }}>
      <table style={{ width: '54%', borderCollapse: 'collapse' }}>
        <tbody>
          <tr>
            <td style={{ width: '190px', verticalAlign: 'top', paddingBottom: '7px' }}>Place / स्थान:</td>
            <td style={{ verticalAlign: 'top', paddingBottom: '7px' }}>{doc.place}</td>
          </tr>
          <tr>
            <td style={{ verticalAlign: 'top', paddingBottom: '7px' }}>Issued On / दिनांक:</td>
            <td style={{ verticalAlign: 'top', paddingBottom: '7px', fontVariantNumeric: 'tabular-nums' }}>
              {doc.issuedOn}
            </td>
          </tr>
          <tr>
            <td style={{ verticalAlign: 'top', paddingRight: '8px', lineHeight: 1.35 }}>
              Fee Paid Upto: / भुगतान फीस तिथि की वैधता:
            </td>
            <td style={{ verticalAlign: 'top', lineHeight: 1.35, fontVariantNumeric: 'tabular-nums' }}>
              {doc.feePaidUpto} {doc.feePaidUptoSuffix}
            </td>
          </tr>
        </tbody>
      </table>

      <div style={{ width: '40%' }}>
        <div style={{ fontWeight: 700, fontSize: '13px', marginBottom: '8px' }}>
          Designated Officer
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
          <tbody>
            <tr>
              <td style={{ width: '140px', verticalAlign: 'top', paddingBottom: '7px' }}>Date :</td>
              <td style={{ verticalAlign: 'top', paddingBottom: '7px', fontVariantNumeric: 'tabular-nums' }}>
                <div>{doc.officerDate}</div>
                <div>{doc.officerTime}</div>
              </td>
            </tr>
            <tr>
              <td style={{ verticalAlign: 'top', paddingBottom: '7px' }}>User Id :</td>
              <td style={{ verticalAlign: 'top', paddingBottom: '7px', fontVariantNumeric: 'tabular-nums' }}>
                {doc.officerUserId}
              </td>
            </tr>
            <tr>
              <td style={{ verticalAlign: 'top', lineHeight: 1.35 }}>Verified through Mobile :</td>
              <td style={{ verticalAlign: 'top', fontVariantNumeric: 'tabular-nums' }}>
                {doc.officerVerifiedMobile}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    {/* Annexures & QR Placeholder Section */}
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '20px', marginBottom: '34px' }}>
      <div style={{ width: '46%', paddingLeft: '14px' }}>
        <div style={{ fontWeight: 700, fontSize: '13px', marginBottom: '4px' }}>Annexures:</div>
        <ol
          style={{
            margin: 0,
            paddingLeft: '20px',
            listStyleType: 'decimal',
            fontSize: '13px',
            lineHeight: 1.5,
            color: '#1e3a8a',
          }}
        >
          {doc.annexuresList.map((item, idx) => (
            <li key={idx}>
              <span style={{ textDecoration: 'underline' }}>{item}</span>
            </li>
          ))}
        </ol>
      </div>

      <div style={{ width: '50%', textAlign: 'center' }}>
        <div style={{ fontSize: '10.5px', fontWeight: 600, color: '#111111', marginBottom: '10px' }}>
          {doc.qrHeading}
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '56px' }}>
          <DummyQrBlock label="Android" variant="android" />
          <DummyQrBlock label="iOS" variant="ios" />
        </div>
      </div>
    </div>

    {/* Note Start */}
    <div style={{ fontSize: '13px', lineHeight: 1.42 }}>
      <div style={{ fontWeight: 700, marginBottom: '8px' }}>Note:</div>
      <div style={{ display: 'flex', gap: '6px', marginBottom: '12px', fontWeight: 700 }}>
        <span>1.</span>
        <p style={{ margin: 0 }}>{renderTextWithUrls(doc.note1)}</p>
      </div>
      <div style={{ display: 'flex', gap: '6px', fontWeight: 700 }}>
        <span>2.</span>
        <p style={{ margin: 0 }}>{doc.note2}</p>
      </div>
    </div>
  </SpecimenPageFrame>
);

export const FormCPage2: React.FC<DocPageProps> = ({ doc }) => (
  <SpecimenPageFrame pageNumber={2}>
    <div style={{ paddingTop: '14px', fontSize: '13px', lineHeight: 1.46, fontWeight: 700 }}>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
        <span>3.</span>
        <p style={{ margin: 0 }}>{doc.note3}</p>
      </div>
      <div style={{ display: 'flex', gap: '8px' }}>
        <span>4.</span>
        <p style={{ margin: 0, overflowWrap: 'anywhere' }}>
          Communications from FoSCoS are being sent to {doc.commEmail1} , {doc.commEmail2} and{' '}
          {doc.commMobile1} , {doc.commMobile2}.{doc.note4Suffix}
        </p>
      </div>
    </div>
  </SpecimenPageFrame>
);

export const FormCPage3: React.FC<DocPageProps> = ({ doc }) => (
  <SpecimenPageFrame pageNumber={3}>
    <div style={{ textAlign: 'center', fontWeight: 700, fontSize: '13px', marginBottom: '14px' }}>
      {doc.productAnnexureTitle}
    </div>
    <DocHeader doc={doc} showFormCTitle={true} />
    <LicenseNumberRow doc={doc} showCategorySub={false} />

    <div
      style={{
        textAlign: 'center',
        fontWeight: 700,
        fontSize: '15px',
        marginTop: '6px',
        marginBottom: '12px',
        color: '#111111',
      }}
    >
      Kind Of Business: &nbsp;{doc.kindOfBusiness}
    </div>

    <table
      style={{
        width: '100%',
        borderCollapse: 'collapse',
        fontSize: '13px',
        border: '1px solid #111111',
        color: '#111111',
      }}
    >
      <thead>
        <tr style={{ backgroundColor: '#c8c8c8' }}>
          <th
            style={{
              width: '66px',
              textAlign: 'center',
              fontWeight: 700,
              padding: '7px 8px',
              border: '1px solid #111111',
              color: '#111111',
            }}
          >
            Sl.No.
          </th>
          <th
            style={{
              textAlign: 'center',
              fontWeight: 700,
              padding: '7px 12px',
              border: '1px solid #111111',
              color: '#111111',
            }}
          >
            Food Product Category
          </th>
        </tr>
      </thead>
      <tbody>
        {doc.products.length === 0 ? (
          <tr>
            <td
              colSpan={2}
              style={{
                textAlign: 'center',
                padding: '16px',
                color: '#64748b',
                border: '1px solid #111111',
                backgroundColor: '#ffffff',
              }}
            >
              No food product categories added yet.
            </td>
          </tr>
        ) : (
          doc.products.map((item, idx) => (
            <tr key={item.id} style={{ backgroundColor: '#ffffff' }}>
              <td
                style={{
                  textAlign: 'center',
                  verticalAlign: 'middle',
                  padding: '6px 8px',
                  border: '1px solid #111111',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {idx + 1}
              </td>
              <td
                style={{
                  textAlign: 'center',
                  verticalAlign: 'middle',
                  padding: '6px 12px',
                  border: '1px solid #111111',
                }}
              >
                {item.category}
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  </SpecimenPageFrame>
);

export const FormCPage4: React.FC<DocPageProps> = ({ doc }) => (
  <SpecimenPageFrame pageNumber={4}>
    <div style={{ textAlign: 'center', fontWeight: 700, fontSize: '13px', marginBottom: '14px' }}>
      {doc.historyAnnexureTitle}
    </div>
    <DocHeader doc={doc} showFormCTitle={true} />
    <LicenseNumberRow doc={doc} showCategorySub={false} />

    <table
      style={{
        width: '100%',
        borderCollapse: 'collapse',
        fontSize: '12.5px',
        marginBottom: '26px',
        border: '1px solid #111111',
      }}
    >
      <thead>
        <tr style={{ backgroundColor: '#c8c8c8' }}>
          {['Issued On', 'Fee Paid On', 'Fee Paid Upto', 'Fee Paid', 'Type', 'Issuing Authority'].map(
            (heading) => (
              <th
                key={heading}
                style={{
                  textAlign: 'center',
                  fontWeight: 700,
                  padding: '8px 6px',
                  verticalAlign: 'middle',
                  border: '1px solid #111111',
                  color: '#111111',
                }}
              >
                {heading}
              </th>
            )
          )}
        </tr>
      </thead>
      <tbody>
        {doc.history.length === 0 ? (
          <tr>
            <td
              colSpan={6}
              style={{
                textAlign: 'center',
                padding: '14px',
                color: '#64748b',
                border: '1px solid #111111',
              }}
            >
              No license history records added.
            </td>
          </tr>
        ) : (
          doc.history.map((row) => (
            <tr key={row.id} style={{ backgroundColor: '#ffffff' }}>
              <td style={{ textAlign: 'center', padding: '8px 4px', verticalAlign: 'middle', border: '1px solid #111111', fontVariantNumeric: 'tabular-nums' }}>
                {row.issuedOn}
              </td>
              <td style={{ textAlign: 'center', padding: '8px 4px', verticalAlign: 'middle', border: '1px solid #111111', fontVariantNumeric: 'tabular-nums' }}>
                {row.feePaidOn}
              </td>
              <td style={{ textAlign: 'center', padding: '8px 4px', verticalAlign: 'middle', border: '1px solid #111111', fontVariantNumeric: 'tabular-nums' }}>
                {row.feePaidUpto}
              </td>
              <td style={{ textAlign: 'center', padding: '8px 4px', verticalAlign: 'middle', border: '1px solid #111111', fontVariantNumeric: 'tabular-nums' }}>
                {row.feePaid}
              </td>
              <td style={{ textAlign: 'center', padding: '8px 4px', verticalAlign: 'middle', border: '1px solid #111111' }}>
                {row.type}
              </td>
              <td style={{ textAlign: 'center', padding: '8px 4px', verticalAlign: 'middle', border: '1px solid #111111', lineHeight: 1.32 }}>
                {row.issuingAuthority}
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>

    <div style={{ fontSize: '12.6px', lineHeight: 1.44, fontWeight: 700 }}>
      <div style={{ marginBottom: '10px' }}>Note:</div>
      <ol style={{ margin: 0, paddingLeft: '20px', listStyleType: 'decimal' }}>
        {doc.historyNotes.map((note, idx) => (
          <li key={idx} style={{ marginBottom: '12px', paddingLeft: '4px' }}>
            {renderTextWithUrls(note)}
          </li>
        ))}
      </ol>
    </div>
  </SpecimenPageFrame>
);

const PersonGrid: React.FC<{ person: PersonDetails; showFostac?: boolean }> = ({
  person,
  showFostac = false,
}) => (
  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px', lineHeight: 1.42 }}>
    <tbody>
      <tr>
        <td style={{ width: '92px', verticalAlign: 'top', paddingBottom: '7px' }}>Name:</td>
        <td style={{ width: '250px', verticalAlign: 'top', paddingBottom: '7px', paddingRight: '12px' }}>
          {person.name}
        </td>
        <td style={{ width: '150px', verticalAlign: 'top', paddingBottom: '7px' }}>Qualification:</td>
        <td style={{ verticalAlign: 'top', paddingBottom: '7px' }}>{person.qualification}</td>
      </tr>
      <tr>
        <td style={{ verticalAlign: 'top', paddingBottom: '7px' }}>Contact No:</td>
        <td style={{ verticalAlign: 'top', paddingBottom: '7px', fontVariantNumeric: 'tabular-nums' }}>
          {person.contactNo}
        </td>
        <td style={{ verticalAlign: 'top', paddingBottom: '7px' }}>Mobile No:</td>
        <td style={{ verticalAlign: 'top', paddingBottom: '7px', fontVariantNumeric: 'tabular-nums' }}>
          {person.mobileNo}
        </td>
      </tr>
      <tr>
        <td style={{ verticalAlign: 'top', paddingBottom: '7px' }}>Email-ID:</td>
        <td colSpan={3} style={{ verticalAlign: 'top', paddingBottom: '7px' }}>
          {person.emailId}
        </td>
      </tr>
      <tr>
        <td style={{ verticalAlign: 'top', paddingBottom: '7px' }}>Address :</td>
        <td colSpan={3} style={{ verticalAlign: 'top', paddingBottom: '7px', lineHeight: 1.4 }}>
          {person.address}
        </td>
      </tr>
      <tr>
        <td style={{ verticalAlign: 'top', paddingBottom: '7px' }}>State:</td>
        <td style={{ verticalAlign: 'top', paddingBottom: '7px' }}>{person.state}</td>
        <td style={{ verticalAlign: 'top', paddingBottom: '7px' }}>District:</td>
        <td style={{ verticalAlign: 'top', paddingBottom: '7px' }}>{person.district}</td>
      </tr>
      <tr>
        <td style={{ verticalAlign: 'top', paddingBottom: '7px' }}>Pin Code:</td>
        <td style={{ verticalAlign: 'top', paddingBottom: '7px', fontVariantNumeric: 'tabular-nums' }}>
          {person.pinCode}
        </td>
        <td style={{ verticalAlign: 'top', paddingBottom: '7px' }}>Photo Id Card:</td>
        <td style={{ verticalAlign: 'top', paddingBottom: '7px' }}>{person.photoIdCard}</td>
      </tr>
      <tr>
        <td style={{ verticalAlign: 'top', paddingBottom: showFostac ? '7px' : '2px' }}>Photo Id No:</td>
        <td
          style={{
            verticalAlign: 'top',
            paddingBottom: showFostac ? '7px' : '2px',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {person.photoIdNo}
        </td>
        <td style={{ verticalAlign: 'top', paddingBottom: showFostac ? '7px' : '2px' }}>
          Photo Id Expiry Date:
        </td>
        <td style={{ verticalAlign: 'top', paddingBottom: showFostac ? '7px' : '2px' }}>
          {person.photoIdExpiryDate}
        </td>
      </tr>
      {showFostac && (
        <tr>
          <td style={{ verticalAlign: 'top', paddingBottom: '2px' }}>FoSTaC No:</td>
          <td colSpan={3} style={{ verticalAlign: 'top', paddingBottom: '2px' }}>
            {person.fostacNo || 'Not Provided'}
          </td>
        </tr>
      )}
    </tbody>
  </table>
);

export const FormCPage5: React.FC<DocPageProps> = ({ doc }) => {
  const effectiveResponsible = doc.sameAsPersonInCharge
    ? doc.personInCharge
    : doc.responsiblePerson;

  return (
    <SpecimenPageFrame pageNumber={5}>
      <div style={{ textAlign: 'center', fontWeight: 700, fontSize: '13px', marginBottom: '12px' }}>
        {doc.nonFormCAnnexureTitle}
      </div>
      <DocHeader doc={doc} showFormCTitle={false} />
      <LicenseNumberRow doc={doc} showCategorySub={false} />

      <div style={{ marginTop: '-2px' }}>
        <div
          style={{
            fontWeight: 700,
            fontSize: '13px',
            marginBottom: '12px',
            padding: '4px 10px',
            backgroundColor: '#c8c8c8',
            border: '1px solid #111111',
            color: '#111111',
          }}
        >
          Person in charge of operations
        </div>
        <div style={{ paddingLeft: '6px', marginBottom: '16px' }}>
          <PersonGrid person={doc.personInCharge} showFostac={true} />
        </div>

        <div
          style={{
            fontWeight: 700,
            fontSize: '13px',
            lineHeight: 1.36,
            marginBottom: '12px',
            padding: '4px 10px',
            backgroundColor: '#c8c8c8',
            border: '1px solid #111111',
            color: '#111111',
          }}
        >
          Person responsible for complying with conditions of license(The person must be same as
          mentioned in Form IX, as per FSS Regulations, 2011)
        </div>
        <div style={{ paddingLeft: '6px', marginBottom: '34px' }}>
          <PersonGrid person={effectiveResponsible} showFostac={false} />
        </div>

        {/* Bottom Officer Block */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            paddingLeft: '10px',
            fontSize: '12.5px',
            marginBottom: '26px',
          }}
        >
          <table style={{ width: '48%', borderCollapse: 'collapse' }}>
            <tbody>
              <tr>
                <td style={{ width: '130px', paddingBottom: '8px' }}>Place / स्थान:</td>
                <td style={{ paddingBottom: '8px' }}>{doc.nonFormCOfficerPlace}</td>
              </tr>
              <tr>
                <td style={{ paddingBottom: '8px' }}>Issued On / दिनांक:</td>
                <td style={{ paddingBottom: '8px', fontVariantNumeric: 'tabular-nums' }}>
                  {doc.nonFormCIssuedOn}
                </td>
              </tr>
            </tbody>
          </table>

          <div style={{ width: '42%' }}>
            <div style={{ fontWeight: 700, marginBottom: '8px' }}>Designated Officer</div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                <tr>
                  <td style={{ width: '150px', paddingBottom: '6px' }}>Date :</td>
                  <td style={{ paddingBottom: '6px', fontVariantNumeric: 'tabular-nums' }}>
                    {doc.nonFormCOfficerDateTime}
                  </td>
                </tr>
                <tr>
                  <td style={{ paddingBottom: '6px' }}>User Id :</td>
                  <td style={{ paddingBottom: '6px', fontVariantNumeric: 'tabular-nums' }}>
                    {doc.nonFormCOfficerUserId}
                  </td>
                </tr>
                <tr>
                  <td>Verified through Mobile :</td>
                  <td style={{ fontVariantNumeric: 'tabular-nums' }}>{doc.nonFormCOfficerMobile}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <p style={{ fontSize: '12.6px', fontWeight: 700, lineHeight: 1.44, margin: 0 }}>
          Note: {renderTextWithUrls(doc.nonFormCNote)}
        </p>
      </div>
    </SpecimenPageFrame>
  );
};

export const FormCPage6: React.FC<DocPageProps> = ({ doc }) => (
  <SpecimenPageFrame pageNumber={6}>
    <h2
      style={{
        textAlign: 'center',
        fontSize: '23px',
        fontWeight: 700,
        margin: '16px 0 36px 0',
        color: '#111111',
      }}
    >
      {doc.conditionsTitle}
    </h2>

    <p style={{ fontSize: '12.8px', lineHeight: 1.45, margin: '0 0 26px 0' }}>
      {doc.conditionsIntro}
    </p>

    <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '18px' }}>
      {doc.conditionsHeading}
    </div>

    <ol
      style={{
        margin: 0,
        paddingLeft: '28px',
        listStyleType: 'decimal',
        fontSize: '12.7px',
        lineHeight: 1.45,
        color: '#111111',
      }}
    >
      {doc.conditionsList.map((clause, idx) => (
        <li key={idx} style={{ marginBottom: '12px', paddingLeft: '6px' }}>
          {clause}
        </li>
      ))}
    </ol>
  </SpecimenPageFrame>
);

export const FormCPage7: React.FC<DocPageProps> = ({ doc }) => (
  <SpecimenPageFrame pageNumber={7}>
    <h2
      style={{
        textAlign: 'center',
        fontSize: '23px',
        fontWeight: 700,
        margin: '16px 0 36px 0',
        color: '#111111',
      }}
    >
      {doc.otherConditionsTitle}
    </h2>

    <ol
      style={{
        margin: 0,
        paddingLeft: '28px',
        listStyleType: 'decimal',
        fontSize: '12.7px',
        lineHeight: 1.46,
        color: '#111111',
      }}
    >
      {doc.otherConditionsList.map((clause, idx) => (
        <li key={idx} style={{ marginBottom: '14px', paddingLeft: '6px' }}>
          <div style={{ whiteSpace: 'pre-line' }}>{clause}</div>
          {idx === 5 && doc.otherCondition6SubItems.length > 0 && (
            <ol
              style={{
                margin: '4px 0 0 0',
                paddingLeft: '18px',
                listStyleType: 'decimal',
              }}
            >
              {doc.otherCondition6SubItems.map((sub, sIdx) => (
                <li key={sIdx} style={{ marginBottom: '2px', paddingLeft: '4px' }}>
                  {sub}
                </li>
              ))}
            </ol>
          )}
        </li>
      ))}
    </ol>
  </SpecimenPageFrame>
);

export const DocumentPageRenderer: React.FC<{ doc: FormCDocument; pageNumber: number }> = ({
  doc,
  pageNumber,
}) => {
  switch (pageNumber) {
    case 1:
      return <FormCPage1 doc={doc} />;
    case 2:
      return <FormCPage2 doc={doc} />;
    case 3:
      return <FormCPage3 doc={doc} />;
    case 4:
      return <FormCPage4 doc={doc} />;
    case 5:
      return <FormCPage5 doc={doc} />;
    case 6:
      return <FormCPage6 doc={doc} />;
    case 7:
      return <FormCPage7 doc={doc} />;
    default:
      return <FormCPage1 doc={doc} />;
  }
};

export const AllDocumentPages: React.FC<{ doc: FormCDocument }> = ({ doc }) => (
  <>
    {[1, 2, 3, 4, 5, 6, 7].map((pageNum) => (
      <DocumentPageRenderer key={pageNum} doc={doc} pageNumber={pageNum} />
    ))}
  </>
);
