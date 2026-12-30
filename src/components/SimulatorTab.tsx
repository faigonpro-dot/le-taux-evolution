import {useMemo, useState} from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Minus,
  RotateCcw,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {FORMULA_STYLES, SIMULATOR_PRESETS} from '../data/curriculum';
import {FormulaStyleId, IndicatorKind, SimulatorPreset} from '../types';
import {
  computeEvolutionRate,
  formatNumberFR,
  formatPercentFR,
  parseFrenchNumber,
  qualifyEvolution,
} from '../utils/math';
import {FormulaDisplay} from './FormulaDisplay';

interface FormattedNumberInputProps {
  id?: string;
  value: number;
  decimals: number;
  onValueChange: (val: number) => void;
  className?: string;
}

function FormattedNumberInput({
  id,
  value,
  decimals,
  onValueChange,
  className = '',
}: FormattedNumberInputProps) {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState('');

  const displayValue = focused ? draft : formatNumberFR(value, decimals);

  return (
    <input
      id={id}
      type="text"
      inputMode="decimal"
      value={displayValue}
      onFocus={() => {
        setFocused(true);
        setDraft(formatNumberFR(value, decimals));
      }}
      onBlur={() => {
        setFocused(false);
        const parsed = parseFrenchNumber(draft);
        if (parsed !== null) {
          onValueChange(Math.max(0, parsed));
        }
      }}
      onChange={(e) => {
        const raw = e.target.value;
        setDraft(raw);
        const parsed = parseFrenchNumber(raw);
        if (parsed !== null) {
          onValueChange(Math.max(0, parsed));
        }
      }}
      className={className}
    />
  );
}

interface SimulatorTabProps {
  formulaId: FormulaStyleId;
}

const INDICATOR_OPTIONS: {id: IndicatorKind; label: string; defaultUnit: string}[] = [
  {id: 'ca', label: "Chiffre d'affaires", defaultUnit: '€'},
  {id: 'quantites', label: 'Quantités vendues', defaultUnit: 'articles'},
  {id: 'marge', label: 'Marge brute', defaultUnit: '€'},
  {id: 'panier', label: 'Panier moyen', defaultUnit: '€'},
  {id: 'retours', label: 'Taux de retours / casse', defaultUnit: '%'},
];

const PERIOD_OPTIONS = ['Semaine', 'Mois', 'Trimestre', 'Semestre', 'Année'];

const PERIOD_DEFAULTS: Record<string, {oldPeriod: string; newPeriod: string}> = {
  Semaine: {oldPeriod: 'Lundi', newPeriod: 'Samedi'},
  Mois: {oldPeriod: '1er du mois', newPeriod: '30 du mois'},
  Trimestre: {oldPeriod: '1er janvier', newPeriod: '31 mars'},
  Semestre: {oldPeriod: '1er janvier', newPeriod: '30 juin'},
  Année: {oldPeriod: '2019', newPeriod: '2020'},
};

interface ScaleDefault {
  oldValue: number;
  newValue: number;
  max: number;
  step: number;
  productBOld?: number;
  productBNew?: number;
}

