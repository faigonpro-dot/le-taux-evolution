import {FORMULA_STYLES} from '../data/curriculum';
import {EvalFormulaDisplay, EvalStage, EvalStageQuestion, FormulaStyleId} from '../types';
import {computeEvolutionRate, formatNumberFR, formatPercentFR, round2} from './math';

const HISTORY_KEY = 'taux_evolution_eval_history_v1';

type HistoryMap = Record<string, string[]>;

function loadHistory(): HistoryMap {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as HistoryMap) : {};
  } catch {
    return {};
  }
}

function saveHistory(map: HistoryMap): void {
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(map));
  } catch {
    // ignore quota / sandbox errors
  }
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randFloat(min: number, max: number, decimals = 1): number {
  const factor = 10 ** decimals;
  return Math.round((min + Math.random() * (max - min)) * factor) / factor;
}

function roundTo(value: number, step: number): number {
  return Math.round(value / step) * step;
}

function pick<T>(items: T[]): T {
  return items[randInt(0, items.length - 1)];
}

/**
 * Picks an item avoiding the most recently used keys for this slot,
 * persisted in localStorage so even across refreshes/reconnects students
 * receive fresh contexts and indicators.
 */
function pickFresh<T>(slotKey: string, items: T[], getKey: (item: T) => string): T {
  const history = loadHistory();
  const recent = Array.isArray(history[slotKey]) ? history[slotKey] : [];
  const maxRecent = Math.max(1, Math.min(items.length - 1, 4));
  const unseen = items.filter((item) => !recent.includes(getKey(item)));
  const pool = unseen.length > 0 ? unseen : items;
  const chosen = pick(pool);
  const chosenKey = getKey(chosen);
  history[slotKey] = [chosenKey, ...recent.filter((k) => k !== chosenKey)].slice(0, maxRecent);
  saveHistory(history);
  return chosen;
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function makeChoices(
  correctLabel: string,
  wrongLabels: string[]
): {choices: {id: string; label: string}[]; correctChoiceId: string} {
  const ids = ['a', 'b', 'c', 'd'];
  const entries = shuffle([
    {label: correctLabel, isCorrect: true},
    ...wrongLabels.map((label) => ({label, isCorrect: false})),
  ]);
  let correctChoiceId = 'a';
  const choices = entries.map((entry, idx) => {
    const id = ids[idx] ?? String(idx + 1);
    if (entry.isCorrect) correctChoiceId = id;
    return {id, label: entry.label};
  });
  return {choices, correctChoiceId};
}

function makeFormulaChoices(
  correct: {label: string; formula?: EvalFormulaDisplay},
  wrongs: {label: string; formula?: EvalFormulaDisplay}[]
): {
  choices: {id: string; label: string; formula?: EvalFormulaDisplay}[];
  correctChoiceId: string;
} {
  const ids = ['a', 'b', 'c', 'd'];
  const entries = shuffle([
    {...correct, isCorrect: true},
    ...wrongs.map((w) => ({...w, isCorrect: false})),
  ]);
  let correctChoiceId = 'a';
  const choices = entries.map((entry, idx) => {
    const id = ids[idx] ?? String(idx + 1);
    if (entry.isCorrect) correctChoiceId = id;
    return {
      id,
      label: entry.label,
      ...(entry.formula ? {formula: entry.formula} : {}),
    };
  });
  return {choices, correctChoiceId};
}

function fmtEuro(value: number, decimals = 0): string {
  return `${formatNumberFR(value, decimals)} €`;
}

function fmtRateSigned(rate: number): string {
  const rounded = round2(rate);
  if (rounded === 0) return '0 %';
  return formatPercentFR(rounded, true, 2);
}

function rateTone(rate: number): 'positive' | 'negative' | 'neutral' {
  const r = round2(rate);
  if (r > 0) return 'positive';
  if (r < 0) return 'negative';
  return 'neutral';
}

const PERIOD_PAIRS_LONG: Array<[string, string]> = [
  ['Janvier', 'Février'],
  ['Mars', 'Avril'],
  ['Mai', 'Juin'],
  ['Septembre', 'Octobre'],
  ['Novembre', 'Décembre'],
  ['S1 2024', 'S1 2025'],
  ['S1 2025', 'S1 2026'],
  ['S2 2024', 'S2 2025'],
  ['T1 2025', 'T1 2026'],
  ['T2 2025', 'T2 2026'],
  ['T3 2025', 'T3 2026'],
  ['2024', '2025'],
  ['2025', '2026'],
  ['N−1', 'N'],
];

const PERIOD_PHRASES_INLINE: Array<[string, string]> = [
  ['en janvier', 'en février'],
  ['en mars', 'en avril'],
  ['en mai', 'en juin'],
  ['en juillet', 'en août'],
  ['en septembre', 'en octobre'],
  ['en novembre', 'en décembre'],
  ['en 2024', 'en 2025'],
  ['en 2025', 'en 2026'],
  ['au T1 2025', 'au T1 2026'],
  ['au S1 2025', 'au S1 2026'],
];

const WEEKLY_PERIOD_PAIRS: Array<[string, string]> = [
  ['Semaine 4', 'Semaine 5'],
  ['Semaine 12', 'Semaine 13'],
  ['Semaine 18', 'Semaine 19'],
  ['Semaine 21', 'Semaine 22'],
  ['Semaine 34', 'Semaine 35'],
  ['Semaine 40', 'Semaine 41'],
  ['Semaine 46', 'Semaine 47'],
];

interface RetailPairDef {
  key: string;
  sector: string;
  smallName: string;
  bigName: string;
}

const RETAIL_PAIR_POOL: RetailPairDef[] = [
  {key: 'pap', sector: 'Boutique de prêt-à-porter', smallName: 'Écharpes & bonnets', bigName: 'Manteaux d’hiver'},
  {key: 'lib', sector: 'Librairie indépendante', smallName: 'Carnets & marque-pages', bigName: 'Romans & essais'},
  {key: 'sport', sector: 'Magasin de sport', smallName: 'Chaussettes techniques', bigName: 'Chaussures running'},
  {key: 'boul', sector: 'Boulangerie-pâtisserie', smallName: 'Confiseries & biscuits', bigName: 'Pains & baguettes'},
  {key: 'deco', sector: 'Boutique de décoration', smallName: 'Bougies parfumées', bigName: 'Luminaires & lampes'},
  {key: 'brico', sector: 'Magasin de bricolage', smallName: 'Visserie & fixations', bigName: 'Outillage électroportatif'},
  {key: 'tech', sector: 'Magasin high-tech', smallName: 'Piles & câbles USB', bigName: 'Téléviseurs LED'},
  {key: 'jardin', sector: 'Jardinerie', smallName: 'Sachets de graines', bigName: 'Tondeuses & taille-haies'},
  {key: 'electro', sector: 'Magasin électroménager', smallName: 'Filtres & capsules café', bigName: 'Machines à café expresso'},
  {key: 'cycles', sector: 'Magasin de cycles', smallName: 'Sonnettes & antivols', bigName: 'Vélos à assistance électrique'},
  {key: 'parfum', sector: 'Parfumerie & beauté', smallName: 'Baumes à lèvres', bigName: 'Eaux de parfum'},
  {key: 'bio', sector: 'Épicerie bio', smallName: 'Épices & aromates', bigName: 'Huiles & conserves bio'},
];

function generateTotalTrapPair(negTotal: boolean) {
  const smallBase = pick([2000, 3000, 4000, 5000, 6000, 8000]);
  const bigBase = smallBase * pick([8, 9, 10]); // small is ~9-11%, big is ~89-91%
  const rSmallPct = negTotal ? pick([50, 60, 70, 80]) : pick([20, 25, 30, 35, 40]);
  const rBigPct = negTotal ? -pick([10, 12, 14, 15]) : -pick([8, 10, 12, 15]);
  const newSmall = Math.round(smallBase * (1 + rSmallPct / 100));
  const newBig = Math.round(bigBase * (1 + rBigPct / 100));
  return {oldSmall: smallBase, newSmall, oldBig: bigBase, newBig};
}

// ==================== STAGE 1: THEORY RULES + RANDOMIZED CALCULATIONS ====================
function buildStage1(formulaId: FormulaStyleId): EvalStage {
  const style = FORMULA_STYLES.find((f) => f.id === formulaId) ?? FORMULA_STYLES[0];
  const newL = style.newLabel;
  const oldL = style.oldLabel;

  // Q1: Course theory (adapts to user's selected notation, shuffled options)
  const q1Prompt =
    formulaId === 'nn1'
      ? 'Quelle est la bonne formule pour calculer un taux d’évolution entre N−1 (valeur ancienne) et N (valeur récente) ?'
      : formulaId === 'avant_apres'
        ? 'Quelle est la bonne formule pour calculer un taux d’évolution entre la valeur Avant (ancienne) et la valeur Après (récente) ?'
        : 'Quelle est la bonne formule pour calculer un taux d’évolution entre la valeur Plus ancien et la valeur Plus récent ?';

  const q1Built = makeFormulaChoices(
    {
      label: `(${newL} − ${oldL}) ÷ ${oldL} × 100`,
      formula: {numerator: `(${newL} − ${oldL})`, denominator: oldL, times100: true},
    },
    [
      {
        label: `(${newL} − ${oldL}) ÷ ${newL} × 100`,
        formula: {numerator: `(${newL} − ${oldL})`, denominator: newL, times100: true},
      },
      {
        label: `(${oldL} − ${newL}) ÷ ${oldL} × 100`,
        formula: {numerator: `(${oldL} − ${newL})`, denominator: oldL, times100: true},
      },
      {
        label: `${newL} ÷ ${oldL} × 100`,
        formula: {numerator: newL, denominator: oldL, times100: true},
      },
    ]
  );

  // Q2: Procedurally randomized values, indicator, and period
  const q2Indicators = [
    {label: 'Le chiffre d’affaires d’un rayon', unit: '€', baseMin: 300, baseMax: 4500, step: 50},
    {label: 'Le chiffre d’affaires mensuel d’une boutique', unit: '€', baseMin: 1200, baseMax: 18000, step: 200},
    {label: 'Le volume de ventes d’un produit', unit: 'unités', baseMin: 120, baseMax: 1500, step: 20},
    {label: 'Le nombre de clients accueillis', unit: 'clients', baseMin: 200, baseMax: 2400, step: 50},
    {label: 'La marge brute d’un rayon', unit: '€', baseMin: 600, baseMax: 9000, step: 100},
  ];
  const q2Ind = pickFresh('s1q2_ind', q2Indicators, (i) => i.label);
  const q2Periods = pickFresh('s1q2_period', PERIOD_PHRASES_INLINE, (p) => p.join('-'));
  const stepsCount = Math.floor((q2Ind.baseMax - q2Ind.baseMin) / q2Ind.step);
  const q2Old = q2Ind.baseMin + randInt(0, stepsCount) * q2Ind.step;
  const q2RateTarget = pick([10, 12, 15, 20, 25, 30, -10, -12, -15, -20, -25]);
  const q2New = Math.max(10, roundTo(q2Old * (1 + q2RateTarget / 100), q2Ind.unit === '€' ? 10 : 5));
  const oldStr = formatNumberFR(q2Old, 0);
  const newStr = formatNumberFR(q2New, 0);
  const cpRate = round2(computeEvolutionRate(q2Old, q2New) ?? 0);

  const q2Built = makeFormulaChoices(
    {
      label: `(${newStr} − ${oldStr}) ÷ ${oldStr} × 100`,
      formula: {numerator: `(${newStr} − ${oldStr})`, denominator: oldStr, times100: true},
    },
    [
      {label: `${newStr} − ${oldStr} ÷ ${oldStr} × 100`},
      {
        label: `(${newStr} − ${oldStr}) ÷ ${newStr} × 100`,
        formula: {numerator: `(${newStr} − ${oldStr})`, denominator: newStr, times100: true},
      },
      {
        label: `(${oldStr} − ${newStr}) ÷ ${oldStr} × 100`,
        formula: {numerator: `(${oldStr} − ${newStr})`, denominator: oldStr, times100: true},
      },
    ]
  );

  // Q3: Course theory sign rule (kept as theory, shuffled options)
  const q3Built = makeChoices(
    'Signe « + » pour une hausse, « − » pour une baisse, aucun signe pour 0.',
    [
      'On ne met jamais de signe devant un pourcentage.',
      'Signe « + » uniquement pour les résultats supérieurs à 10 %.',
      'On met toujours un signe « + » devant 0 %.',
    ]
  );

  // Q4: Procedurally randomized real retail pair for TOTAL line rule
  const trapMeta = pickFresh('s1q4_pair', RETAIL_PAIR_POOL, (p) => p.key);
  const trapNums = generateTotalTrapPair(false);
  const rSmall = round2(computeEvolutionRate(trapNums.oldSmall, trapNums.newSmall) ?? 0);
  const rBig = round2(computeEvolutionRate(trapNums.oldBig, trapNums.newBig) ?? 0);
  const oldTotal = trapNums.oldSmall + trapNums.oldBig;
  const newTotal = trapNums.newSmall + trapNums.newBig;
  const rTotal = round2(computeEvolutionRate(oldTotal, newTotal) ?? 0);
  const wrongSum = round2(rSmall + rBig);
  const wrongAvg = round2((rSmall + rBig) / 2);

  const q4Built = makeFormulaChoices(
    {
      label: `Calculer le taux à partir des montants totaux : (${formatNumberFR(newTotal)} − ${formatNumberFR(oldTotal)}) ÷ ${formatNumberFR(oldTotal)} × 100.`,
      formula: {
        prefix: 'Calculer le taux à partir des montants totaux :',
        numerator: `(${formatNumberFR(newTotal)} − ${formatNumberFR(oldTotal)})`,
        denominator: formatNumberFR(oldTotal),
        times100: true,
      },
    },
    [
      {
        label: `Additionner les deux taux : ${fmtRateSigned(rSmall)} + (${fmtRateSigned(rBig)}) = ${fmtRateSigned(wrongSum)}.`,
      },
      {
        label: `Faire la moyenne simple : (${formatNumberFR(rSmall, 0)} − ${formatNumberFR(Math.abs(rBig), 0)}) ÷ 2 = ${fmtRateSigned(wrongAvg)}.`,
        formula: {
          prefix: 'Faire la moyenne simple :',
          numerator: `(${formatNumberFR(rSmall, 0)} − ${formatNumberFR(Math.abs(rBig), 0)})`,
          denominator: '2',
          times100: false,
          suffix: `= ${fmtRateSigned(wrongAvg)}.`,
        },
      },
      {
        label: `Garder le taux de la famille qui a le plus progressé (${fmtRateSigned(rSmall)}).`,
      },
    ]
  );

  const periods = pickFresh('s1q4_period', PERIOD_PAIRS_LONG, (p) => p.join('-'));

  return {
    id: 'stage-1',
    stageNumber: 1,
    matrixLabel: 'Étape n°1 — Maîtriser la formule et les règles du cours',
    shortTitle: 'Formule et règles du cours',
    description:
      'Questions sur la formule du taux d’évolution, le calcul à appliquer, la règle des signes et le calcul de la ligne TOTAL.',
    questions: [
      {
        id: 's1q1',
        code: 'Q1',
        type: 'mcq',
        formulaFormatLabel: `Format choisi dans le cours : ${style.title} (${style.shortLabel})`,
        prompt: q1Prompt,
        ...q1Built,
        explanation: `On calcule toujours (Valeur récente − Valeur ancienne) ÷ Valeur ancienne × 100, soit avec la notation choisie (${style.shortLabel}) : (${newL} − ${oldL}) ÷ ${oldL} × 100.`,
      },
      {
        id: 's1q2',
        code: 'Q2',
        type: 'mcq',
        prompt: `${q2Ind.label} passe de ${oldStr} ${q2Ind.unit} ${q2Periods[0]} à ${newStr} ${q2Ind.unit} ${q2Periods[1]}. Quel calcul permet de trouver le taux d’évolution ?`,
        ...q2Built,
        explanation: `On soustrait d’abord la valeur ancienne (${oldStr} ${q2Ind.unit}) de la valeur récente (${newStr} ${q2Ind.unit}), puis on divise par la valeur ancienne (${oldStr} ${q2Ind.unit}) et on multiplie par 100, ce qui donne ${fmtRateSigned(cpRate)}. Sans parenthèses ni barre de fraction, la division est prioritaire et fausse le calcul.`,
      },
      {
        id: 's1q3',
        code: 'Q3',
        type: 'mcq',
        prompt:
          'Quelle règle d’écriture des signes faut-il respecter pour présenter un taux d’évolution ?',
        ...q3Built,
        explanation:
          'Un taux d’évolution indique obligatoirement le sens de la variation : « + » en hausse, « − » en baisse, et aucun signe si le résultat est égal à 0.',
      },
      {
        id: 's1q4',
        code: 'Q4',
        type: 'mcq',
        context: `${trapMeta.sector} — Extrait du chiffre d’affaires :`,
        contextTable: {
          headers: [
            {label: 'Famille de produits', align: 'left'},
            {label: `CA ${periods[0]}`, align: 'right'},
            {label: `CA ${periods[1]}`, align: 'right'},
            {label: 'Taux d’évolution', align: 'right'},
          ],
          rows: [
            {
              cells: [
                {text: trapMeta.smallName, align: 'left', bold: true},
                {text: fmtEuro(trapNums.oldSmall), align: 'right'},
                {text: fmtEuro(trapNums.newSmall), align: 'right'},
                {text: fmtRateSigned(rSmall), align: 'right', tone: 'positive', bold: true},
              ],
            },
            {
              cells: [
                {text: trapMeta.bigName, align: 'left', bold: true},
                {text: fmtEuro(trapNums.oldBig), align: 'right'},
                {text: fmtEuro(trapNums.newBig), align: 'right'},
                {text: fmtRateSigned(rBig), align: 'right', tone: 'negative', bold: true},
              ],
            },
            {
              highlight: true,
              cells: [
                {text: 'TOTAL RAYON', align: 'left', bold: true},
                {text: fmtEuro(oldTotal), align: 'right', bold: true},
                {text: fmtEuro(newTotal), align: 'right', bold: true},
                {text: '?', align: 'right', tone: 'neutral', bold: true},
              ],
            },
          ],
        },
        prompt: 'Comment obtenir le taux d’évolution de la ligne TOTAL RAYON ?',
        ...q4Built,
        explanation: `On n’additionne jamais des taux d’évolution : on utilise toujours les montants de la ligne TOTAL, soit (${formatNumberFR(newTotal)} − ${formatNumberFR(oldTotal)}) ÷ ${formatNumberFR(oldTotal)} × 100 = ${fmtRateSigned(rTotal)}.`,
      },
    ],
  };
}

// ==================== STAGE 2: RANDOMIZED SIMPLE CALCULATIONS ====================
interface IndicatorCategoryDef {
  key: string;
  sectors: string[];
  indicatorLabels: string[];
  title: string;
  unitLabel: string;
  isCurrency?: boolean;
  decimals?: number;
  baseRange: [number, number];
  step: number;
  weekly?: boolean;
}

const STAGE2_CATEGORIES: IndicatorCategoryDef[] = [
  {
    key: 'ca',
    sectors: [
      'Librairie',
      'Parfumerie',
      'Épicerie fine',
      'Boutique de sport',
      'Magasin de décoration',
      'Caviste',
      'Chaussures de ville',
      'Optique & lunetterie',
    ],
    indicatorLabels: ['Chiffre d’affaires HT', 'Chiffre d’affaires TTC'],
    title: 'Évolution du chiffre d’affaires',
    unitLabel: '€',
    isCurrency: true,
    baseRange: [8000, 65000],
    step: 500,
  },
  {
    key: 'qty',
    sectors: [
      'Papeterie',
      'Animalerie',
      'Magasin de jouets',
      'Boutique vélo',
      'Prêt-à-porter',
      'Jardinerie',
      'Rayon bricolage',
      'Rayon électronique',
    ],
    indicatorLabels: ['Quantités vendues', 'Articles vendus', 'Unités écoulées'],
    title: 'Évolution des volumes de vente',
    unitLabel: 'unités',
    baseRange: [180, 2400],
    step: 20,
  },
  {
    key: 'panier',
    sectors: [
      'Boutique de fleurs',
      'Magasin bio',
      'Prêt-à-porter urbain',
      'Cosmétiques',
      'Épicerie de quartier',
      'Maroquinerie',
      'Magasin de déco',
    ],
    indicatorLabels: ['Panier moyen'],
    title: 'Évolution du panier moyen',
    unitLabel: '€',
    isCurrency: true,
    decimals: 2,
    baseRange: [18, 95],
    step: 1,
  },
  {
    key: 'freq',
    sectors: [
      'Boulangerie',
      'Pharmacie',
      'Snack & sandwicherie',
      'Café-torréfacteur',
      'Pressing',
      'Salon de coiffure',
      'Superette',
    ],
    indicatorLabels: ['Clients accueillis', 'Tickets de caisse', 'Passages en caisse'],
    title: 'Évolution de la fréquentation',
    unitLabel: 'clients',
    baseRange: [450, 2800],
    step: 50,
    weekly: true,
  },
  {
    key: 'marge',
    sectors: [
      'Magasin de sport',
      'Bijouterie fantaisie',
      'Librairie jeunesse',
      'Boutique high-tech',
      'Prêt-à-porter',
      'Fleuriste',
    ],
    indicatorLabels: ['Marge brute'],
    title: 'Évolution de la marge brute',
    unitLabel: '€',
    isCurrency: true,
    baseRange: [5000, 38000],
    step: 500,
  },
  {
    key: 'online',
    sectors: [
      'Site e-commerce',
      'Drive alimentaire',
      'Boutique Click & Collect',
      'Marketplace mode',
      'Librairie en ligne',
    ],
    indicatorLabels: ['Commandes en ligne', 'Colis expédiés'],
    title: 'Évolution des commandes digitales',
    unitLabel: 'commandes',
    baseRange: [250, 1900],
    step: 25,
  },
];

function instantiateStage2Question(
  cat: IndicatorCategoryDef,
  idx: number,
  forceSign: 'up' | 'down'
): EvalStageQuestion {
  const sector = pickFresh(`s2_sec_${cat.key}`, cat.sectors, (s) => s);
  const indicator = pick(cat.indicatorLabels);
  const [oldPeriod, newPeriod] = cat.weekly
    ? pickFresh(`s2_per_${cat.key}`, WEEKLY_PERIOD_PAIRS, (p) => p.join('-'))
    : pickFresh(`s2_per_${cat.key}`, PERIOD_PAIRS_LONG, (p) => p.join('-'));

  const decimals = cat.decimals ?? 0;
  const stepsCount = Math.floor((cat.baseRange[1] - cat.baseRange[0]) / cat.step);
  const oldVal = cat.baseRange[0] + randInt(0, stepsCount) * cat.step;
  const targetMag = randFloat(3.5, 24.5, 1);
  const targetRate = forceSign === 'up' ? targetMag : -targetMag;
  const rawNew = oldVal * (1 + targetRate / 100);
  const newVal =
    decimals === 2
      ? Math.max(5, Math.round(rawNew * 20) / 20)
      : Math.max(10, Math.round(rawNew));

  // Ensure strictly matches sign requested
  const finalNewVal =
    forceSign === 'up' && newVal <= oldVal
      ? oldVal + (decimals === 2 ? 1.5 : 10)
      : forceSign === 'down' && newVal >= oldVal
        ? Math.max(1, oldVal - (decimals === 2 ? 1.5 : 10))
        : newVal;

  const exactRate = round2(computeEvolutionRate(oldVal, finalNewVal) ?? 0);
  const diff = round2(finalNewVal - oldVal);

  const unitWord =
    indicator === 'Tickets de caisse'
      ? 'tickets'
      : indicator === 'Colis expédiés'
        ? 'colis'
        : indicator === 'Articles vendus'
          ? 'articles'
          : cat.unitLabel;

  const fmtVal = (v: number) =>
    cat.isCurrency ? fmtEuro(v, decimals) : `${formatNumberFR(v, decimals)} ${unitWord}`;
  const fmtPlain = (v: number) => formatNumberFR(v, decimals);

  return {
    id: `s2q${idx + 1}`,
    code: `Q${idx + 1}`,
    type: 'numeric',
    context: `${sector} — ${cat.title} :`,
    contextTable: {
      headers: [
        {label: 'Indicateur', align: 'left'},
        {label: oldPeriod, align: 'right'},
        {label: newPeriod, align: 'right'},
      ],
      rows: [
        {
          cells: [
            {text: indicator, align: 'left', bold: true},
            {text: fmtVal(oldVal), align: 'right'},
            {text: fmtVal(finalNewVal), align: 'right'},
          ],
        },
      ],
    },
    prompt: `Calculez le taux d’évolution de « ${indicator} » entre ${oldPeriod} et ${newPeriod}.`,
    unit: '%',
    expectedValue: exactRate,
    tolerance: 0.08,
    explanation: `(${fmtPlain(finalNewVal)} − ${fmtPlain(oldVal)}) ÷ ${fmtPlain(oldVal)} × 100 = ${
      diff > 0 ? '' : '−'
    }${fmtPlain(Math.abs(diff))} ÷ ${fmtPlain(oldVal)} × 100 = ${fmtRateSigned(exactRate)}.`,
  };
}

function buildStage2(): EvalStage {
  const chosenCategories = shuffle(STAGE2_CATEGORIES).slice(0, 4);
  const signs = shuffle<'up' | 'down'>(['up', 'down', 'up', 'down']);
  const questions = chosenCategories.map((cat, idx) =>
    instantiateStage2Question(cat, idx, signs[idx])
  );

  return {
    id: 'stage-2',
    stageNumber: 2,
    matrixLabel: 'Étape n°2 — Calculer un taux d’évolution simple (hausses et baisses)',
    shortTitle: 'Calculs simples (hausses et baisses)',
    description:
      'Calculez le taux d’évolution en % (arrondi à 2 décimales) pour des indicateurs commerciaux variés sur différentes périodes.',
    questions,
  };
}

// ==================== STAGE 3: SPECIAL CASES & VARIED PERIODS ====================
function buildStage3(): EvalStage {
  // Q1: Reversed chronological order inside the table
  const revPool = [
    {sector: 'Salon de coiffure', indicator: 'Clients accueillis', unit: 'clients', base: [700, 1800], step: 40},
    {sector: 'Pressing & retouches', indicator: 'Commandes traitées', unit: 'commandes', base: [400, 1200], step: 25},
    {sector: 'Atelier réparation cycle', indicator: 'Prestations facturées', unit: 'prestations', base: [300, 950], step: 20},
    {sector: 'Institut de beauté', indicator: 'Rendez-vous réalisés', unit: 'rdv', base: [280, 880], step: 20},
    {sector: 'Centre de contrôle auto', indicator: 'Véhicules contrôlés', unit: 'véhicules', base: [500, 1500], step: 50},
    {sector: 'Restaurant rapide', indicator: 'Couverts servis', unit: 'couverts', base: [1200, 3600], step: 100},
    {sector: 'Boutique téléphonie', indicator: 'Réparations effectuées', unit: 'réparations', base: [180, 620], step: 10},
    {sector: 'Agence de voyages', indicator: 'Dossiers réservés', unit: 'dossiers', base: [120, 480], step: 10},
  ];
  const rev = pickFresh('s3q1_rev', revPool, (r) => r.sector);
  const [revOldP, revNewP] = pickFresh('s3q1_per', PERIOD_PAIRS_LONG, (p) => p.join('-'));
  const revSteps = Math.floor((rev.base[1] - rev.base[0]) / rev.step);
  const revOldVal = rev.base[0] + randInt(0, revSteps) * rev.step;
  const revSign = Math.random() < 0.5 ? 1 : -1;
  const revNewVal = Math.max(20, Math.round(revOldVal * (1 + (revSign * randFloat(5, 22, 1)) / 100)));
  const revRate = round2(computeEvolutionRate(revOldVal, revNewVal) ?? 0);

  // Q2: Financial indicator (Marge brute / Panier moyen / Valeur du stock)
  const finPool = [
    {sector: 'Prêt-à-porter', indicator: 'Marge brute', base: [14000, 42000], step: 1000},
    {sector: 'Chaussures ville', indicator: 'Marge brute', base: [12000, 34000], step: 500},
    {sector: 'Optique & lunetterie', indicator: 'Marge brute', base: [20000, 55000], step: 1000},
    {sector: 'Caviste & épicerie', indicator: 'Valeur du stock', base: [15000, 45000], step: 1000},
    {sector: 'Librairie jeunesse', indicator: 'Marge brute', base: [9000, 28000], step: 500},
    {sector: 'Magasin de sport', indicator: 'Chiffre d’affaires web', base: [18000, 62000], step: 1000},
    {sector: 'Bijouterie', indicator: 'Valeur du stock', base: [25000, 75000], step: 2500},
    {sector: 'Boutique déco', indicator: 'Marge commerciale', base: [11000, 36000], step: 500},
  ];
  const fin = pickFresh('s3q2_fin', finPool, (f) => `${f.sector}-${f.indicator}`);
  const [finOldP, finNewP] = pickFresh('s3q2_per', PERIOD_PAIRS_LONG, (p) => p.join('-'));
  const finSteps = Math.floor((fin.base[1] - fin.base[0]) / fin.step);
  const finOldV = fin.base[0] + randInt(0, finSteps) * fin.step;
  const finSign = Math.random() < 0.5 ? 1 : -1;
  const finNewV = Math.round(finOldV * (1 + (finSign * randFloat(4, 18, 1)) / 100));
  const finRate = round2(computeEvolutionRate(finOldV, finNewV) ?? 0);

  // Q3: Zero evolution (tests no-sign rule)
  const zeroPool = [
    {sector: 'Rayon nutrition', indicator: 'Quantités vendues', unit: 'unités', range: [200, 950]},
    {sector: 'Rayon cafés & thés', indicator: 'Boîtes vendues', unit: 'boîtes', range: [150, 780]},
    {sector: 'Rayon papeterie', indicator: 'Ramettes vendues', unit: 'ramettes', range: [120, 640]},
    {sector: 'Rayon cosmétiques', indicator: 'Flacons vendus', unit: 'flacons', range: [180, 820]},
    {sector: 'Rayon boulangerie', indicator: 'Gâteaux vendus', unit: 'gâteaux', range: [90, 420]},
    {sector: 'Rayon audio', indicator: 'Casques vendus', unit: 'casques', range: [80, 390]},
    {sector: 'Rayon jardinage', indicator: 'Sacs de terreau', unit: 'sacs', range: [210, 900]},
    {sector: 'Rayon librairie', indicator: 'Albums vendus', unit: 'albums', range: [140, 680]},
  ];
  const zp = pickFresh('s3q3_zero', zeroPool, (z) => z.sector);
  const [zpOldP, zpNewP] = pickFresh('s3q3_per', PERIOD_PAIRS_LONG, (p) => p.join('-'));
  const zpVal = roundTo(randInt(zp.range[0], zp.range[1]), 10);

  // Q4: Evolution of a rate (% of a %, NOT points)
  const rrPool = [
    {sector: 'E-commerce', indicator: 'Taux de retours clients', base: [4.0, 9.0]},
    {sector: 'Rayon textile', indicator: 'Taux de retours clients', base: [3.5, 8.0]},
    {sector: 'Drive alimentaire', indicator: 'Taux de rupture en rayon', base: [2.5, 6.5]},
    {sector: 'Magasin de sport', indicator: 'Taux de casse', base: [1.5, 5.0]},
    {sector: 'Boutique en ligne', indicator: 'Taux de réclamations', base: [3.0, 8.5]},
    {sector: 'Prêt-à-porter', indicator: 'Taux d’invendus', base: [6.0, 14.0]},
    {sector: 'Plateforme SAV', indicator: 'Taux de pannes déclarées', base: [2.0, 6.0]},
    {sector: 'Supermarché', indicator: 'Taux de démarque inconnue', base: [1.2, 3.8]},
  ];
  const rr = pickFresh('s3q4_rr', rrPool, (r) => `${r.sector}-${r.indicator}`);
  const [rrOldP, rrNewP] = pickFresh('s3q4_per', PERIOD_PAIRS_LONG, (p) => p.join('-'));
  const rrOldV = Math.round(randFloat(rr.base[0], rr.base[1], 1) * 2) / 2; // clean .0 or .5
  const rrDeltaChoices = [-1.5, -1.0, -0.5, 0.5, 1.0, 1.5, 2.0].filter(
    (d) => rrOldV + d >= 0.5 && rrOldV + d <= 18
  );
  const rrNewV = round2(rrOldV + pick(rrDeltaChoices));
  const rrRate = round2(computeEvolutionRate(rrOldV, rrNewV) ?? 0);

  return {
    id: 'stage-3',
    stageNumber: 3,
    matrixLabel: 'Étape n°3 — Calculer sur des cas particuliers et périodes variées',
    shortTitle: 'Cas particuliers et périodes variées',
    description:
      'Ordre chronologique inversé dans l’énoncé, indicateur financier, résultat inchangé et évolution d’un taux en pourcentage.',
    questions: [
      {
        id: 's3q1',
        code: 'Q1',
        type: 'numeric',
        context: `${rev.sector} — Activité (lisez bien l’ordre des périodes) :`,
        contextTable: {
          headers: [
            {label: 'Indicateur', align: 'left'},
            {label: revNewP, align: 'right'},
            {label: revOldP, align: 'right'},
          ],
          rows: [
            {
              cells: [
                {text: rev.indicator, align: 'left', bold: true},
                {text: `${formatNumberFR(revNewVal)} ${rev.unit}`, align: 'right'},
                {text: `${formatNumberFR(revOldVal)} ${rev.unit}`, align: 'right'},
              ],
            },
          ],
        },
        prompt: `Calculez le taux d’évolution entre ${revOldP} et ${revNewP}.`,
        unit: '%',
        expectedValue: revRate,
        tolerance: 0.08,
        explanation: `Attention à l’ordre des colonnes : ${revOldP} (${formatNumberFR(revOldVal)}) est la valeur ancienne. (${formatNumberFR(revNewVal)} − ${formatNumberFR(revOldVal)}) ÷ ${formatNumberFR(revOldVal)} × 100 = ${fmtRateSigned(revRate)}.`,
      },
      {
        id: 's3q2',
        code: 'Q2',
        type: 'numeric',
        context: `${fin.sector} — Suivi de l’indicateur :`,
        contextTable: {
          headers: [
            {label: 'Indicateur', align: 'left'},
            {label: finOldP, align: 'right'},
            {label: finNewP, align: 'right'},
          ],
          rows: [
            {
              cells: [
                {text: fin.indicator, align: 'left', bold: true},
                {text: fmtEuro(finOldV), align: 'right'},
                {text: fmtEuro(finNewV), align: 'right'},
              ],
            },
          ],
        },
        prompt: `Calculez le taux d’évolution de « ${fin.indicator} » entre ${finOldP} et ${finNewP}.`,
        unit: '%',
        expectedValue: finRate,
        tolerance: 0.08,
        explanation: `(${formatNumberFR(finNewV)} − ${formatNumberFR(finOldV)}) ÷ ${formatNumberFR(finOldV)} × 100 = ${fmtRateSigned(finRate)}.`,
      },
      {
        id: 's3q3',
        code: 'Q3',
        type: 'numeric',
        context: `${zp.sector} — Suivi des ventes :`,
        contextTable: {
          headers: [
            {label: 'Indicateur', align: 'left'},
            {label: zpOldP, align: 'right'},
            {label: zpNewP, align: 'right'},
          ],
          rows: [
            {
              cells: [
                {text: zp.indicator, align: 'left', bold: true},
                {text: `${formatNumberFR(zpVal)} ${zp.unit}`, align: 'right'},
                {text: `${formatNumberFR(zpVal)} ${zp.unit}`, align: 'right'},
              ],
            },
          ],
        },
        prompt: `Calculez le taux d’évolution des ventes entre ${zpOldP} et ${zpNewP}.`,
        unit: '%',
        expectedValue: 0,
        tolerance: 0.05,
        explanation: `(${formatNumberFR(zpVal)} − ${formatNumberFR(zpVal)}) ÷ ${formatNumberFR(zpVal)} × 100 = 0 %. Quand la valeur ne change pas, on écrit 0 (ou 0,00) sans signe + ni −.`,
      },
      {
        id: 's3q4',
        code: 'Q4',
        type: 'numeric',
        context: `${rr.sector} — Évolution d’un indicateur exprimé en % :`,
        contextTable: {
          headers: [
            {label: 'Indicateur', align: 'left'},
            {label: rrOldP, align: 'right'},
            {label: rrNewP, align: 'right'},
          ],
          rows: [
            {
              cells: [
                {text: rr.indicator, align: 'left', bold: true},
                {text: `${formatNumberFR(rrOldV, 1)} %`, align: 'right'},
                {text: `${formatNumberFR(rrNewV, 1)} %`, align: 'right'},
              ],
            },
          ],
        },
        prompt: `Calculez le taux d’évolution (en %) entre ${rrOldP} et ${rrNewP} (attention : pas l’écart en points).`,
        unit: '%',
        expectedValue: rrRate,
        tolerance: 0.08,
        explanation: `(${formatNumberFR(rrNewV, 1)} − ${formatNumberFR(rrOldV, 1)}) ÷ ${formatNumberFR(rrOldV, 1)} × 100 = ${fmtRateSigned(rrRate)}.`,
      },
    ],
  };
}

// ==================== STAGE 4: COMPARE & CHECK CONSISTENCY ====================
function buildStage4(): EvalStage {
  // Q1: Calculate TOTAL evolution rate from 2 real families
  const tcMeta = pickFresh('s4q1_pair', RETAIL_PAIR_POOL, (p) => p.key);
  const [tcOldP, tcNewP] = pickFresh('s4q1_per', PERIOD_PAIRS_LONG, (p) => p.join('-'));
  const o1 = pick([2000, 3500, 4500, 6000, 7500, 9000, 12000]);
  const o2 = pick([8000, 10500, 14000, 16000, 18500, 22000]);
  const n1 = roundTo(o1 * (1 + pick([12, 18, 25, -10, -15]) / 100), 100);
  const n2 = roundTo(o2 * (1 + pick([8, 12, -5, -8, -12]) / 100), 100);
  const tcOldSum = o1 + o2;
  const tcNewSum = n1 + n2;
  const tcRate = round2(computeEvolutionRate(tcOldSum, tcNewSum) ?? 0);

  // Q2: Negative total despite big % increase on small family
  const negCandidates = RETAIL_PAIR_POOL.filter((p) => p.key !== tcMeta.key);
  const negMeta = pickFresh('s4q2_pair', negCandidates, (p) => p.key);
  const negNums = generateTotalTrapPair(true);
  const [negOldP, negNewP] = pickFresh('s4q2_per', PERIOD_PAIRS_LONG, (p) => p.join('-'));
  const rSmall = round2(computeEvolutionRate(negNums.oldSmall, negNums.newSmall) ?? 0);
  const rBig = round2(computeEvolutionRate(negNums.oldBig, negNums.newBig) ?? 0);
  const oldTotal = negNums.oldSmall + negNums.oldBig;
  const newTotal = negNums.newSmall + negNums.newBig;
  const rTotal = round2(computeEvolutionRate(oldTotal, newTotal) ?? 0);
  const smallDiff = negNums.newSmall - negNums.oldSmall;
  const bigDiff = negNums.newBig - negNums.oldBig;
  const bigShare = Math.round((negNums.oldBig / oldTotal) * 100);
  const totalDiff = newTotal - oldTotal;

  const q2Built = makeChoices(
    `${negMeta.bigName} représente ${bigShare} % du chiffre d’affaires (${fmtEuro(negNums.oldBig)} sur ${fmtEuro(oldTotal)}) : sa baisse (−${fmtEuro(Math.abs(bigDiff))}) dépasse largement la hausse de ${negMeta.smallName.toLowerCase()} (+${fmtEuro(smallDiff)}).`,
    [
      'Il y a obligatoirement une erreur de calcul dans le tableau.',
      `Il faut soustraire ${formatNumberFR(Math.abs(rSmall), 0)} % à ${formatNumberFR(Math.abs(rBig), 0)} %.`,
      'Les taux négatifs comptent deux fois plus que les taux positifs.',
    ]
  );

  // Q3: Points vs percentage evolution (both increases and decreases!)
  const pointsPool = [
    {sector: 'Rayon alimentaire', indicator: 'Taux de casse'},
    {sector: 'Boutique de mode', indicator: 'Taux de retours clients'},
    {sector: 'Supermarché', indicator: 'Taux de démarque inconnue'},
    {sector: 'Rayon frais', indicator: 'Taux de pertes produits'},
    {sector: 'E-commerce', indicator: 'Taux de réclamations'},
    {sector: 'Magasin de sport', indicator: 'Taux de SAV'},
    {sector: 'Drive alimentaire', indicator: 'Taux de ruptures'},
    {sector: 'Entrepôt logistique', indicator: 'Taux d’erreurs de colis'},
  ];
  const ptMeta = pickFresh('s4q3_pt', pointsPool, (p) => `${p.sector}-${p.indicator}`);
  const [ptOldP, ptNewP] = pickFresh('s4q3_per', PERIOD_PAIRS_LONG, (p) => p.join('-'));
  const ptOldV = pick([2.0, 2.5, 4.0, 5.0, 6.0, 8.0, 10.0]);
  const ptDelta = pick([-2.0, -1.5, -1.0, -0.5, 0.5, 1.0, 1.5, 2.0].filter((d) => ptOldV + d >= 0.5));
  const ptNewV = round2(ptOldV + ptDelta);
  const ptDiff = round2(ptNewV - ptOldV);
  const ptRate = round2(computeEvolutionRate(ptOldV, ptNewV) ?? 0);
  const ptDiffStr = `${ptDiff > 0 ? '+' : '−'}${formatNumberFR(Math.abs(ptDiff), ptDiff % 1 === 0 ? 0 : 1)} point${Math.abs(ptDiff) > 1 ? 's' : ''}`;
  const ptDir = ptDiff > 0 ? 'augmenté' : 'diminué';

  const q3Built = makeChoices(
    `Le ${ptMeta.indicator.toLowerCase()} a ${ptDir} de ${ptDiffStr}, soit un taux d’évolution de ${fmtRateSigned(ptRate)}.`,
    [
      `Le ${ptMeta.indicator.toLowerCase()} a ${ptDir} de ${ptDiff > 0 ? '+' : '−'}${formatNumberFR(Math.abs(ptDiff), 2)} %.`,
      `Le ${ptMeta.indicator.toLowerCase()} est resté parfaitement stable.`,
      `Le ${ptMeta.indicator.toLowerCase()} a ${ptDir} de ${ptRate > 0 ? '+' : '−'}${formatNumberFR(Math.abs(ptRate), 0)} points.`,
    ]
  );

  // Q4: Qualify amplitude with procedurally generated rate + varied indicator
  const ampBuckets = [
    {
      key: 'strong_down',
      gen: () => -randFloat(16.2, 34.8, 1),
      label: 'Une forte baisse.',
      wrong: ['Un léger recul.', 'Une hausse notable.', 'Une stabilité parfaite (0 %).'],
    },
    {
      key: 'mid_down',
      gen: () => -randFloat(5.8, 13.8, 1),
      label: 'Une baisse sensible.',
      wrong: ['Une forte envolée des ventes.', 'Un léger recul.', 'Une hausse notable.'],
    },
    {
      key: 'small_down',
      gen: () => -randFloat(1.0, 4.2, 1),
      label: 'Un léger recul.',
      wrong: ['Une chute brutale.', 'Une forte progression.', 'Une stabilité parfaite (0 %).'],
    },
    {
      key: 'small_up',
      gen: () => randFloat(1.0, 4.2, 1),
      label: 'Une légère hausse.',
      wrong: ['Une forte envolée des ventes.', 'Un léger recul.', 'Une baisse sensible.'],
    },
    {
      key: 'mid_up',
      gen: () => randFloat(6.0, 13.9, 1),
      label: 'Une hausse notable.',
      wrong: ['Une baisse sensible.', 'Une chute brutale.', 'Une stabilité parfaite (0 %).'],
    },
    {
      key: 'strong_up',
      gen: () => randFloat(16.5, 38.0, 1),
      label: 'Une forte hausse.',
      wrong: ['Un léger recul.', 'Une quasi-stabilité.', 'Une légère hausse.'],
    },
  ];
  const ampBucket = pickFresh('s4q4_amp', ampBuckets, (b) => b.key);
  const ampRate = ampBucket.gen();
  const ampIndicators = [
    'Chiffre d’affaires',
    'Quantités vendues',
    'Panier moyen',
    'Marge brute',
    'Fréquentation clients',
    'Commandes en ligne',
  ];
  const ampIndicator = pickFresh('s4q4_ind', ampIndicators, (i) => i);
  const q4Built = makeChoices(ampBucket.label, ampBucket.wrong);

  return {
    id: 'stage-4',
    stageNumber: 4,
    matrixLabel: 'Étape n°4 — Comparer et vérifier la cohérence des résultats',
    shortTitle: 'Comparer et vérifier la cohérence',
    description:
      'Calculer le taux global d’un TOTAL, comprendre l’effet de poids, distinguer points et pourcentage et qualifier une variation.',
    questions: [
      {
        id: 's4q1',
        code: 'Q1',
        type: 'numeric',
        context: `${tcMeta.sector} — Chiffre d’affaires de deux familles du rayon :`,
        contextTable: {
          headers: [
            {label: 'Famille', align: 'left'},
            {label: tcOldP, align: 'right'},
            {label: tcNewP, align: 'right'},
          ],
          rows: [
            {cells: [{text: tcMeta.smallName, align: 'left'}, {text: fmtEuro(o1), align: 'right'}, {text: fmtEuro(n1), align: 'right'}]},
            {cells: [{text: tcMeta.bigName, align: 'left'}, {text: fmtEuro(o2), align: 'right'}, {text: fmtEuro(n2), align: 'right'}]},
            {
              highlight: true,
              cells: [
                {text: 'TOTAL RAYON', align: 'left', bold: true},
                {text: '?', align: 'right', tone: 'neutral', bold: true},
                {text: '?', align: 'right', tone: 'neutral', bold: true},
              ],
            },
          ],
        },
        prompt: 'Calculez le taux d’évolution global de la ligne TOTAL RAYON.',
        unit: '%',
        expectedValue: tcRate,
        tolerance: 0.08,
        explanation: `Total ${tcOldP} = ${fmtEuro(o1)} + ${fmtEuro(o2)} = ${fmtEuro(tcOldSum)}. Total ${tcNewP} = ${fmtEuro(n1)} + ${fmtEuro(n2)} = ${fmtEuro(tcNewSum)}. (${formatNumberFR(tcNewSum)} − ${formatNumberFR(tcOldSum)}) ÷ ${formatNumberFR(tcOldSum)} × 100 = ${fmtRateSigned(tcRate)}.`,
      },
      {
        id: 's4q2',
        code: 'Q2',
        type: 'mcq',
        context: `${negMeta.sector} — Chiffre d’affaires par famille :`,
        contextTable: {
          headers: [
            {label: 'Famille de produits', align: 'left'},
            {label: `CA ${negOldP}`, align: 'right'},
            {label: `CA ${negNewP}`, align: 'right'},
            {label: 'Taux d’évolution', align: 'right'},
          ],
          rows: [
            {
              cells: [
                {text: negMeta.smallName, align: 'left', bold: true},
                {text: fmtEuro(negNums.oldSmall), align: 'right'},
                {text: fmtEuro(negNums.newSmall), align: 'right'},
                {text: fmtRateSigned(rSmall), align: 'right', tone: 'positive', bold: true},
              ],
            },
            {
              cells: [
                {text: negMeta.bigName, align: 'left', bold: true},
                {text: fmtEuro(negNums.oldBig), align: 'right'},
                {text: fmtEuro(negNums.newBig), align: 'right'},
                {text: fmtRateSigned(rBig), align: 'right', tone: 'negative', bold: true},
              ],
            },
            {
              highlight: true,
              cells: [
                {text: 'TOTAL RAYON', align: 'left', bold: true},
                {text: fmtEuro(oldTotal), align: 'right', bold: true},
                {text: fmtEuro(newTotal), align: 'right', bold: true},
                {text: fmtRateSigned(rTotal), align: 'right', tone: 'negative', bold: true},
              ],
            },
          ],
        },
        prompt: `Pourquoi le TOTAL RAYON est-il négatif (${fmtRateSigned(rTotal)}) alors que ${negMeta.smallName} affiche ${fmtRateSigned(rSmall)} ?`,
        ...q2Built,
        explanation: `${negMeta.smallName} gagne +${fmtEuro(smallDiff)}, tandis que ${negMeta.bigName} perd −${fmtEuro(Math.abs(bigDiff))}. Au total, le rayon évolue de ${totalDiff >= 0 ? '+' : '−'}${fmtEuro(Math.abs(totalDiff))}, soit ${fmtRateSigned(rTotal)}.`,
      },
      {
        id: 's4q3',
        code: 'Q3',
        type: 'mcq',
        context: `${ptMeta.sector} — Suivi de l’indicateur :`,
        contextTable: {
          headers: [
            {label: 'Indicateur', align: 'left'},
            {label: ptOldP, align: 'right'},
            {label: ptNewP, align: 'right'},
          ],
          rows: [
            {
              cells: [
                {text: ptMeta.indicator, align: 'left', bold: true},
                {text: `${formatNumberFR(ptOldV, 1)} %`, align: 'right'},
                {text: `${formatNumberFR(ptNewV, 1)} %`, align: 'right'},
              ],
            },
          ],
        },
        prompt: 'Quelle phrase est mathématiquement exacte ?',
        ...q3Built,
        explanation: `${formatNumberFR(ptNewV, 1)} − ${formatNumberFR(ptOldV, 1)} = ${ptDiffStr} d’écart absolu. En évolution relative : (${formatNumberFR(ptNewV, 1)} − ${formatNumberFR(ptOldV, 1)}) ÷ ${formatNumberFR(ptOldV, 1)} × 100 = ${fmtRateSigned(ptRate)}.`,
      },
      {
        id: 's4q4',
        code: 'Q4',
        type: 'mcq',
        context: 'Résultat commercial du point de vente :',
        contextTable: {
          headers: [
            {label: 'Indicateur', align: 'left'},
            {label: 'Taux d’évolution', align: 'right'},
          ],
          rows: [
            {
              cells: [
                {text: ampIndicator, align: 'left', bold: true},
                {text: fmtRateSigned(ampRate), align: 'right', tone: rateTone(ampRate), bold: true},
              ],
            },
          ],
        },
        prompt: 'Quel qualificatif commercial est le plus adapté ?',
        ...q4Built,
        explanation: `Un taux de ${fmtRateSigned(ampRate)} se qualifie par : « ${ampBucket.label.replace(/\.$/, '')} ».`,
      },
    ],
  };
}

// ==================== STAGE 5: ANALYZE & RECOMMEND ====================
function buildStage5(): EvalStage {
  // Q1: Inverted indicator (8 real indicators, random direction & value)
  const invIndicators = [
    {sector: 'Supermarché', indicator: 'Taux de démarque inconnue (vols et casse)'},
    {sector: 'E-commerce', indicator: 'Taux de retours clients'},
    {sector: 'Rayon fruits & légumes', indicator: 'Taux de casse et pertes'},
    {sector: 'Plateforme logistique', indicator: 'Taux de réclamations clients'},
    {sector: 'Boutique prêt-à-porter', indicator: 'Taux d’invendus en fin de saison'},
    {sector: 'Drive alimentaire', indicator: 'Taux d’erreurs de préparation'},
    {sector: 'Service après-vente', indicator: 'Taux de pannes sous garantie'},
    {sector: 'Entrepôt textile', indicator: 'Taux de ruptures de stock'},
  ];
  const inv = pickFresh('s5q1_inv', invIndicators, (i) => i.indicator);
  const invIsDown = Math.random() < 0.5;
  const invRate = invIsDown ? -randInt(9, 32) : randInt(11, 38);

  const q1Built = invIsDown
    ? makeChoices(
        'C’est une évolution très favorable car ce coût ou cette perte diminue nettement.',
        [
          'C’est une mauvaise nouvelle car le pourcentage est négatif.',
          `Le magasin a perdu ${Math.abs(invRate)} % de son chiffre d’affaires.`,
          'Il faut faire remonter cet indicateur pour revenir à 0 %.',
        ]
      )
    : makeChoices(
        'C’est un signal d’alerte : cet indicateur négatif augmente, il faut agir pour le réduire.',
        [
          'C’est une excellente nouvelle car le taux est positif.',
          'Le chiffre d’affaires du magasin progresse automatiquement du même pourcentage.',
          'Il n’y a rien à faire tant que le taux reste affiché en vert.',
        ]
      );

  // Q2: Contradictory signals CA vs Quantities (8 real sectors, procedural values)
  const cqSectors = [
    'Rayon électroménager',
    'Magasin de téléphonie',
    'Magasin de prêt-à-porter',
    'Parfumerie & beauté',
    'Boutique de sport',
    'Magasin de chaussures',
    'Rayon maroquinerie',
    'Librairie & papeterie',
  ];
  const cqSector = pickFresh('s5q2_sec', cqSectors, (s) => s);
  const [cqOldP, cqNewP] = pickFresh('s5q2_per', PERIOD_PAIRS_LONG, (p) => p.join('-'));
  const cqMode = Math.random() < 0.5 ? 'upCaDownQty' : 'downCaUpQty';
  const cqCaRate =
    cqMode === 'upCaDownQty' ? randFloat(4.2, 11.8, 1) : -randFloat(3.4, 9.6, 1);
  const cqQtyRate =
    cqMode === 'upCaDownQty' ? -randFloat(1.8, 6.5, 1) : randFloat(5.2, 13.5, 1);

  const q2Built =
    cqMode === 'upCaDownQty'
      ? makeChoices(
          'Le prix moyen des articles vendus a augmenté (montée en gamme ou hausse des tarifs).',
          [
            'Le magasin a bradé tous ses produits à −50 %.',
            'Les clients ont acheté deux fois plus d’articles moins chers.',
            'Le chiffre d’affaires baisse toujours quand les quantités baissent.',
          ]
        )
      : makeChoices(
          'Le prix moyen des articles vendus a baissé (promotions importantes ou produits d’entrée de gamme).',
          [
            'Tous les prix du rayon ont doublé.',
            'Il est impossible de vendre plus d’articles avec moins de chiffre d’affaires.',
            'Les clients ont acheté uniquement des articles de luxe.',
          ]
        );

  // Q3: Dashboard of 3 real families (8 departments, procedural rates, shuffled rows)
  const dashboardThemes = [
    {key: 'sport', title: 'Tableau de bord des trois familles du rayon sport :', secCol: 'Évolution Retours', families: ['Chaussures running', 'Textiles techniques', 'Sacs & hydratation']},
    {key: 'maison', title: 'Tableau de bord des trois familles du rayon maison :', secCol: 'Évolution Casse', families: ['Petite déco & bougies', 'Vaisselle fragile', 'Linge de table']},
    {key: 'hightech', title: 'Tableau de bord des trois familles du rayon high-tech :', secCol: 'Évolution SAV', families: ['Écouteurs sans fil', 'Coques & chargeurs', 'Claviers & souris']},
    {key: 'mode', title: 'Tableau de bord des trois familles du rayon mode :', secCol: 'Évolution Retours', families: ['Manteaux & vestes', 'Mailles & pulls', 'Écharpes & gants']},
    {key: 'jardin', title: 'Tableau de bord des trois familles du rayon jardin :', secCol: 'Évolution Pertes', families: ['Outils à main', 'Plantes fleuries', 'Pots & jardinières']},
    {key: 'epicerie', title: 'Tableau de bord des trois familles du rayon épicerie :', secCol: 'Évolution Casse', families: ['Huiles & condiments', 'Confitures en pot', 'Thés & infusions']},
    {key: 'beaute', title: 'Tableau de bord des trois familles du rayon beauté :', secCol: 'Évolution Retours', families: ['Parfums femme', 'Soins visage', 'Brosses & peignes']},
    {key: 'brico', title: 'Tableau de bord des trois familles du rayon bricolage :', secCol: 'Évolution SAV', families: ['Perceuses sans fil', 'Lampes de chantier', 'Visserie & chevilles']},
  ];
  const dbTheme = pickFresh('s5q3_db', dashboardThemes, (d) => d.key);
  const shuffledNames = shuffle(dbTheme.families);
  const goodFam = {name: shuffledNames[0], ca: randFloat(8.5, 19.5, 1), qty: randFloat(6.0, 16.0, 1), sec: -randFloat(5.0, 14.0, 1)};
  const alertFam = {name: shuffledNames[1], ca: -randFloat(7.5, 16.0, 1), qty: -randFloat(9.0, 19.0, 1), sec: randFloat(24.0, 52.0, 1)};
  const stableFam = {name: shuffledNames[2], ca: randFloat(0.8, 3.2, 1), qty: randFloat(0.5, 2.5, 1), sec: 0};
  const shuffledFamilies = shuffle([goodFam, alertFam, stableFam]);
  const secWord = dbTheme.secCol.replace('Évolution ', '').toLowerCase();

  const q3Built = makeChoices(
    `${alertFam.name}, car les ventes reculent et l’indicateur « ${secWord} » augmente fortement.`,
    [
      `${goodFam.name}, car son évolution « ${secWord} » est négative.`,
      `${stableFam.name}, car son indicateur « ${secWord} » n’évolue pas.`,
      'Aucune famille, car les autres rayons compensent.',
    ]
  );

  // Q4: Commercial decision on 2 real aisles (8 retail pairs, procedural rates)
  const decisionThemes = [
    {key: 'bagagerie', title: 'Bilan des deux rayons bagagerie :', star: 'Sacs à dos urbains', weak: 'Valises rigides'},
    {key: 'jardinerie', title: 'Bilan des deux rayons jardinerie :', star: 'Plantes aromatiques', weak: 'Statues décoratives'},
    {key: 'snacking', title: 'Bilan des deux rayons snacking :', star: 'Salades fraîcheur', weak: 'Barres chocolatées'},
    {key: 'sport', title: 'Bilan des deux rayons sport :', star: 'Gourdes isothermes', weak: 'Tapis de sol entrée de gamme'},
    {key: 'deco', title: 'Bilan des deux rayons décoration :', star: 'Luminaires LED', weak: 'Cadres photo en bois'},
    {key: 'tech', title: 'Bilan des deux rayons multimédia :', star: 'Écouteurs sans fil', weak: 'Enceintes filaires'},
    {key: 'boul', title: 'Bilan des deux rayons boulangerie :', star: 'Pains spéciaux aux céréales', weak: 'Brioches industrielles'},
    {key: 'pap', title: 'Bilan des deux rayons prêt-à-porter :', star: 'Vestes imperméables', weak: 'Pulls épais fin de série'},
  ];
  const decTheme = pickFresh('s5q4_dec', decisionThemes, (d) => d.key);
  const starRate = randInt(19, 38);
  const weakRate = -randInt(12, 27);
  const decRows = shuffle([
    {name: decTheme.star, rate: starRate, stock: 'Ruptures régulières', tone: 'positive' as const},
    {name: decTheme.weak, rate: weakRate, stock: 'Stock élevé', tone: 'negative' as const},
  ]);

  const q4Built = makeChoices(
    `Réapprovisionner rapidement « ${decTheme.star} » et lancer une promotion ciblée pour écouler « ${decTheme.weak} ».`,
    [
      `Supprimer « ${decTheme.star} » du rayon pour ne garder que « ${decTheme.weak} ».`,
      'Ne rien changer puisque la somme des deux taux semble positive.',
      `Augmenter fortement le prix de « ${decTheme.weak} ».`,
    ]
  );

  return {
    id: 'stage-5',
    stageNumber: 5,
    matrixLabel: 'Étape n°5 — Analyser les résultats et formuler des préconisations adaptées',
    shortTitle: 'Analyser et formuler des préconisations',
    description:
      'Interpréter un indicateur inversé, expliquer des signaux contradictoires, repérer la priorité et choisir une action commerciale.',
    questions: [
      {
        id: 's5q1',
        code: 'Q1',
        type: 'mcq',
        context: `${inv.sector} — Suivi annuel de l’indicateur :`,
        contextTable: {
          headers: [
            {label: 'Indicateur', align: 'left'},
            {label: 'Taux d’évolution sur 1 an', align: 'right'},
          ],
          rows: [
            {
              cells: [
                {text: inv.indicator, align: 'left', bold: true},
                {text: fmtRateSigned(invRate), align: 'right', tone: rateTone(invRate), bold: true},
              ],
            },
          ],
        },
        prompt: 'Quelle interprétation est correcte ?',
        ...q1Built,
        explanation: invIsDown
          ? `Il s’agit d’un indicateur de perte/coût : une baisse (${fmtRateSigned(invRate)}) est une excellente nouvelle pour le magasin.`
          : `Il s’agit d’un indicateur de perte/coût : une hausse (${fmtRateSigned(invRate)}) est un signal d’alerte qu’il faut corriger rapidement.`,
      },
      {
        id: 's5q2',
        code: 'Q2',
        type: 'mcq',
        context: `${cqSector} — Résultats comparés (${cqOldP} → ${cqNewP}) :`,
        contextTable: {
          headers: [
            {label: 'Indicateur', align: 'left'},
            {label: 'Taux d’évolution', align: 'right'},
          ],
          rows: [
            {
              cells: [
                {text: 'Chiffre d’affaires', align: 'left', bold: true},
                {text: fmtRateSigned(cqCaRate), align: 'right', tone: rateTone(cqCaRate), bold: true},
              ],
            },
            {
              cells: [
                {text: 'Quantités vendues', align: 'left', bold: true},
                {text: fmtRateSigned(cqQtyRate), align: 'right', tone: rateTone(cqQtyRate), bold: true},
              ],
            },
          ],
        },
        prompt: 'Quelle hypothèse explique le mieux cette situation ?',
        ...q2Built,
        explanation:
          cqMode === 'upCaDownQty'
            ? 'Si le magasin vend légèrement moins d’articles mais réalise plus de CA, chaque article vendu rapporte en moyenne plus cher.'
            : 'Si le magasin vend plus d’articles mais réalise moins de CA, chaque article vendu rapporte en moyenne moins cher (promotions, remises ou entrée de gamme).',
      },
      {
        id: 's5q3',
        code: 'Q3',
        type: 'mcq',
        context: dbTheme.title,
        contextTable: {
          headers: [
            {label: 'Famille', align: 'left'},
            {label: 'Évolution CA', align: 'right'},
            {label: 'Évolution Quantités', align: 'right'},
            {label: dbTheme.secCol, align: 'right'},
          ],
          rows: shuffledFamilies.map((fam) => ({
            cells: [
              {text: fam.name, align: 'left' as const, bold: true},
              {text: fmtRateSigned(fam.ca), align: 'right' as const, tone: rateTone(fam.ca), bold: true},
              {text: fmtRateSigned(fam.qty), align: 'right' as const, tone: rateTone(fam.qty), bold: true},
              {text: fmtRateSigned(fam.sec), align: 'right' as const, tone: rateTone(fam.sec), bold: true},
            ],
          })),
        },
        prompt: 'Quelle famille mérite en priorité l’attention du responsable de rayon ?',
        ...q3Built,
        explanation: `La famille « ${alertFam.name} » cumule trois signaux d’alerte : CA en baisse (${fmtRateSigned(alertFam.ca)}), quantités en baisse (${fmtRateSigned(alertFam.qty)}) et « ${secWord} » en forte hausse (${fmtRateSigned(alertFam.sec)}).`,
      },
      {
        id: 's5q4',
        code: 'Q4',
        type: 'mcq',
        context: decTheme.title,
        contextTable: {
          headers: [
            {label: 'Rayon', align: 'left'},
            {label: 'Évolution des ventes', align: 'right'},
            {label: 'Situation du stock', align: 'center'},
          ],
          rows: decRows.map((row) => ({
            cells: [
              {text: row.name, align: 'left' as const, bold: true},
              {text: fmtRateSigned(row.rate), align: 'right' as const, tone: row.tone, bold: true},
              {text: row.stock, align: 'center' as const},
            ],
          })),
        },
        prompt: 'Quelle décision commerciale est la plus pertinente ?',
        ...q4Built,
        explanation: `Une analyse commerciale débouche sur des actions concrètes : sécuriser le stock sur la gamme porteuse (${fmtRateSigned(starRate)}) et relancer/écouler la gamme en recul (${fmtRateSigned(weakRate)}).`,
      },
    ],
  };
}

export function generateRandomEvaluationStages(formulaId: FormulaStyleId = 'nn1'): EvalStage[] {
  return [
    buildStage1(formulaId),
    buildStage2(),
    buildStage3(),
    buildStage4(),
    buildStage5(),
  ];
}
