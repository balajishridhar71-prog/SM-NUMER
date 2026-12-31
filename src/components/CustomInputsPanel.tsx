import { RotateCcw } from 'lucide-react';
import type { CustomFieldDef, ProblemParamsMap } from '../types/soil';

interface CustomInputsPanelProps {
  fields: CustomFieldDef[];
  values: ProblemParamsMap;
  gammaW: number;
  onChangeField: (key: string, value: number) => void;
  onChangeGammaW: (value: number) => void;
  onReset: () => void;
}

export function CustomInputsPanel({
  fields,
  values,
  gammaW,
  onChangeField,
  onChangeGammaW,
  onReset,
}: CustomInputsPanelProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 no-print">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3.5 border-b border-slate-100">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 font-display">
            Live Parameter Controls (All Inputs Editable)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Drag sliders or type custom values — 3D model, 2D diagram, conversions, and every step recalculate instantly.
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Problem Defaults
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {fields.map((field) => {
          const val = values[field.key] ?? 0;
          const min = field.min ?? 0;
          const max = field.max ?? Math.max(100, val * 2);
          const step = field.step ?? 0.1;
          const sliderVal = Math.max(min, Math.min(max, val));

          return (
            <div key={field.key} className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 flex flex-col justify-between gap-2">
              <label className="block">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[11px] font-semibold text-slate-700 truncate">
                    {field.label}
                  </span>
                  {field.unit && (
                    <span className="text-[10px] font-mono text-slate-500 shrink-0">
                      {field.unit}
                    </span>
                  )}
                </div>
                <input
                  type="number"
                  step={step}
                  value={Number.isFinite(val) ? val : ''}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    if (Number.isFinite(v)) {
                      onChangeField(field.key, v);
                    }
                  }}
                  className="w-full font-mono tabular-nums text-sm font-semibold text-slate-900 bg-white border border-slate-300 rounded-md px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </label>

              {/* Smooth Range Slider */}
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-slate-400 shrink-0">{min}</span>
                <input
                  type="range"
                  min={min}
                  max={max}
                  step={step}
                  value={sliderVal}
                  aria-label={`${field.label} slider`}
                  onChange={(e) => onChangeField(field.key, parseFloat(e.target.value))}
                  className="w-full h-1.5 accent-blue-700 cursor-pointer"
                />
                <span className="text-[10px] font-mono text-slate-400 shrink-0">{max}</span>
              </div>

              {field.presets && (
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {field.presets.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => onChangeField(field.key, preset)}
                      className={`px-1.5 py-0.5 text-[10px] font-mono rounded border transition-colors cursor-pointer ${
                        Math.abs(val - preset) < 0.001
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
          );
        })}

        {/* Global Constant Control: Unit Weight of Water (γw) */}
        <div className="bg-indigo-50/70 border border-indigo-200 rounded-lg p-2.5 flex flex-col justify-between gap-2">
          <label className="block">
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-[11px] font-semibold text-indigo-950 truncate">
                Water Unit Weight γw
              </span>
              <span className="text-[10px] font-mono text-indigo-700 shrink-0">kN/m³</span>
            </div>
            <input
              type="number"
              step={0.01}
              value={gammaW}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                if (Number.isFinite(v) && v >= 5 && v <= 15) {
                  onChangeGammaW(v);
                }
              }}
              className="w-full font-mono tabular-nums text-sm font-semibold text-indigo-950 bg-white border border-indigo-300 rounded-md px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-600"
            />
          </label>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-indigo-400 shrink-0">9.5</span>
            <input
              type="range"
              min={9.5}
              max={10.2}
              step={0.01}
              value={Math.max(9.5, Math.min(10.2, gammaW))}
              aria-label="Unit weight of water slider"
              onChange={(e) => onChangeGammaW(parseFloat(e.target.value))}
              className="w-full h-1.5 accent-indigo-700 cursor-pointer"
            />
            <span className="text-[10px] font-mono text-indigo-400 shrink-0">10.2</span>
          </div>
          <div className="flex flex-wrap gap-1 pt-0.5">
            {[9.8, 9.81, 10].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onChangeGammaW(preset)}
                className={`px-1.5 py-0.5 text-[10px] font-mono rounded border transition-colors cursor-pointer ${
                  Math.abs(gammaW - preset) < 0.001
                    ? 'bg-indigo-700 text-white border-indigo-700'
                    : 'bg-white text-indigo-700 border-indigo-300 hover:bg-indigo-100'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
