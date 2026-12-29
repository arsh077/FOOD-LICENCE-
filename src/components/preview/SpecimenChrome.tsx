import React from 'react';

interface SpecimenFrameProps {
  pageNumber: number;
  totalPages?: number;
  children: React.ReactNode;
}

export const SpecimenPageFrame: React.FC<SpecimenFrameProps> = ({
  pageNumber,
  totalPages = 7,
  children,
}) => {
  return (
    <div
      className="a4-sheet"
      data-testid={`pdf-page-${pageNumber}`}
      style={{
        backgroundColor: '#ffffff',
        color: '#111111',
        padding: '12px 18px 10px 18px',
      }}
    >
      {/* Locked top specimen banner — topmost layer with image stamp */}
      <div
        style={{
          position: 'relative',
          zIndex: 9999,
          border: '1.5px solid #b91c1c',
          backgroundColor: '#fef2f2',
          padding: '4px 8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          fontSize: '9.5px',
          fontWeight: 700,
          letterSpacing: '0.07em',
          color: '#b91c1c',
          marginBottom: '6px',
          flexShrink: 0,
          userSelect: 'none',
        }}
      >
        <img
          src="/assets/specimen-banner-stamp.png"
          alt="Specimen - Not Valid for Official Use"
          draggable={false}
          style={{ height: '8.5px', width: 'auto', display: 'block', pointerEvents: 'none' }}
        />
        <span>| PAGE {pageNumber} OF {totalPages}</span>
      </div>

      {/* Crisp black outer page frame matching PDF pages 1-7 */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          flex: 1,
          border: '1px solid #111111',
          padding: '18px 26px 14px 26px',
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
        }}
      >
        {/* Page body content */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {children}
        </div>

        {/* Locked bottom page number inside frame matching PDF */}
        <div style={{ marginTop: 'auto', paddingTop: '10px', flexShrink: 0 }}>
          <div
            style={{
              textAlign: 'center',
              fontSize: '15px',
              color: '#111111',
            }}
          >
            Page {pageNumber} of {totalPages}
          </div>
        </div>
      </div>

      {/* Locked bottom specimen disclaimer image stamp */}
      <div
        style={{
          position: 'relative',
          zIndex: 9999,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          marginTop: '5px',
          flexShrink: 0,
          userSelect: 'none',
        }}
      >
        <img
          src="/assets/specimen-footer-stamp.png"
          alt="Educational Specimen - Not Valid for Official Use"
          draggable={false}
          style={{ height: '9px', width: 'auto', display: 'block', pointerEvents: 'none' }}
        />
      </div>

      {/* Locked diagonal specimen watermark image overlay — topmost layer above every element */}
      <div className="specimen-watermark-layer" aria-hidden="true">
        <img
          src="/assets/specimen-watermark-overlay.png"
          alt=""
          draggable={false}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'fill',
            display: 'block',
            pointerEvents: 'none',
            userSelect: 'none',
          }}
        />
      </div>
    </div>
  );
};

export const SpecimenLeftMark: React.FC = () => {
  return (
    <div
      style={{
        width: '102px',
        height: '102px',
        border: '1px solid #d1d5db',
        backgroundColor: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '6px',
        flexShrink: 0,
      }}
      aria-label="Draft specimen emblem placeholder"
    >
      <svg viewBox="0 0 100 84" width="88" height="74" role="img" aria-label="Specimen FSSAI draft mark">
        {/* Stylized draft swoosh top-right */}
        <path
          d="M14 66 Q45 60 88 26"
          fill="none"
          stroke="#e67e22"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M12 72 L88 72"
          stroke="#15803d"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Crisp stylized typographic draft wordmark */}
        <text
          x="50"
          y="56"
          textAnchor="middle"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontStyle="italic"
          fontWeight="700"
          fontSize="32"
          fill="#0d3b66"
          letterSpacing="-1"
        >
          fssai
        </text>
        <text
          x="50"
          y="81"
          textAnchor="middle"
          fontFamily="Arial, sans-serif"
          fontSize="7"
          fontWeight="700"
          fill="#9ca3af"
          letterSpacing="1.2"
        >
          DRAFT MARK
        </text>
      </svg>
    </div>
  );
};

export const SpecimenXrefBox: React.FC = () => {
  return (
    <div
      style={{
        width: '108px',
        height: '104px',
        border: '1px solid #b8c2cc',
        backgroundColor: '#eef2f6',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        paddingLeft: '12px',
        flexShrink: 0,
      }}
    >
      <div style={{ fontSize: '9px', color: '#475569', fontWeight: 600 }}>XREF 6</div>
      <div style={{ fontSize: '7.5px', color: '#64748b', marginTop: '2px' }}>735×587px</div>
      <div style={{ fontSize: '6.5px', color: '#94a3b8', marginTop: '4px' }}>PLACEHOLDER</div>
    </div>
  );
};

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

export const DummyQrBlock: React.FC<{
  label?: string;
  variant: 'android' | 'ios';
  size?: number;
}> = ({ label, variant, size = 92 }) => {
  const pattern = variant === 'android' ? PATTERN_ANDROID : PATTERN_IOS;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div
        style={{
          width: `${size}px`,
          height: `${size}px`,
          border: '1px solid #cbd5e1',
          padding: size < 70 ? '3px' : '4px',
          backgroundColor: '#f8fafc',
          display: 'grid',
          gridTemplateColumns: 'repeat(11, 1fr)',
          gridTemplateRows: 'repeat(11, 1fr)',
          gap: '0px',
        }}
        title="Non-scannable specimen placeholder"
      >
        {pattern.map((cell, i) => (
          <div
            key={i}
            style={{
              backgroundColor: cell ? '#2c353d' : '#eef1f4',
            }}
          />
        ))}
      </div>
      {label && (
        <div style={{ fontSize: size < 70 ? '7px' : '11px', fontWeight: 700, color: size < 70 ? '#64748b' : '#111111', marginTop: '3px' }}>
          {label}
        </div>
      )}
    </div>
  );
};
