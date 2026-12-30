import {useState} from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  HelpCircle,
  RotateCcw,
  Shuffle,
  XCircle,
} from 'lucide-react';
import {
  FORMULA_STYLES,
  PDF_EX3_ROWS,
} from '../data/curriculum';
import {FormulaStyleId, SituationExercise} from '../types';
import {generateRandomSituations} from '../utils/situationGenerator';
import {
  computeEvolutionRate,
  formatNumberFR,
  formatPercentFR,
  formatRateInputValue,
  isClose,
  parseFrenchNumber,
  round2,
  validateRateInput,
} from '../utils/math';
import {FormulaDisplay} from './FormulaDisplay';

interface ExercisesTabProps {
  formulaId: FormulaStyleId;
  onComplete: (id: string) => void;
}

type SeriesId = 'pdf-evo' | 'situations';

interface PracticeRow {
  id: string;
  product: string;
  oldVal: number;
  newVal: number;
  isTotal?: boolean;
}

interface PracticeDataset {
  id: string;
  eyebrow: string;
  title: string;
  productColHeader: string;
  oldPeriodLabel: string;
  newPeriodLabel: string;
  metricLabel: string;
  unit: string;
  rows: PracticeRow[];
  totalOld: number;
  totalNew: number;
}

const DEFAULT_PDF_DATASET: PracticeDataset = {
  id: 'pdf-default',
  eyebrow: 'Exercice de la fiche — Calculs de base',
  title: 'Déterminez le taux d’évolution des ventes (2018 → 2019)',
  productColHeader: 'Produit',
  oldPeriodLabel: '2018',
  newPeriodLabel: '2019',
  metricLabel: 'Ventes',
  unit: '',
  rows: PDF_EX3_ROWS.map((r) => ({
    id: r.id,
    product: r.product,
    oldVal: r.val2018,
    newVal: r.val2019,
    isTotal: r.isTotal,
  })),
  totalOld: 59761,
  totalNew: 58933,
};

interface RandomTemplate {
  id: string;
  sector: string;
  metricLabel: string;
  productColHeader: string;
  unit: string;
  products: string[];
  minVal: number;
  maxVal: number;
  step: number;
}

const RANDOM_TEMPLATES: RandomTemplate[] = [
  {
    id: 'pret-a-porter-ca',
    sector: 'Prêt-à-porter',
    metricLabel: 'CA',
    productColHeader: 'Famille',
    unit: '€',
    products: ['Manteaux & vestes', 'Pantalons', 'Chemises', 'Pulls & mailles', 'Accessoires'],
    minVal: 4500,
    maxVal: 32000,
    step: 100,
  },
  {
    id: 'sport-qtes',
    sector: 'Équipement sportif',
    metricLabel: 'Qtés',
    productColHeader: 'Article',
    unit: '',
    products: ['Chaussures running', 'Maillots techniques', 'Ballons', 'Sacs de sport', 'Gourdes'],
    minVal: 120,
    maxVal: 1400,
    step: 10,
  },
  {
    id: 'parfumerie-ca',
    sector: 'Parfumerie & beauté',
    metricLabel: 'CA',
    productColHeader: 'Gamme',
    unit: '€',
    products: ['Parfums femme', 'Parfums homme', 'Soins visage', 'Maquillage', 'Coffrets cadeaux'],
    minVal: 6000,
    maxVal: 38000,
    step: 100,
  },
  {
    id: 'bricolage-marge',
    sector: 'Bricolage & jardin',
    metricLabel: 'Marge brute',
    productColHeader: 'Rayon',
    unit: '€',
    products: ['Outillage électroportatif', 'Peintures', 'Éclairage', 'Plantes d’extérieur', 'Quincaillerie'],
    minVal: 1800,
    maxVal: 14500,
    step: 50,
  },
  {
    id: 'boulangerie-qtes',
    sector: 'Boulangerie & snacking',
    metricLabel: 'Qtés',
    productColHeader: 'Produit',
    unit: '',
    products: ['Baguettes tradition', 'Viennoiseries', 'Sandwichs', 'Salades', 'Pâtisseries'],
    minVal: 250,
    maxVal: 2400,
    step: 10,
  },
  {
    id: 'multimedia-ca',
    sector: 'Rayon Multimédia',
    metricLabel: 'CA',
    productColHeader: 'Catégorie',
    unit: '€',
    products: ['Smartphones', 'Écouteurs sans fil', 'Tablettes', 'Enceintes', 'Chargeurs & câbles'],
    minVal: 8000,
    maxVal: 52000,
    step: 100,
  },
  {
    id: 'epicerie-marge',
    sector: 'Épicerie fine',
    metricLabel: 'Marge brute',
    productColHeader: 'Famille',
    unit: '€',
    products: ['Huiles & vinaigres', 'Chocolats', 'Thés & cafés', 'Confitures artisanales', 'Biscuits'],
    minVal: 900,
    maxVal: 8500,
    step: 20,
  },
  {
    id: 'librairie-qtes',
    sector: 'Librairie & papeterie',
    metricLabel: 'Qtés',
    productColHeader: 'Produit',
    unit: '',
    products: ['Romans', 'Bandes dessinées', 'Cahiers & carnets', 'Stylos', 'Agendas'],
    minVal: 180,
    maxVal: 1800,
    step: 5,
  },
];

