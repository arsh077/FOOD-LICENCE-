import React from 'react';
import { AlertCircle } from 'lucide-react';

interface BaseFieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string | null;
  required?: boolean;
  className?: string;
}

interface TextFieldProps extends BaseFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  mono?: boolean;
  maxLength?: number;
  readOnly?: boolean;
}

export const TextField: React.FC<TextFieldProps> = ({
  id,
  label,
  hint,
  error,
  required,
  value,
  onChange,
  placeholder,
  mono,
  maxLength,
  readOnly,
  className = '',
}) => (
  <div className={className}>
    <label htmlFor={id} className="mb-1.5 flex items-baseline justify-between gap-2 text-xs font-medium text-slate-700">
      <span>
        {label}
        {required && <span className="ml-0.5 text-red-600">*</span>}
      </span>
      {hint && <span className="font-normal text-slate-500">{hint}</span>}
    </label>
    <input
      id={id}
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      maxLength={maxLength}
      readOnly={readOnly}
      aria-invalid={Boolean(error)}
      className={`h-9 w-full rounded-md border px-3 text-sm text-slate-900 transition-colors placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none ${
        mono ? 'font-mono tabular-nums' : ''
      } ${
        readOnly ? 'bg-slate-100 text-slate-500' : 'bg-white'
      } ${
        error ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : 'border-slate-300 hover:border-slate-400'
      }`}
    />
    {error && (
      <p className="mt-1 flex items-center gap-1 text-xs text-red-600">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
        <span>{error}</span>
      </p>
    )}
  </div>
);

interface TextAreaFieldProps extends BaseFieldProps {
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
}

export const TextAreaField: React.FC<TextAreaFieldProps> = ({
  id,
  label,
  hint,
  error,
  required,
  value,
  onChange,
  rows = 3,
  placeholder,
  className = '',
}) => (
  <div className={className}>
    <label htmlFor={id} className="mb-1.5 flex items-baseline justify-between gap-2 text-xs font-medium text-slate-700">
      <span>
        {label}
        {required && <span className="ml-0.5 text-red-600">*</span>}
      </span>
      {hint && <span className="font-normal text-slate-500">{hint}</span>}
    </label>
    <textarea
      id={id}
      rows={rows}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-invalid={Boolean(error)}
      className={`w-full rounded-md border bg-white px-3 py-2 text-sm leading-relaxed text-slate-900 transition-colors placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none ${
        error ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : 'border-slate-300 hover:border-slate-400'
      }`}
    />
    {error && (
      <p className="mt-1 flex items-center gap-1 text-xs text-red-600">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
        <span>{error}</span>
      </p>
    )}
  </div>
);

interface ComboFieldProps extends BaseFieldProps {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
}

export const ComboField: React.FC<ComboFieldProps> = ({
  id,
  label,
  hint,
  error,
  required,
  value,
  onChange,
  options,
  placeholder,
  className = '',
}) => {
  const listId = `${id}-datalist`;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 flex items-baseline justify-between gap-2 text-xs font-medium text-slate-700">
        <span>
          {label}
          {required && <span className="ml-0.5 text-red-600">*</span>}
        </span>
        {hint && <span className="font-normal text-slate-500">{hint}</span>}
      </label>
      <input
        id={id}
        list={listId}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        className={`h-9 w-full rounded-md border bg-white px-3 text-sm text-slate-900 transition-colors placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none ${
          error ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : 'border-slate-300 hover:border-slate-400'
        }`}
      />
      <datalist id={listId}>
        {options.map((opt) => (
          <option key={opt} value={opt} />
        ))}
      </datalist>
      {error && (
        <p className="mt-1 flex items-center gap-1 text-xs text-red-600">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
};

export const GroupBlock: React.FC<{
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, subtitle, action, children }) => (
  <div className="border-b border-slate-200 pb-6 last:border-b-0 last:pb-0">
    <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
      <div>
        <h3 className="font-display text-sm font-semibold text-slate-900">{title}</h3>
        {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
      </div>
      {action}
    </div>
    <div className="space-y-4">{children}</div>
  </div>
);
