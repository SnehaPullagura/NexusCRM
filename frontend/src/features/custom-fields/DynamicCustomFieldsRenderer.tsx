import React from 'react';
import { CustomFieldDefinition } from '../../types/customFields';

interface DynamicCustomFieldsRendererProps {
  definitions: CustomFieldDefinition[];
  values: Record<string, any>;
  onChange: (fieldKey: string, value: any) => void;
  disabled?: boolean;
}

export const DynamicCustomFieldsRenderer: React.FC<DynamicCustomFieldsRendererProps> = ({
  definitions,
  values,
  onChange,
  disabled = false,
}) => {
  if (!definitions || definitions.length === 0) return null;

  return (
    <div className="space-y-4 pt-2">
      <div className="border-b border-slate-800 pb-2">
        <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
          Custom Attributes ({definitions.length})
        </h4>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {definitions.map((defn) => {
          const val = values[defn.field_key] ?? defn.default_value ?? '';

          return (
            <div key={defn.id} className="space-y-1 text-xs">
              <label className="block text-slate-400 font-medium flex items-center justify-between">
                <span>
                  {defn.label}
                  {defn.is_required && <span className="text-rose-400 ml-1 font-bold">*</span>}
                </span>
                <span className="text-[10px] font-mono text-slate-500">[{defn.field_type}]</span>
              </label>

              {defn.description && (
                <p className="text-[10px] text-slate-500">{defn.description}</p>
              )}

              {/* SELECT Input */}
              {defn.field_type === 'SELECT' && (
                <select
                  disabled={disabled}
                  value={val}
                  onChange={(e) => onChange(defn.field_key, e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500 disabled:opacity-50"
                >
                  <option value="">Select option...</option>
                  {(defn.options || []).map((opt, i) => (
                    <option key={i} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              )}

              {/* BOOLEAN Input */}
              {defn.field_type === 'BOOLEAN' && (
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id={`field_${defn.id}`}
                    disabled={disabled}
                    checked={val === true || val === 'true'}
                    onChange={(e) => onChange(defn.field_key, e.target.checked)}
                    className="rounded bg-slate-950 border-slate-800 text-brand-500 focus:ring-0 disabled:opacity-50"
                  />
                  <label htmlFor={`field_${defn.id}`} className="text-slate-300 cursor-pointer">
                    {defn.placeholder || 'Enabled / Active'}
                  </label>
                </div>
              )}

              {/* NUMBER / CURRENCY Input */}
              {(defn.field_type === 'NUMBER' || defn.field_type === 'CURRENCY') && (
                <div className="relative">
                  {defn.field_type === 'CURRENCY' && (
                    <span className="absolute left-3 top-2 text-slate-500 font-mono">$</span>
                  )}
                  <input
                    type="number"
                    disabled={disabled}
                    placeholder={defn.placeholder || (defn.field_type === 'CURRENCY' ? '0.00' : '0')}
                    value={val}
                    min={defn.min_value}
                    max={defn.max_value}
                    onChange={(e) =>
                      onChange(defn.field_key, e.target.value === '' ? '' : parseFloat(e.target.value))
                    }
                    className={`w-full bg-slate-950 border border-slate-800 rounded-xl py-2 text-xs text-white focus:outline-none focus:border-brand-500 disabled:opacity-50 ${
                      defn.field_type === 'CURRENCY' ? 'pl-7 pr-3' : 'px-3'
                    }`}
                  />
                </div>
              )}

              {/* DATE Input */}
              {defn.field_type === 'DATE' && (
                <input
                  type="date"
                  disabled={disabled}
                  value={typeof val === 'string' ? val.split('T')[0] : ''}
                  onChange={(e) => onChange(defn.field_key, e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500 disabled:opacity-50"
                />
              )}

              {/* STANDARD TEXT / URL / EMAIL / PHONE Input */}
              {['TEXT', 'URL', 'EMAIL', 'PHONE'].includes(defn.field_type) && (
                <input
                  type={defn.field_type === 'EMAIL' ? 'email' : defn.field_type === 'PHONE' ? 'tel' : 'text'}
                  disabled={disabled}
                  placeholder={defn.placeholder || `Enter ${defn.label.toLowerCase()}...`}
                  value={val}
                  onChange={(e) => onChange(defn.field_key, e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500 disabled:opacity-50"
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
