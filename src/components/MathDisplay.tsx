import type { FormulaToken } from '../types/soil';
import { SYMBOL_COLOR_CLASSES } from '../types/soil';

interface MathDisplayProps {
  tokens: FormulaToken[];
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
}

export function MathDisplay({ tokens, variant = 'light', size = 'md' }: MathDisplayProps) {
  const sizeClass =
    size === 'lg' ? 'text-lg sm:text-xl' : size === 'sm' ? 'text-sm' : 'text-[15px] sm:text-base';

  const renderToken = (token: FormulaToken, idx: number) => {
    if (token.type === 'text') {
      return (
        <span
          key={idx}
          className={`whitespace-pre font-mono tabular-nums ${
            variant === 'dark' ? 'text-slate-200' : 'text-slate-700'
          }`}
        >
          {token.value}
        </span>
      );
    }

    if (token.type === 'var') {
      const colorStyle = token.colorKey ? SYMBOL_COLOR_CLASSES[token.colorKey] : null;
      const cls =
        variant === 'dark'
          ? colorStyle
            ? colorStyle.darkText
            : 'text-white'
          : colorStyle
            ? `${colorStyle.text} ${colorStyle.bg} border ${colorStyle.border} px-1.5 py-0.5 rounded`
            : 'text-slate-900 font-semibold';

      return (
        <span
          key={idx}
          className={`inline-flex items-baseline font-mono tabular-nums font-semibold leading-none ${cls}`}
        >
          <span>{token.symbol}</span>
          {token.sub && <sub className="text-[0.68em] ml-[1px] font-medium leading-none">{token.sub}</sub>}
          {token.sup && <sup className="text-[0.68em] ml-[1px] font-medium leading-none">{token.sup}</sup>}
        </span>
      );
    }

    if (token.type === 'frac') {
      return (
        <span key={idx} className="inline-flex flex-col items-center justify-center mx-1.5 align-middle">
          <span className="flex items-center justify-center gap-1 px-1.5 pb-1 leading-tight">
            {token.num.map((t, i) => renderToken(t, i))}
          </span>
          <span
            className={`w-full h-[1.5px] ${variant === 'dark' ? 'bg-indigo-300/80' : 'bg-slate-600'}`}
          />
          <span className="flex items-center justify-center gap-1 px-1.5 pt-1 leading-tight">
            {token.den.map((t, i) => renderToken(t, i))}
          </span>
        </span>
      );
    }

    return null;
  };

  return (
    <div className={`inline-flex flex-wrap items-center gap-x-1.5 gap-y-2 leading-normal ${sizeClass}`}>
      {tokens.map((token, idx) => renderToken(token, idx))}
    </div>
  );
}