const VALUE_DEFAULTS: Record<IndicatorKind, Record<string, ScaleDefault>> = {
  ca: {
    Semaine: {oldValue: 3200, newValue: 3840, max: 10000, step: 100, productBOld: 1400, productBNew: 1120},
    Mois: {oldValue: 18500, newValue: 22200, max: 50000, step: 500, productBOld: 6400, productBNew: 4800},
    Trimestre: {oldValue: 58000, newValue: 64960, max: 150000, step: 1000, productBOld: 24000, productBNew: 20400},
    Semestre: {oldValue: 120000, newValue: 134400, max: 300000, step: 2000, productBOld: 48000, productBNew: 40800},
    Année: {oldValue: 245000, newValue: 281750, max: 600000, step: 5000, productBOld: 95000, productBNew: 80750},
  },
  quantites: {
    Semaine: {oldValue: 85, newValue: 102, max: 300, step: 5, productBOld: 45, productBNew: 36},
    Mois: {oldValue: 360, newValue: 432, max: 1000, step: 10, productBOld: 210, productBNew: 168},
    Trimestre: {oldValue: 1150, newValue: 1380, max: 3000, step: 25, productBOld: 640, productBNew: 512},
    Semestre: {oldValue: 2400, newValue: 2760, max: 6000, step: 50, productBOld: 1200, productBNew: 960},
    Année: {oldValue: 4800, newValue: 5760, max: 12000, step: 100, productBOld: 2500, productBNew: 2000},
  },
  marge: {
    Semaine: {oldValue: 950, newValue: 1140, max: 3000, step: 25, productBOld: 400, productBNew: 340},
    Mois: {oldValue: 5400, newValue: 6210, max: 15000, step: 100, productBOld: 2100, productBNew: 1785},
    Trimestre: {oldValue: 17500, newValue: 15750, max: 45000, step: 500, productBOld: 6800, productBNew: 7480},
    Semestre: {oldValue: 36000, newValue: 41400, max: 90000, step: 1000, productBOld: 14000, productBNew: 11900},
    Année: {oldValue: 74000, newValue: 85100, max: 180000, step: 2000, productBOld: 28000, productBNew: 23800},
  },
  panier: {
    Semaine: {oldValue: 24.5, newValue: 26.95, max: 100, step: 0.5},
    Mois: {oldValue: 28, newValue: 30.8, max: 100, step: 0.5},
    Trimestre: {oldValue: 34, newValue: 37.4, max: 120, step: 0.5},
    Semestre: {oldValue: 38.5, newValue: 36.19, max: 120, step: 0.5},
    Année: {oldValue: 42, newValue: 48.3, max: 150, step: 0.5},
  },
  retours: {
    Semaine: {oldValue: 4.5, newValue: 3.6, max: 20, step: 0.1},
    Mois: {oldValue: 5.2, newValue: 3.9, max: 20, step: 0.1},
    Trimestre: {oldValue: 6, newValue: 4.5, max: 20, step: 0.1},
    Semestre: {oldValue: 7.5, newValue: 5.1, max: 25, step: 0.1},
    Année: {oldValue: 8.5, newValue: 5.1, max: 25, step: 0.1},
  },
};