const RANDOM_PERIOD_PAIRS: [string, string][] = [
  ['2024', '2025'],
  ['2025', '2026'],
  ['S1 2025', 'S1 2026'],
  ['T1 2025', 'T1 2026'],
  ['Octobre', 'Novembre'],
  ['Mars', 'Avril'],
];

function randomIntStep(min: number, max: number, step: number): number {
  const steps = Math.floor((max - min) / step);
  return min + Math.floor(Math.random() * (steps + 1)) * step;
}

function generateRandomDataset(currentTemplateId?: string): PracticeDataset {
  const candidates = RANDOM_TEMPLATES.filter((t) => t.id !== currentTemplateId);
  const template = candidates[Math.floor(Math.random() * candidates.length)];
  const [oldPeriodLabel, newPeriodLabel] =
    RANDOM_PERIOD_PAIRS[Math.floor(Math.random() * RANDOM_PERIOD_PAIRS.length)];

  const includeZeroRow = Math.random() < 0.35;
  const zeroIdx = includeZeroRow ? Math.floor(Math.random() * template.products.length) : -1;

  const productRows: PracticeRow[] = template.products.map((name, idx) => {
    const oldVal = randomIntStep(template.minVal, template.maxVal, template.step);
    let newVal = oldVal;

    if (idx !== zeroIdx) {
      // Ensure varied positive and negative changes
      const goUp = idx === 0 ? true : idx === 1 ? false : Math.random() < 0.52;
      const pctMag = 0.05 + Math.random() * 0.35; // 5% to 40%
      const factor = goUp ? 1 + pctMag : Math.max(0.55, 1 - pctMag);
      newVal = Math.max(template.step, Math.round((oldVal * factor) / template.step) * template.step);
      if (newVal === oldVal) {
        newVal = oldVal + (goUp ? template.step : -template.step);
      }
    }

    return {
      id: `p-${idx}`,
      product: name,
      oldVal,
      newVal,
    };
  });

  const totalOld = productRows.reduce((sum, r) => sum + r.oldVal, 0);
  const totalNew = productRows.reduce((sum, r) => sum + r.newVal, 0);

  const metricTitle =
    template.metricLabel === 'CA'
      ? 'du chiffre d’affaires'
      : template.metricLabel === 'Qtés'
        ? 'des quantités vendues'
        : 'de la marge brute';

  return {
    id: `${template.id}-${Date.now()}`,
    eyebrow: `Tableau aléatoire — ${template.sector}`,
    title: `Déterminez le taux d’évolution ${metricTitle} (${oldPeriodLabel} → ${newPeriodLabel})`,
    productColHeader: template.productColHeader,
    oldPeriodLabel,
    newPeriodLabel,
    metricLabel: template.metricLabel,
    unit: template.unit,
    rows: [
      ...productRows,
      {
        id: 'total',
        product: 'TOTAL',
        oldVal: totalOld,
        newVal: totalNew,
        isTotal: true,
      },
    ],
    totalOld,
    totalNew,
  };
}

