import {FORMULA_STYLES} from '../data/curriculum';
import {FormulaStyleId} from '../types';

interface FormulaDisplayProps {
  formulaId: FormulaStyleId;
  size?: 'sm' | 'md' | 'lg';
  showTimes100?: boolean;
  oldValText?: string;
  newValText?: string;
}

export function FormulaDisplay({
  formulaId,
  size = 'md',
  showTimes100 = true,
  oldValText,
  newValText,
}: FormulaDisplayProps) {
  const style = FORMULA_STYLES.find((f) => f.id === formulaId) ?? FORMULA_STYLES[0];
  const topNew = newValText ?? style.newLabel;
  const bottomOld = oldValText ?? style.oldLabel;

  const isLong = topNew.length + bottomOld.length > 20;

  const sizeClass =
    size === 'lg'
      ? 'text-lg sm:text-xl font-mono'
      : size === 'sm'
        ? isLong
          ? 'text-[11px] sm:text-xs font-sans tracking-tight'
          : 'text-xs sm:text-sm font-mono'
        : isLong
          ? 'text-xs sm:text-[13px] font-sans tracking-tight'
          : 'text-sm sm:text-base font-mono';

  return (
    <div
      className={`inline-flex max-w-full flex-nowrap items-center justify-center gap-2 ${sizeClass}`}
    >
      <div className="inline-flex flex-col items-center align-middle min-w-0">
        <div className="border-b-2 border-slate-800 pb-1 px-1.5 whitespace-nowrap leading-tight">
          <span className="text-slate-700">(</span>
          <span className="font-semibold text-blue-600">{topNew}</span>
          <span className="mx-1 text-slate-700">−</span>
          <span className="font-semibold text-orange-500">{bottomOld}</span>
          <span className="text-slate-700">)</span>
        </div>
        <div className="pt-1 px-1.5 whitespace-nowrap leading-tight font-semibold text-orange-500">
          {bottomOld}
        </div>
      </div>
      {showTimes100 && (
        <span className="font-semibold text-slate-700 whitespace-nowrap shrink-0">× 100</span>
      )}
    </div>
  );
}

interface FormulaSelectorBarProps {
  formulaId: FormulaStyleId;
  onChange: (id: FormulaStyleId) => void;
}

export function FormulaSelectorBar({formulaId, onChange}: FormulaSelectorBarProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 no-print">
      <div className="text-xs sm:text-sm text-slate-600">
        <span className="font-semibold text-slate-900">Ma formule préférée :</span>{' '}
        <span className="hidden md:inline">
          choisissez la formulation qui vous aide le mieux, elle s’applique partout.
        </span>
      </div>
      <div
        className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
        role="group"
        aria-label="Choix de la notation de la formule"
      >
        {FORMULA_STYLES.map((style) => {
          const active = style.id === formulaId;
          return (
            <button
              key={style.id}
              type="button"
              onClick={() => onChange(style.id)}
              className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-white/70 hover:text-slate-900'
              }`}
            >
              {style.shortLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
}
