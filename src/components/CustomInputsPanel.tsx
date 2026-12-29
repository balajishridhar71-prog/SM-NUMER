import { RotateCcw } from 'lucide-react';
import type { CustomFieldDef, ProblemParamsMap } from '../types/soil';

interface CustomInputsPanelProps {
  fields: CustomFieldDef[];
  values: ProblemParamsMap;
  onChangeField: (key: string, value: number) => void;
  onReset: () => void;
}

export function CustomInputsPanel({
  fields,
  values,
  onChangeField,
  onReset,
}: CustomInputsPanelProps) {
  return (
    <div className="mt-4 pt-4 border-t border-slate-200 no-print">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <p className="text-xs font-semibold text-slate-700">
          Edit Problem Values — All Diagrams, Conversions &amp; Steps Recalculate Live
        </p>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 px-2.5 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset to Question Bank Defaults
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {fields.map((field) => (
          <div key={field.key} className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
            <label className="block">
              <span className="block text-[11px] font-medium text-slate-600 mb-1 truncate">
                {field.label}
                {field.unit ? ` (${field.unit})` : ''}
              </span>
              <input
                type="number"
                step={field.step ?? 0.1}
                min={field.min}
                max={field.max}
                value={values[field.key] ?? 0}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  if (!Number.isNaN(v)) {
                    onChangeField(field.key, v);
                  }
                }}
                className="w-full font-mono tabular-nums text-sm font-semibold text-slate-900 bg-white border border-slate-300 rounded-md px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </label>
            {field.presets && (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {field.presets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onChangeField(field.key, preset)}
                    className={`px-1.5 py-0.5 text-[10px] font-mono rounded border transition-colors cursor-pointer ${
                      Math.abs((values[field.key] ?? 0) - preset) < 0.001
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