export function SimulatorTab({formulaId}: SimulatorTabProps) {
  const initialPreset = SIMULATOR_PRESETS[0];
  const [activePresetId, setActivePresetId] = useState<string>(initialPreset.id);
  const [indicator, setIndicator] = useState<IndicatorKind>(initialPreset.indicator);
  const [unit, setUnit] = useState<string>(initialPreset.unit);
  const [periodLabel, setPeriodLabel] = useState<string>(initialPreset.periodLabel);
  const [oldPeriod, setOldPeriod] = useState<string>(initialPreset.oldPeriod);
  const [newPeriod, setNewPeriod] = useState<string>(initialPreset.newPeriod);
  const [oldValue, setOldValue] = useState<number>(initialPreset.oldValue);
  const [newValue, setNewValue] = useState<number>(initialPreset.newValue);
  const [productAName, setProductAName] = useState<string>(initialPreset.productAName ?? 'Produit A');
  const [compareTotal, setCompareTotal] = useState<boolean>(false);
  const [productBName, setProductBName] = useState<string>(
    initialPreset.productB?.name ?? 'Produit B'
  );
  const [oldValueB, setOldValueB] = useState<number>(initialPreset.productB?.oldValue ?? 850);
  const [newValueB, setNewValueB] = useState<number>(initialPreset.productB?.newValue ?? 1250);

  const activeStyle = FORMULA_STYLES.find((f) => f.id === formulaId) ?? FORMULA_STYLES[0];
  const activePreset = SIMULATOR_PRESETS.find((p) => p.id === activePresetId);

  const applyPreset = (preset: SimulatorPreset) => {
    setActivePresetId(preset.id);
    setIndicator(preset.indicator);
    setUnit(preset.unit);
    setPeriodLabel(preset.periodLabel);
    setOldPeriod(preset.oldPeriod);
    setNewPeriod(preset.newPeriod);
    setOldValue(preset.oldValue);
    setNewValue(preset.newValue);
    setProductAName(preset.productAName ?? 'Produit A');
    if (preset.productB) {
      setProductBName(preset.productB.name);
      setOldValueB(preset.productB.oldValue);
      setNewValueB(preset.productB.newValue);
    } else {
      setCompareTotal(false);
    }
  };

  const resetCurrent = () => {
    const preset = SIMULATOR_PRESETS.find((p) => p.id === activePresetId) ?? SIMULATOR_PRESETS[0];
    applyPreset(preset);
  };

  const scaleConfig = VALUE_DEFAULTS[indicator][periodLabel] ?? VALUE_DEFAULTS[indicator].Année;

  const sliderMax = useMemo(() => {
    return Math.max(scaleConfig.max, oldValue * 1.4, newValue * 1.4);
  }, [scaleConfig.max, oldValue, newValue]);

  const sliderStep = scaleConfig.step;

  const decimals = indicator === 'retours' || indicator === 'panier' ? 2 : 0;

  const rateA = computeEvolutionRate(oldValue, newValue);
  const diffA = newValue - oldValue;
  const qualification =
    rateA !== null ? qualifyEvolution(rateA, indicator) : null;

  const rateB = computeEvolutionRate(oldValueB, newValueB);
  const totalOld = oldValue + oldValueB;
  const totalNew = newValue + newValueB;
  const trueTotalRate = computeEvolutionRate(totalOld, totalNew);
  const wrongSumRate = rateA !== null && rateB !== null ? rateA + rateB : null;

  const maxBarValue = Math.max(oldValue, newValue, 1);
  const oldHeightPct = Math.max(6, Math.min(100, (oldValue / maxBarValue) * 100));
  const newHeightPct = Math.max(6, Math.min(100, (newValue / maxBarValue) * 100));

  const gaugePosition =
    rateA === null ? 50 : Math.max(0, Math.min(100, ((rateA + 50) / 100) * 100));

  const formatUnitVal = (v: number) =>
    unit === '€'
      ? `${formatNumberFR(v, decimals)} €`
      : unit === '%'
        ? `${formatNumberFR(v, decimals)} %`
        : `${formatNumberFR(v, decimals)} ${unit}`;

  return (
    <div className="space-y-6">
      {/* Preset selector bar */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Simulateur de taux d’évolution</h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Choisissez une situation professionnelle ou modifiez librement les valeurs pour
              observer l’impact sur le calcul et l’analyse.
            </p>
          </div>
          <button
            type="button"
            onClick={resetCurrent}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Réinitialiser
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {SIMULATOR_PRESETS.map((preset) => {
            const active = preset.id === activePresetId;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Two-zone interactive sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls Panel (Left) */}
        <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-slate-700">
              Indicateur étudié
            </label>
            <select
              value={indicator}
              onChange={(e) => {
                const next = e.target.value as IndicatorKind;
                setIndicator(next);
                const opt = INDICATOR_OPTIONS.find((o) => o.id === next);
                if (opt) setUnit(opt.defaultUnit);
                const nextScale = VALUE_DEFAULTS[next][periodLabel] ?? VALUE_DEFAULTS[next].Année;
                setOldValue(nextScale.oldValue);
                setNewValue(nextScale.newValue);
                if (nextScale.productBOld !== undefined && nextScale.productBNew !== undefined) {
                  setOldValueB(nextScale.productBOld);
                  setNewValueB(nextScale.productBNew);
                } else {
                  setCompareTotal(false);
                }
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              {INDICATOR_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
            {indicator === 'retours' && (
              <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                Pour cet indicateur de perte, une baisse du pourcentage traduit une amélioration.
              </p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Période
              </label>
              <select
                value={periodLabel}
                onChange={(e) => {
                  const next = e.target.value;
                  setPeriodLabel(next);
                  const defaults = PERIOD_DEFAULTS[next];
                  if (defaults) {
                    setOldPeriod(defaults.oldPeriod);
                    setNewPeriod(defaults.newPeriod);
                  }
                  const nextScale = VALUE_DEFAULTS[indicator][next];
                  if (nextScale) {
                    setOldValue(nextScale.oldValue);
                    setNewValue(nextScale.newValue);
                    if (nextScale.productBOld !== undefined && nextScale.productBNew !== undefined) {
                      setOldValueB(nextScale.productBOld);
                      setNewValueB(nextScale.productBNew);
                    }
                  }
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs text-slate-900"
              >
                {PERIOD_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-orange-500 mb-1 truncate">
                Libellé ({activeStyle.oldLabel})
              </label>
              <input
                type="text"
                value={oldPeriod}
                onChange={(e) => setOldPeriod(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs text-slate-900"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-blue-700 mb-1 truncate">
                Libellé ({activeStyle.newLabel})
              </label>
              <input
                type="text"
                value={newPeriod}
                onChange={(e) => setNewPeriod(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs text-slate-900"
              />
            </div>
          </div>

          {/* Old Value Slider + Input */}
          <div className="space-y-2 rounded-lg border border-orange-200/80 bg-orange-50/40 p-4">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="sim-old-val"
                className="text-xs font-bold text-orange-500"
              >
                {activeStyle.oldLabel} — {oldPeriod}
              </label>
              <div className="flex items-center gap-1.5">
                <FormattedNumberInput
                  id="sim-old-val"
                  value={oldValue}
                  decimals={decimals}
                  onValueChange={setOldValue}
                  className="w-28 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-right font-mono text-sm tabular-nums text-slate-900"
                />
                <span className="text-xs font-medium text-slate-600">{unit}</span>
              </div>
            </div>
            <input
              type="range"
              aria-label={`Curseur valeur ${activeStyle.oldLabel}`}
              min={0}
              max={sliderMax}
              step={sliderStep}
              value={Math.min(oldValue, sliderMax)}
              onChange={(e) => setOldValue(Number(e.target.value))}
              className="w-full accent-orange-500 cursor-pointer"
            />
          </div>

          {/* New Value Slider + Input */}
          <div className="space-y-2 rounded-lg border border-blue-200/80 bg-blue-50/40 p-4">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="sim-new-val"
                className="text-xs font-bold text-blue-700"
              >
                {activeStyle.newLabel} — {newPeriod}
              </label>
              <div className="flex items-center gap-1.5">
                <FormattedNumberInput
                  id="sim-new-val"
                  value={newValue}
                  decimals={decimals}
                  onValueChange={setNewValue}
                  className="w-28 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-right font-mono text-sm tabular-nums text-slate-900"
                />
                <span className="text-xs font-medium text-slate-600">{unit}</span>
              </div>
            </div>
            <input
              type="range"
              aria-label={`Curseur valeur ${activeStyle.newLabel}`}
              min={0}
              max={sliderMax}
              step={sliderStep}
              value={Math.min(newValue, sliderMax)}
              onChange={(e) => setNewValue(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>

          {/* Optional Product B toggle for Total Trap demonstration */}
          {indicator !== 'panier' && indicator !== 'retours' && (
            <div className="border-t border-slate-200 pt-4 space-y-3">
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <div>
                  <div className="text-xs font-bold text-slate-900">
                    Tester le piège de la ligne TOTAL
                  </div>
                  <div className="text-[11px] text-slate-600">
                    Ajoutez un second produit pour comparer la fausse somme et le vrai total.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={compareTotal}
                  onChange={(e) => setCompareTotal(e.target.checked)}
                  className="h-4 w-4 accent-indigo-600 cursor-pointer shrink-0"
                />
              </label>

              {compareTotal && (
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Nom produit 1
                      </label>
                      <input
                        type="text"
                        value={productAName}
                        onChange={(e) => setProductAName(e.target.value)}
                        className="w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Nom produit 2
                      </label>
                      <input
                        type="text"
                        value={productBName}
                        onChange={(e) => setProductBName(e.target.value)}
                        className="w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-orange-500 mb-1">
                        {productBName} ({oldPeriod})
                      </label>
                      <FormattedNumberInput
                        value={oldValueB}
                        decimals={decimals}
                        onValueChange={setOldValueB}
                        className="w-full rounded-md border border-slate-300 bg-white px-2 py-1 font-mono text-xs tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-blue-700 mb-1">
                        {productBName} ({newPeriod})
                      </label>
                      <FormattedNumberInput
                        value={newValueB}
                        decimals={decimals}
                        onValueChange={setNewValueB}
                        className="w-full rounded-md border border-slate-300 bg-white px-2 py-1 font-mono text-xs tabular-nums"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activePreset && (
            <div className="text-xs text-slate-500 border-t border-slate-100 pt-3">
              <strong className="text-slate-700">{activePreset.sector} :</strong>{' '}
              {activePreset.context}
            </div>
          )}
        </section>

        {/* Visual Stage & Analysis (Right) */}
        <section className="lg:col-span-7 space-y-5">
          {/* Primary Result Card + Proportional Bars */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
            {rateA === null ? (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900 flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">Division par zéro impossible</div>
                  <p className="text-xs mt-1">
                    La valeur de départ ({activeStyle.oldLabel}) doit être supérieure à 0 pour
                    pouvoir calculer un taux d’évolution.
                  </p>
                </div>
              </div>
            ) : (
              <>
                {/* Headline KPI */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                  <div>
                    <div className="text-xs font-semibold text-slate-500">
                      Taux d’évolution ({oldPeriod} → {newPeriod})
                    </div>
                    <div
                      className={`mt-1 font-mono text-4xl font-bold tabular-nums tracking-tight ${
                        qualification?.tone === 'positive'
                          ? 'text-emerald-700'
                          : qualification?.tone === 'negative'
                            ? 'text-rose-700'
                            : 'text-slate-800'
                      }`}
                    >
                      {formatPercentFR(rateA)}
                    </div>
                  </div>
                  <div className="flex flex-col items-start sm:items-end gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold ${
                        qualification?.tone === 'positive'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : qualification?.tone === 'negative'
                            ? 'bg-rose-50 text-rose-800 border border-rose-200'
                            : 'bg-slate-100 text-slate-800 border border-slate-200'
                      }`}
                    >
                      {rateA > 0.4 ? (
                        <TrendingUp className="h-3.5 w-3.5" />
                      ) : rateA < -0.4 ? (
                        <TrendingDown className="h-3.5 w-3.5" />
                      ) : (
                        <Minus className="h-3.5 w-3.5" />
                      )}
                      {qualification?.polarityLabel} · {qualification?.label}
                    </span>
                    <div className="font-mono text-xs tabular-nums text-slate-600">
                      Écart absolu :{' '}
                      <strong className="text-slate-900">
                        {diffA > 0 ? `+${formatUnitVal(diffA)}` : formatUnitVal(diffA)}
                      </strong>
                      {indicator === 'retours' && (
                        <span className="font-sans text-slate-500"> (en points)</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Proportional Visual Comparison Bars with dynamic evolution arrow */}
                {(() => {
                  const barAreaPx = 140;
                  const svgHeight = 164;
                  const y1 = svgHeight - (oldHeightPct / 100) * barAreaPx - 8;
                  const y2 = svgHeight - (newHeightPct / 100) * barAreaPx - 8;
                  const arrowColor =
                    qualification?.tone === 'positive'
                      ? '#16a34a'
                      : qualification?.tone === 'negative'
                        ? '#dc2626'
                        : '#64748b';
                  const markerId = `evo-arrow-${qualification?.tone ?? 'neutral'}`;
                  return (
                    <div className="space-y-2">
                      <div className="flex items-end justify-center px-3 sm:px-6 pt-10 pb-0 border-b border-slate-200 bg-slate-50/60 rounded-t-lg">
                        {/* Old Bar */}
                        <div className="flex items-end h-[140px] w-24 sm:w-28 shrink-0">
                          <div
                            className="relative w-full rounded-t-md bg-orange-500 transition-all duration-200"
                            style={{height: `${oldHeightPct}%`}}
                            aria-label={`Barre ${oldPeriod}: ${formatUnitVal(oldValue)}`}
                          >
                            <span className="absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 font-mono text-xs font-bold tabular-nums text-orange-500 whitespace-nowrap">
                              {formatUnitVal(oldValue)}
                            </span>
                          </div>
                        </div>

                        {/* Dynamic SVG directional arrow */}
                        <svg
                          viewBox={`0 0 96 ${svgHeight}`}
                          className="w-16 sm:w-24 h-[164px] shrink-0 overflow-visible pointer-events-none"
                          aria-hidden="true"
                        >
                          <defs>
                            <marker
                              id={markerId}
                              viewBox="0 0 10 10"
                              refX="7"
                              refY="5"
                              markerWidth="4.8"
                              markerHeight="4.8"
                              orient="auto"
                            >
                              <path d="M 0 1 L 10 5 L 0 9 z" fill={arrowColor} />
                            </marker>
                          </defs>
                          <line
                            x1="8"
                            y1={y1}
                            x2="86"
                            y2={y2}
                            stroke={arrowColor}
                            strokeWidth="4"
                            strokeLinecap="round"
                            markerEnd={`url(#${markerId})`}
                            className="transition-all duration-200"
                          />
                        </svg>

                        {/* New Bar */}
                        <div className="flex items-end h-[140px] w-24 sm:w-28 shrink-0">
                          <div
                            className="relative w-full rounded-t-md bg-blue-600 transition-all duration-200"
                            style={{height: `${newHeightPct}%`}}
                            aria-label={`Barre ${newPeriod}: ${formatUnitVal(newValue)}`}
                          >
                            <span className="absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 font-mono text-xs font-bold tabular-nums text-blue-700 whitespace-nowrap">
                              {formatUnitVal(newValue)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-center px-3 sm:px-6 text-xs font-semibold">
                        <div className="w-24 sm:w-28 shrink-0 text-center text-orange-500">
                          {oldPeriod} ({activeStyle.oldLabel})
                        </div>
                        <div className="w-16 sm:w-24 shrink-0" />
                        <div className="w-24 sm:w-28 shrink-0 text-center text-blue-700">
                          {newPeriod} ({activeStyle.newLabel})
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Scale Gauge (-50% to +50%) */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 tabular-nums">
                    <span>−50 %</span>
                    <span>−15 %</span>
                    <span className="font-semibold text-slate-700">0 % (stable)</span>
                    <span>+15 %</span>
                    <span>+50 %</span>
                  </div>
                  <div className="relative h-2.5 w-full rounded-full bg-gradient-to-r from-rose-200 via-slate-200 to-emerald-200">
                    <div
                      className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-4 w-4 rounded-full border-2 border-white bg-indigo-600 shadow transition-all duration-150"
                      style={{left: `${gaugePosition}%`}}
                    />
                  </div>
                </div>

                {/* Step by step formula */}
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3">
                  <div className="text-xs font-semibold text-slate-600">
                    Détail du calcul ({activeStyle.shortLabel})
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                    <FormulaDisplay
                      formulaId={formulaId}
                      size="sm"
                      oldValText={formatNumberFR(oldValue, decimals)}
                      newValText={formatNumberFR(newValue, decimals)}
                    />
                    <span className="font-mono text-sm font-bold tabular-nums text-slate-900">
                      = {formatPercentFR(rateA)}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-200 text-xs font-mono tabular-nums text-slate-700">
                    <div>
                      <span className="font-sans text-slate-500 block">1. Écart</span>
                      {formatNumberFR(newValue, decimals)} − {formatNumberFR(oldValue, decimals)} ={' '}
                      <strong className="text-slate-900">
                        {formatNumberFR(diffA, decimals)}
                      </strong>
                    </div>
                    <div>
                      <span className="font-sans text-slate-500 block">2. Division</span>
                      {formatNumberFR(diffA, decimals)} ÷ {formatNumberFR(oldValue, decimals)} ={' '}
                      <strong className="text-slate-900">
                        {formatNumberFR(diffA / oldValue, 4)}
                      </strong>
                    </div>
                    <div>
                      <span className="font-sans text-slate-500 block">3. Pourcentage</span>
                      {formatNumberFR(diffA / oldValue, 4)} × 100 ={' '}
                      <strong className="text-slate-900">{formatPercentFR(rateA)}</strong>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Automatic professional analysis */}
          {rateA !== null && qualification && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-indigo-600" />
                Analyse/Interprétation
              </h3>
              <p className="text-sm leading-relaxed text-slate-800 bg-slate-50 border border-slate-200 rounded-lg p-4">
                « Entre {oldPeriod} et {newPeriod}, {qualification.verbPhrase}, passant de{' '}
                <strong className="font-mono tabular-nums text-orange-500">
                  {formatUnitVal(oldValue)}
                </strong>{' '}
                à{' '}
                <strong className="font-mono tabular-nums text-blue-700">
                  {formatUnitVal(newValue)}
                </strong>
                , soit une variation de{' '}
                <strong className="font-mono tabular-nums text-slate-900">
                  {formatPercentFR(rateA)}
                </strong>{' '}
                ({diffA > 0 ? `+${formatUnitVal(diffA)}` : formatUnitVal(diffA)}). »
              </p>
              <div className="text-xs sm:text-sm text-slate-700">
                <strong className="font-semibold text-slate-900">Piste d’action commerciale :</strong>{' '}
                {qualification.recommendation}
              </div>
            </div>
          )}

          {/* Live Total Trap Comparison */}
          {compareTotal && rateA !== null && rateB !== null && trueTotalRate !== null && wrongSumRate !== null && (
            <div className="rounded-xl border border-indigo-200 bg-white p-6 space-y-4">
              <h3 className="text-sm font-bold text-slate-900">
                Démonstration en direct : pourquoi on n’additionne jamais les %
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600">
                      <th className="py-2 px-3">Famille</th>
                      <th className="py-2 px-3 text-right text-orange-500">{oldPeriod}</th>
                      <th className="py-2 px-3 text-right text-blue-700">{newPeriod}</th>
                      <th className="py-2 px-3 text-right">Taux</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-mono tabular-nums">
                    <tr>
                      <td className="py-2 px-3 font-sans font-medium">{productAName}</td>
                      <td className="py-2 px-3 text-right text-orange-500">
                        {formatNumberFR(oldValue, decimals)}
                      </td>
                      <td className="py-2 px-3 text-right text-blue-700">
                        {formatNumberFR(newValue, decimals)}
                      </td>
                      <td className="py-2 px-3 text-right font-semibold">
                        {formatPercentFR(rateA)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 font-sans font-medium">{productBName}</td>
                      <td className="py-2 px-3 text-right text-orange-500">
                        {formatNumberFR(oldValueB, decimals)}
                      </td>
                      <td className="py-2 px-3 text-right text-blue-700">
                        {formatNumberFR(newValueB, decimals)}
                      </td>
                      <td className="py-2 px-3 text-right font-semibold">
                        {formatPercentFR(rateB)}
                      </td>
                    </tr>
                    <tr className="bg-indigo-50/60 font-bold">
                      <td className="py-2 px-3 font-sans">TOTAL réel</td>
                      <td className="py-2 px-3 text-right text-orange-500">
                        {formatNumberFR(totalOld, decimals)}
                      </td>
                      <td className="py-2 px-3 text-right text-blue-700">
                        {formatNumberFR(totalNew, decimals)}
                      </td>
                      <td className="py-2 px-3 text-right text-emerald-700">
                        {formatPercentFR(trueTotalRate)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono tabular-nums">
                <div className="rounded-lg border border-rose-200 bg-rose-50/60 p-3">
                  <div className="font-sans font-semibold text-rose-700 mb-0.5">
                    Somme des % (FAUX)
                  </div>
                  <div className="line-through text-slate-700">
                    {formatPercentFR(rateA)} + ({formatPercentFR(rateB)}) ={' '}
                    {formatPercentFR(wrongSumRate)}
                  </div>
                </div>
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3">
                  <div className="font-sans font-semibold text-emerald-700 mb-0.5">
                    Taux du TOTAL (JUSTE)
                  </div>
                  <div className="font-bold text-slate-900">
                    ({formatNumberFR(totalNew, decimals)} − {formatNumberFR(totalOld, decimals)}) ÷{' '}
                    {formatNumberFR(totalOld, decimals)} × 100 = {formatPercentFR(trueTotalRate)}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