export function ExercisesTab({formulaId, onComplete}: ExercisesTabProps) {
  const [series, setSeries] = useState<SeriesId>('pdf-evo');
  const activeStyle = FORMULA_STYLES.find((f) => f.id === formulaId) ?? FORMULA_STYLES[0];

  // Series 1: PDF Exercise 3 (2018 -> 2019) or randomized commercial table
  const [dataset, setDataset] = useState<PracticeDataset>(DEFAULT_PDF_DATASET);
  const [showFormulaHelp, setShowFormulaHelp] = useState(false);
  const [totalOldInput, setTotalOldInput] = useState('');
  const [totalNewInput, setTotalNewInput] = useState('');
  const [ex3Inputs, setEx3Inputs] = useState<Record<string, string>>({});
  const [ex3Checked, setEx3Checked] = useState(false);
  const [ex3ShowSolution, setEx3ShowSolution] = useState(false);

  // Series 2: Randomized professional situations
  const [situations, setSituations] = useState<SituationExercise[]>(() =>
    generateRandomSituations(5)
  );
  const [sitInputs, setSitInputs] = useState<Record<string, string>>({});
  const [sitChoice, setSitChoice] = useState<Record<string, string>>({});
  const [sitChecked, setSitChecked] = useState<Record<string, boolean>>({});
  const [sitHint, setSitHint] = useState<Record<string, boolean>>({});

  const handleGenerateRandomSituations = () => {
    setSituations(generateRandomSituations(5));
    setSitInputs({});
    setSitChoice({});
    setSitChecked({});
    setSitHint({});
  };

  const formatCellValue = (val: number) =>
    `${formatNumberFR(val)}${dataset.unit ? ` ${dataset.unit}` : ''}`;

  const checkEx3 = () => {
    setEx3Checked(true);
    const tOldOk = isClose(parseFrenchNumber(totalOldInput), dataset.totalOld, 1);
    const tNewOk = isClose(parseFrenchNumber(totalNewInput), dataset.totalNew, 1);
    const rowsOk = dataset.rows.every((row) => {
      const expected = computeEvolutionRate(row.oldVal, row.newVal) ?? 0;
      return validateRateInput(ex3Inputs[row.id] ?? '', expected, 0.08).ok;
    });
    if (tOldOk && tNewOk && rowsOk && dataset.id === 'pdf-default') {
      onComplete('pdf-ex3');
    }
  };

  const resetEx3 = () => {
    setTotalOldInput('');
    setTotalNewInput('');
    setEx3Inputs({});
    setEx3Checked(false);
    setEx3ShowSolution(false);
  };

  const handleGenerateRandom = () => {
    const currentTemplateKey = dataset.id.replace(/-\d+$/, '');
    setDataset(generateRandomDataset(currentTemplateKey));
    setTotalOldInput('');
    setTotalNewInput('');
    setEx3Inputs({});
    setEx3Checked(false);
    setEx3ShowSolution(false);
    setShowFormulaHelp(false);
  };

  const fillEx3Solution = () => {
    setTotalOldInput(formatNumberFR(dataset.totalOld));
    setTotalNewInput(formatNumberFR(dataset.totalNew));
    const filled: Record<string, string> = {};
    dataset.rows.forEach((row) => {
      const r = computeEvolutionRate(row.oldVal, row.newVal) ?? 0;
      filled[row.id] = formatRateInputValue(r);
    });
    setEx3Inputs(filled);
    setEx3ShowSolution(true);
    setEx3Checked(true);
  };

  const ex3Score = ex3Checked
    ? dataset.rows.filter((row) =>
        validateRateInput(
          ex3Inputs[row.id] ?? '',
          computeEvolutionRate(row.oldVal, row.newVal) ?? 0,
          0.08
        ).ok
      ).length
    : 0;

  const nonTotalStats = dataset.rows
    .filter((r) => !r.isTotal)
    .map((r) => ({
      product: r.product,
      oldVal: r.oldVal,
      delta: r.newVal - r.oldVal,
      rate: round2(computeEvolutionRate(r.oldVal, r.newVal) ?? 0),
    }));
  const maxUp = [...nonTotalStats].sort((a, b) => b.rate - a.rate)[0];
  const maxDown = [...nonTotalStats].sort((a, b) => a.rate - b.rate)[0];
  const naiveSum = round2(nonTotalStats.reduce((sum, r) => sum + r.rate, 0));
  const totalRate = round2(computeEvolutionRate(dataset.totalOld, dataset.totalNew) ?? 0);
  const totalDelta = dataset.totalNew - dataset.totalOld;

  return (
    <div className="space-y-6">
      {/* Two prominent activity buttons */}
      <div
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
        role="tablist"
        aria-label="Types d’activités d’entraînement"
      >
        {[
          {
            id: 'pdf-evo' as SeriesId,
            label: '1. Apprendre à calculer le taux d’évolution',
            subtitle: 'Entraînement chiffré sur tableau de ventes (2018 → 2019) et tableaux aléatoires',
          },
          {
            id: 'situations' as SeriesId,
            label: '2. Calculer le taux d’évolution et analyser la situation',
            subtitle: 'Mises en situation aléatoires avec commentaire commercial',
          },
        ].map((tab) => {
          const active = series === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSeries(tab.id)}
              className={`rounded-xl border px-5 py-4 text-left transition-all cursor-pointer ${
                active
                  ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-900 hover:border-indigo-300 hover:bg-indigo-50/40'
              }`}
            >
              <div className="text-sm sm:text-base font-bold leading-snug">{tab.label}</div>
              <div
                className={`mt-1 text-xs ${
                  active ? 'text-indigo-100' : 'text-slate-500'
                }`}
              >
                {tab.subtitle}
              </div>
            </button>
          );
        })}
      </div>

      {/* SERIES 1: PDF EX 3 (2018 -> 2019) & Random Table Generator */}
      {series === 'pdf-evo' && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                {dataset.eyebrow}
              </p>
              <h2 className="text-xl font-bold text-slate-900">{dataset.title}</h2>
              <ol className="space-y-1 text-sm text-slate-700 list-decimal list-inside">
                <li>
                  <strong className="text-slate-900">Déterminez</strong> les totaux des deux
                  périodes.
                </li>
                <li>
                  <strong className="text-slate-900">Calculez</strong> le taux d’évolution en %
                  pour chaque référence{' '}
                  <span className="italic font-medium text-blue-600">(arrondi à 2 décimales)</span>.
                </li>
                <li className="leading-relaxed">
                  <strong className="text-slate-900">Indiquez</strong> obligatoirement le signe{' '}
                  <span
                    className="inline-block font-sans text-2xl font-extrabold leading-none text-emerald-600 align-[-2px] mx-0.5"
                    aria-label="plus"
                  >
                    +
                  </span>{' '}
                  pour une hausse,{' '}
                  <span
                    className="inline-block font-sans text-2xl font-extrabold leading-none text-rose-600 align-[-2px] mx-0.5"
                    aria-label="moins"
                  >
                    −
                  </span>{' '}
                  pour une baisse, et aucun signe si le résultat est égal à 0.
                </li>
              </ol>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowFormulaHelp((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  showFormulaHelp
                    ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <HelpCircle className="h-4 w-4" />
                {showFormulaHelp ? 'Masquer l’aide' : 'Aide'}
              </button>
              <button
                type="button"
                onClick={handleGenerateRandom}
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors cursor-pointer"
              >
                <Shuffle className="h-4 w-4" />
                Nouveau tableau aléatoire
              </button>
            </div>
          </div>

          {showFormulaHelp && (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1 text-xs sm:text-sm text-slate-700">
                <div className="font-bold text-indigo-900">Rappel de la formule</div>
                <p>
                  Comparez toujours <strong className="text-blue-700">{activeStyle.newLabel}</strong>{' '}
                  à <strong className="text-orange-500">{activeStyle.oldLabel}</strong>, puis
                  divisez par <strong className="text-orange-500">{activeStyle.oldLabel}</strong>.
                  Tolérance d’arrondi : ±0,08 %.
                </p>
              </div>
              <div className="shrink-0 rounded-lg bg-white border border-indigo-200 px-3 py-2">
                <FormulaDisplay formulaId={formulaId} size="sm" />
              </div>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">{dataset.productColHeader}</th>
                  <th className="py-3 px-4 text-right text-orange-500">
                    {dataset.metricLabel} {dataset.oldPeriodLabel} ({activeStyle.oldLabel})
                  </th>
                  <th className="py-3 px-4 text-right text-blue-700">
                    {dataset.metricLabel} {dataset.newPeriodLabel} ({activeStyle.newLabel})
                  </th>
                  <th className="py-3 px-4 text-right w-44">Évolution en %</th>
                  <th className="py-3 px-4 text-left w-52">Correction</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {dataset.rows.map((row) => {
                  const expected = computeEvolutionRate(row.oldVal, row.newVal) ?? 0;
                  const validation = validateRateInput(ex3Inputs[row.id] ?? '', expected, 0.08);
                  const ok = ex3Checked && validation.ok;
                  const tOldOk =
                    ex3Checked && isClose(parseFrenchNumber(totalOldInput), dataset.totalOld, 1);
                  const tNewOk =
                    ex3Checked && isClose(parseFrenchNumber(totalNewInput), dataset.totalNew, 1);

                  return (
                    <tr
                      key={row.id}
                      className={row.isTotal ? 'bg-indigo-50/40 font-semibold' : ''}
                    >
                      <td className="py-3 px-4 text-slate-900">{row.product}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-orange-500">
                        {row.isTotal ? (
                          <div className="flex flex-col items-end gap-1">
                            <input
                              type="text"
                              inputMode="numeric"
                              placeholder={`Total ${dataset.oldPeriodLabel}`}
                              value={totalOldInput}
                              onChange={(e) => setTotalOldInput(e.target.value)}
                              className={`w-32 rounded-md border px-2 py-1.5 text-right font-mono text-sm tabular-nums bg-white ${
                                ex3Checked
                                  ? tOldOk
                                    ? 'border-emerald-500 text-emerald-800'
                                    : 'border-rose-500 text-rose-800'
                                  : 'border-slate-300 text-slate-900'
                              }`}
                            />
                            {ex3Checked && !tOldOk && (
                              <span className="text-[11px] font-mono text-rose-700">
                                Attendu : {formatCellValue(dataset.totalOld)}
                              </span>
                            )}
                          </div>
                        ) : (
                          formatCellValue(row.oldVal)
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-blue-700">
                        {row.isTotal ? (
                          <div className="flex flex-col items-end gap-1">
                            <input
                              type="text"
                              inputMode="numeric"
                              placeholder={`Total ${dataset.newPeriodLabel}`}
                              value={totalNewInput}
                              onChange={(e) => setTotalNewInput(e.target.value)}
                              className={`w-32 rounded-md border px-2 py-1.5 text-right font-mono text-sm tabular-nums bg-white ${
                                ex3Checked
                                  ? tNewOk
                                    ? 'border-emerald-500 text-emerald-800'
                                    : 'border-rose-500 text-rose-800'
                                  : 'border-slate-300 text-slate-900'
                              }`}
                            />
                            {ex3Checked && !tNewOk && (
                              <span className="text-[11px] font-mono text-rose-700">
                                Attendu : {formatCellValue(dataset.totalNew)}
                              </span>
                            )}
                          </div>
                        ) : (
                          formatCellValue(row.newVal)
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <input
                            type="text"
                            inputMode="decimal"
                            placeholder="ex: +12,50"
                            value={ex3Inputs[row.id] ?? ''}
                            onChange={(e) =>
                              setEx3Inputs((prev) => ({...prev, [row.id]: e.target.value}))
                            }
                            className={`w-28 rounded-md border px-2.5 py-1.5 text-right font-mono text-sm tabular-nums bg-white ${
                              ex3Checked
                                ? ok
                                  ? 'border-emerald-500 text-emerald-800'
                                  : 'border-rose-500 text-rose-800'
                                : 'border-slate-300 text-slate-900'
                            }`}
                          />
                          <span className="text-xs font-semibold text-slate-500">%</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs">
                        {ex3Checked && (
                          <div className="flex items-center gap-1.5">
                            {ok ? (
                              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                                <CheckCircle2 className="h-4 w-4 shrink-0" />
                                Exact ({formatPercentFR(expected)})
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 font-semibold text-rose-700">
                                <XCircle className="h-4 w-4 shrink-0" />
                                {ex3ShowSolution
                                  ? formatPercentFR(expected)
                                  : validation.message ?? 'À vérifier'}
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={checkEx3}
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors cursor-pointer"
            >
              Vérifier mes calculs
            </button>
            <button
              type="button"
              onClick={fillEx3Solution}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Eye className="h-4 w-4" />
              Afficher le corrigé
            </button>
            <button
              type="button"
              onClick={resetEx3}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Effacer
            </button>
            {ex3Checked && (
              <span className="ml-auto text-sm font-semibold text-slate-700">
                Résultat :{' '}
                <span className="font-mono tabular-nums text-indigo-700">
                  {ex3Score} / {dataset.rows.length}
                </span>{' '}
                taux justes
              </span>
            )}
          </div>

          {/* Insight after checking */}
          {ex3Checked && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-5 flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs sm:text-sm text-slate-800">
                <div className="font-bold text-slate-900">
                  Ce que révèle l’analyse de ce tableau :
                </div>
                {dataset.id === 'pdf-default' ? (
                  <p>
                    Même si le Produit C bondit de <strong className="font-mono">+75,93 %</strong>{' '}
                    et le Produit D de <strong className="font-mono">+54,23 %</strong>, le{' '}
                    <strong>TOTAL recule de −1,39 %</strong> (−828 unités) ! Pourquoi ? Parce que
                    le Produit E pèse plus de la moitié des ventes (30 987 en 2018) et chute de{' '}
                    <strong className="font-mono">−17,85 %</strong> (−5 531 unités). En additionnant
                    les % par erreur, on aurait trouvé +115,04 % : totalement absurde !
                  </p>
                ) : (
                  <p>
                    La meilleure évolution revient à <strong>{maxUp.product}</strong> (
                    <strong className="font-mono">{formatPercentFR(maxUp.rate)}</strong>) tandis
                    que la plus faible concerne <strong>{maxDown.product}</strong> (
                    <strong className="font-mono">{formatPercentFR(maxDown.rate)}</strong>). Au
                    global, le <strong>TOTAL évolue de {formatPercentFR(totalRate)}</strong> (
                    {totalDelta > 0 ? '+' : totalDelta < 0 ? '−' : ''}
                    {formatNumberFR(Math.abs(totalDelta))}
                    {dataset.unit ? ` ${dataset.unit}` : ' unités'}). En additionnant les % par
                    erreur, on aurait trouvé{' '}
                    <strong className="font-mono">{formatPercentFR(naiveSum)}</strong> : on
                    n’additionne jamais des taux d’évolution !
                  </p>
                )}
              </div>
            </div>
          )}
        </section>
      )}

      {/* SERIES 2: SITUATIONS PROFESSIONNELLES */}
      {series === 'situations' && (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-slate-900">
                5 mises en situation professionnelles aléatoires
              </p>
              <p className="text-xs text-slate-500">
                Secteurs, indicateurs, périodes, valeurs et sens d’évolution (hausse, baisse ou 0)
                sont renouvelés à chaque tirage.
              </p>
            </div>
            <button
              type="button"
              onClick={handleGenerateRandomSituations}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs sm:text-sm font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors cursor-pointer shrink-0"
            >
              <Shuffle className="h-4 w-4" />
              Nouvelles situations aléatoires
            </button>
          </div>

          {situations.map((sit, idx) => {
            const expectedRate = computeEvolutionRate(sit.oldValue, sit.newValue) ?? 0;
            const checked = !!sitChecked[sit.id];
            const calcValidation = validateRateInput(sitInputs[sit.id] ?? '', expectedRate, 0.08);
            const calcOk = checked && calcValidation.ok;
            const selectedId = sitChoice[sit.id];
            const chosenObj = sit.commentChoices.find((c) => c.id === selectedId);
            const commentOk = checked && !!chosenObj?.isCorrect;
            const allOk = calcOk && commentOk;

            return (
              <section
                key={sit.id}
                className="rounded-xl border border-slate-200 bg-white p-6 space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 border-b border-slate-100 pb-4">
                  <div>
                    <div className="text-xs text-slate-500 font-medium">
                      Situation {idx + 1} · {sit.sector} · {sit.period}
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mt-0.5">{sit.title}</h3>
                  </div>
                  {allOk && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 whitespace-nowrap">
                      <CheckCircle2 className="h-4 w-4" />
                      Validée
                    </span>
                  )}
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">{sit.context}</p>

                <ol className="space-y-1 text-sm text-slate-700 list-decimal list-inside rounded-lg bg-slate-50/80 border border-slate-200/80 px-4 py-3">
                  <li>
                    <strong className="text-slate-900">Calculez</strong> le taux d’évolution en %{' '}
                    <span className="italic font-medium text-blue-600">(arrondi à 2 décimales)</span>.
                  </li>
                  <li className="leading-relaxed">
                    <strong className="text-slate-900">Indiquez</strong> obligatoirement le signe{' '}
                    <span
                      className="inline-block font-sans text-2xl font-extrabold leading-none text-emerald-600 align-[-2px] mx-0.5"
                      aria-label="plus"
                    >
                      +
                    </span>{' '}
                    pour une hausse,{' '}
                    <span
                      className="inline-block font-sans text-2xl font-extrabold leading-none text-rose-600 align-[-2px] mx-0.5"
                      aria-label="moins"
                    >
                      −
                    </span>{' '}
                    pour une baisse, et aucun signe si le résultat est égal à 0.
                  </li>
                  <li>
                    <strong className="text-slate-900">Choisissez</strong> le commentaire
                    professionnel adapté au résultat :
                  </li>
                </ol>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                  <div className="rounded-lg bg-orange-50/60 border border-orange-200/80 px-4 py-2.5">
                    <div className="text-[11px] font-semibold text-orange-500">
                      {sit.oldLabel} ({activeStyle.oldLabel})
                    </div>
                    <div className="font-mono font-bold tabular-nums text-slate-900">
                      {formatNumberFR(sit.oldValue, sit.oldValue % 1 !== 0 ? 2 : 0)} {sit.unit}
                    </div>
                  </div>
                  <div className="rounded-lg bg-blue-50/60 border border-blue-200/80 px-4 py-2.5">
                    <div className="text-[11px] font-semibold text-blue-700">
                      {sit.newLabel} ({activeStyle.newLabel})
                    </div>
                    <div className="font-mono font-bold tabular-nums text-slate-900">
                      {formatNumberFR(sit.newValue, sit.newValue % 1 !== 0 ? 2 : 0)} {sit.unit}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 border border-slate-200 px-4 py-2.5 flex flex-col justify-center">
                    <label
                      htmlFor={`sit-input-${sit.id}`}
                      className="text-[11px] font-semibold text-slate-600 mb-1"
                    >
                      Votre taux d’évolution (%)
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        id={`sit-input-${sit.id}`}
                        type="text"
                        inputMode="decimal"
                        placeholder="ex: +12,00"
                        value={sitInputs[sit.id] ?? ''}
                        onChange={(e) =>
                          setSitInputs((prev) => ({...prev, [sit.id]: e.target.value}))
                        }
                        className={`w-full rounded-md border px-2.5 py-1 text-right font-mono text-sm tabular-nums bg-white ${
                          checked
                            ? calcOk
                              ? 'border-emerald-500'
                              : 'border-rose-500'
                            : 'border-slate-300'
                        }`}
                      />
                      <span className="text-xs font-bold text-slate-600">%</span>
                    </div>
                    <span className="text-[11px] text-slate-500 mt-1">
                      Signe + ou − obligatoire (aucun signe pour 0)
                    </span>
                  </div>
                </div>

                {/* Commentary MCQ */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-800">
                    Commentaire professionnel adapté au résultat :
                  </div>
                  <div className="space-y-2">
                    {sit.commentChoices.map((choice) => {
                      const selected = selectedId === choice.id;
                      const showOk = checked && choice.isCorrect;
                      const showErr = checked && selected && !choice.isCorrect;
                      return (
                        <button
                          key={choice.id}
                          type="button"
                          onClick={() =>
                            setSitChoice((prev) => ({...prev, [sit.id]: choice.id}))
                          }
                          className={`w-full text-left rounded-lg border px-4 py-3 text-xs sm:text-sm transition-colors cursor-pointer ${
                            showOk
                              ? 'border-2 border-emerald-500 bg-emerald-50 text-emerald-950 font-medium'
                              : showErr
                                ? 'border-rose-400 bg-rose-50 text-rose-950'
                                : selected
                                  ? 'border-indigo-500 bg-indigo-50/70 text-slate-900'
                                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {choice.text}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSitChecked((prev) => ({...prev, [sit.id]: true}));
                      const cOk = validateRateInput(
                        sitInputs[sit.id] ?? '',
                        expectedRate,
                        0.08
                      ).ok;
                      const chOk = sit.commentChoices.find(
                        (c) => c.id === sitChoice[sit.id]
                      )?.isCorrect;
                      if (cOk && chOk) onComplete(sit.id);
                    }}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                  >
                    Vérifier cette situation
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSitHint((prev) => ({...prev, [sit.id]: !prev[sit.id]}))
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    {sitHint[sit.id] ? 'Masquer l’indice' : 'Afficher un indice'}
                  </button>
                </div>

                {sitHint[sit.id] && (
                  <p className="text-xs text-indigo-800 bg-indigo-50 border border-indigo-200 rounded-lg px-4 py-2.5">
                    Indice : {sit.hint}
                  </p>
                )}

                {checked && (
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs sm:text-sm">
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
                      <span
                        className={`font-semibold inline-flex items-center gap-1 ${
                          calcOk ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {calcOk ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : (
                          <XCircle className="h-4 w-4" />
                        )}
                        {calcOk ? (
                          <>
                            Calcul exact :{' '}
                            <span className="font-mono tabular-nums">
                              {formatPercentFR(expectedRate)}
                            </span>
                          </>
                        ) : (
                          <>
                            {calcValidation.reason === 'missing_plus' ||
                            calcValidation.reason === 'missing_minus' ||
                            calcValidation.reason === 'unexpected_sign_zero'
                              ? calcValidation.message
                              : `Calcul attendu : `}
                            {!(
                              calcValidation.reason === 'missing_plus' ||
                              calcValidation.reason === 'missing_minus' ||
                              calcValidation.reason === 'unexpected_sign_zero'
                            ) && (
                              <span className="font-mono tabular-nums">
                                {formatPercentFR(expectedRate)}
                              </span>
                            )}
                          </>
                        )}
                      </span>
                      <span
                        className={`font-semibold inline-flex items-center gap-1 ${
                          commentOk ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {commentOk ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : (
                          <XCircle className="h-4 w-4" />
                        )}
                        Commentaire : {commentOk ? 'pertinent' : 'à corriger'}
                      </span>
                    </div>
                    {chosenObj && <p className="text-slate-700">{chosenObj.feedback}</p>}
                    <p className="text-slate-600 pt-1 border-t border-slate-200">
                      <strong className="text-slate-900">Action commerciale conseillée :</strong>{' '}
                      {sit.modelAction}
                    </p>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
