import {SituationExercise} from '../types';
import {computeEvolutionRate, formatNumberFR, round2} from './math';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(items: T[]): T {
  return items[randInt(0, items.length - 1)];
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface SituationTemplate {
  key: string;
  title: string;
  sector: string;
  indicator: string;
  indicatorPhrase: string; // e.g. "le chiffre d’affaires mensuel"
  unit: string;
  isInverted?: boolean;
  decimals?: number;
  baseRange: [number, number];
  step: number;
  periodPairs: [string, string, string][]; // [oldLabel, newLabel, periodDisplay]
  contextTemplate: (oldLbl: string, newLbl: string, oldFmt: string, newFmt: string) => string;
  hint: string;
  upLabel: string;
  downLabel: string;
  zeroLabel: string;
  upAction: string;
  downAction: string;
  zeroAction: string;
  distractorAbsurd: string;
}

const TEMPLATES: SituationTemplate[] = [
  {
    key: 'boulangerie-ca',
    title: 'La Boulangerie du Marché',
    sector: 'Commerce alimentaire',
    indicator: 'Chiffre d’affaires',
    indicatorPhrase: 'le chiffre d’affaires mensuel',
    unit: '€',
    baseRange: [18000, 34000],
    step: 1000,
    periodPairs: [
      ['Mars', 'Avril', 'Mars → Avril'],
      ['Mai', 'Juin', 'Mai → Juin'],
      ['Septembre', 'Octobre', 'Septembre → Octobre'],
    ],
    contextTemplate: (o, n, ov, nv) =>
      `Après la mise en place d’une vitrine snacking visible dès l’entrée, le chiffre d’affaires mensuel passe de ${ov} en ${o.toLowerCase()} à ${nv} en ${n.toLowerCase()}.`,
    hint: 'Divisez l’écart entre les deux mois par le chiffre d’affaires du premier mois, puis multipliez par 100.',
    upLabel: 'Le chiffre d’affaires enregistre une progression, confirmant l’effet positif de l’offre snacking.',
    downLabel: 'Le chiffre d’affaires recule malgré la nouvelle vitrine : l’offre snacking est à revoir.',
    zeroLabel: 'Le chiffre d’affaires reste strictement identique d’un mois à l’autre : aucun impact mesuré.',
    upAction: 'Maintenir la vitrine snacking en zone chaude et tester des formules midi avec boisson.',
    downAction: 'Revoir l’emplacement de la vitrine, l’assortiment proposé et le niveau de prix des menus.',
    zeroAction: 'Analyser les heures de passage et renforcer la visibilité (ardoise extérieure, offre découverte).',
    distractorAbsurd: 'Ce calcul indique la part de marché de la boulangerie sur l’ensemble de la ville.',
  },
  {
    key: 'velo-qty',
    title: 'Boutique Vélo & Plein Air',
    sector: 'Équipement sportif',
    indicator: 'Quantités vendues',
    indicatorPhrase: 'les ventes de casques',
    unit: 'casques',
    baseRange: [300, 620],
    step: 20,
    periodPairs: [
      ['T1 2025', 'T1 2026', 'T1 2025 → T1 2026'],
      ['T2 2025', 'T2 2026', 'T2 2025 → T2 2026'],
      ['S1 2025', 'S1 2026', 'S1 2025 → S1 2026'],
    ],
    contextTemplate: (o, n, ov, nv) =>
      `Sur la période étudiée, la boutique a vendu ${ov} en ${o} contre ${nv} en ${n}, malgré des ventes de vélos stables.`,
    hint: 'Prenez bien la période la plus ancienne comme valeur de départ au dénominateur.',
    upLabel: 'Les ventes de casques progressent, ce qui montre un bon développement des ventes complémentaires.',
    downLabel: 'Les ventes de casques reculent alors que les ventes de vélos restent stables : il y a un manque en vente additionnelle.',
    zeroLabel: 'Les ventes de casques stagnent exactement au même niveau : le taux d’équipement n’évolue pas.',
    upAction: 'Poursuivre le conseil sécurité systématique lors de chaque vente de vélo et sécuriser le stock.',
    downAction: 'Former l’équipe à la vente complémentaire et rapprocher le présentoir casques des vélos.',
    zeroAction: 'Mettre en place une offre couplée « vélo + casque » pour stimuler les ventes additionnelles.',
    distractorAbsurd: 'Cela signifie que le prix unitaire des vélos a doublé sur la période.',
  },
  {
    key: 'librairie-panier',
    title: 'Librairie Papeterie Central',
    sector: 'Culture & papeterie',
    indicator: 'Panier moyen',
    indicatorPhrase: 'le panier moyen',
    unit: '€',
    decimals: 2,
    baseRange: [22, 46],
    step: 2,
    periodPairs: [
      ['2024', '2025', '2024 → 2025'],
      ['2025', '2026', '2025 → 2026'],
      ['S2 2025', 'S2 2026', 'S2 2025 → S2 2026'],
    ],
    contextTemplate: (o, n, ov, nv) =>
      `Lors de la rentrée scolaire, le panier moyen des clients passe de ${ov} en ${o} à ${nv} en ${n}.`,
    hint: 'La formule s’applique exactement de la même manière sur un panier moyen en euros.',
    upLabel: 'Le panier moyen augmente : chaque client dépense en moyenne davantage à chaque passage en caisse.',
    downLabel: 'Le panier moyen diminue : les clients achètent moins d’articles ou privilégient des gammes moins chères.',
    zeroLabel: 'Le panier moyen est strictement stable entre les deux périodes.',
    upAction: 'Valoriser les achats d’impulsion en caisse et pérenniser la mise en avant des coffrets.',
    downAction: 'Proposer des lots scolaires attractifs et travailler les ventes complémentaires en rayon.',
    zeroAction: 'Tester une animation commerciale ciblée (produits de papeterie fantaisie en tête de gondole).',
    distractorAbsurd: 'Ce taux mesure directement le nombre total de clients accueillis sur l’année.',
  },
  {
    key: 'electro-retours',
    title: 'Magasin Électro-Confort',
    sector: 'Électroménager',
    indicator: 'Taux de retours clients',
    indicatorPhrase: 'le taux de retours clients',
    unit: '%',
    isInverted: true,
    decimals: 2,
    baseRange: [4, 8],
    step: 0.5,
    periodPairs: [
      ['S1 2025', 'S1 2026', 'S1 2025 → S1 2026'],
      ['2025', '2026', '2025 → 2026'],
      ['T1 2025', 'T1 2026', 'T1 2025 → T1 2026'],
    ],
    contextTemplate: (o, n, ov, nv) =>
      `Suite à une amélioration des fiches conseils et de la vérification avant livraison, le taux de retours clients passe de ${ov} en ${o} à ${nv} en ${n}.`,
    hint: 'Attention : un taux de retours est un indicateur inversé ! Une baisse est favorable, une hausse est une alerte.',
    upLabel: 'Situation préoccupante : le taux de retours clients augmente, ce qui pèse sur la satisfaction et les coûts.',
    downLabel: 'Évolution très favorable : le taux de retours clients diminue nettement, signe d’une meilleure qualité de service.',
    zeroLabel: 'Le taux de retours reste identique : aucune amélioration ni dégradation constatée.',
    upAction: 'Auditer les références les plus retournées, renforcer les contrôles avant livraison et le conseil vendeur.',
    downAction: 'Maintenir les fiches conseils en rayon et partager ces bonnes pratiques avec toute l’équipe.',
    zeroAction: 'Analyser les principaux motifs de retour pour lancer une action qualité ciblée.',
    distractorAbsurd: 'Comme un taux de retours doit toujours être le plus élevé possible, il faut encourager les retours.',
  },
  {
    key: 'mode-marge',
    title: 'Boutique Mode & Accessoires',
    sector: 'Prêt-à-porter',
    indicator: 'Marge brute',
    indicatorPhrase: 'la marge brute semestrielle',
    unit: '€',
    baseRange: [16000, 32000],
    step: 1000,
    periodPairs: [
      ['S1 2025', 'S1 2026', 'S1 2025 → S1 2026'],
      ['S2 2025', 'S2 2026', 'S2 2025 → S2 2026'],
    ],
    contextTemplate: (o, n, ov, nv) =>
      `Après la renégociation de certains fournisseurs, la marge brute passe de ${ov} en ${o} à ${nv} en ${n}.`,
    hint: 'Calculez (Marge récente − Marge ancienne) ÷ Marge ancienne × 100 en vérifiant bien le signe.',
    upLabel: 'La marge brute progresse, ce qui renforce directement la rentabilité commerciale de la boutique.',
    downLabel: 'La marge brute recule : la rentabilité de la boutique se dégrade et doit être surveillée.',
    zeroLabel: 'La marge brute reste exactement au même montant sur les deux semestres.',
    upAction: 'Consolider les accords fournisseurs obtenus et limiter les démarques inutiles.',
    downAction: 'Contrôler le niveau des remises accordées et revoir la négociation des prix d’achat.',
    zeroAction: 'Identifier les familles à plus forte marge pour les mettre davantage en avant en magasin.',
    distractorAbsurd: 'La marge brute correspond uniquement au nombre de clients passés en cabine d’essayage.',
  },
  {
    key: 'supermarche-casse',
    title: 'Supermarché Frais & Bio',
    sector: 'Grande distribution',
    indicator: 'Taux de casse',
    indicatorPhrase: 'le taux de casse',
    unit: '%',
    isInverted: true,
    decimals: 2,
    baseRange: [3, 6],
    step: 0.5,
    periodPairs: [
      ['2025', '2026', '2025 → 2026'],
      ['S1 2025', 'S1 2026', 'S1 2025 → S1 2026'],
    ],
    contextTemplate: (o, n, ov, nv) =>
      `Au rayon fruits et légumes, le taux de casse et pertes passe de ${ov} en ${o} à ${nv} en ${n}.`,
    hint: 'Attention : le taux de casse est une perte (indicateur inversé). Calculez le taux d’évolution relatif, pas l’écart en points !',
    upLabel: 'Alerte opérationnelle : le taux de casse augmente, ce qui réduit directement la marge du rayon.',
    downLabel: 'Bonne maîtrise opérationnelle : la casse diminue, ce qui préserve la marge et limite le gaspillage.',
    zeroLabel: 'Le taux de casse reste identique d’une période à l’autre.',
    upAction: 'Optimiser les quantités commandées, contrôler la chaîne du froid et appliquer le FIFO rigoureusement.',
    downAction: 'Poursuivre le suivi quotidien des dates limites et valoriser les lots à écouler rapidement.',
    zeroAction: 'Tester un rayon « anti-gaspi » en fin de journée pour réduire encore les pertes.',
    distractorAbsurd: 'Une hausse du taux de casse signifie que le magasin vend plus de fruits et légumes.',
  },
  {
    key: 'epicerie-freq',
    title: 'Épicerie Fine Terroir',
    sector: 'Commerce alimentaire spécialisé',
    indicator: 'Fréquentation',
    indicatorPhrase: 'la fréquentation hebdomadaire',
    unit: 'clients',
    baseRange: [650, 1400],
    step: 50,
    periodPairs: [
      ['Semaine 14', 'Semaine 15', 'S14 → S15'],
      ['Semaine 22', 'Semaine 23', 'S22 → S23'],
      ['Semaine 44', 'Semaine 45', 'S44 → S45'],
    ],
    contextTemplate: (o, n, ov, nv) =>
      `Suite à une animation dégustation annoncée sur les réseaux sociaux, la fréquentation passe de ${ov} en ${o.toLowerCase()} à ${nv} en ${n.toLowerCase()}.`,
    hint: 'Utilisez le nombre de clients de la première semaine au dénominateur.',
    upLabel: 'La fréquentation augmente : l’animation a attiré davantage de clients en point de vente.',
    downLabel: 'La fréquentation recule malgré l’animation : la communication ou le créneau choisi est à revoir.',
    zeroLabel: 'La fréquentation reste identique : l’animation n’a pas généré de passage supplémentaire.',
    upAction: 'Reproduire ce format d’animation et fidéliser les nouveaux visiteurs avec une offre de bienvenue.',
    downAction: 'Vérifier la portée de la communication locale et tester un autre jour ou horaire.',
    zeroAction: 'Compléter les publications en ligne par de la signalétique vitrine et du flyering de quartier.',
    distractorAbsurd: 'Ce taux indique automatiquement le montant moyen dépensé par chaque client.',
  },
  {
    key: 'jardinerie-qty',
    title: 'Jardinerie Verdure',
    sector: 'Jardin & plein air',
    indicator: 'Quantités vendues',
    indicatorPhrase: 'les ventes de plantes aromatiques',
    unit: 'pots',
    baseRange: [400, 900],
    step: 25,
    periodPairs: [
      ['Avril', 'Mai', 'Avril → Mai'],
      ['Mai', 'Juin', 'Mai → Juin'],
      ['T2 2025', 'T2 2026', 'T2 2025 → T2 2026'],
    ],
    contextTemplate: (o, n, ov, nv) =>
      `Après la réorganisation de l’espace potager, les ventes de plantes aromatiques passent de ${ov} en ${o} à ${nv} en ${n}.`,
    hint: 'Comparez la période la plus récente à la période la plus ancienne puis divisez par la valeur de départ.',
    upLabel: 'Les ventes progressent nettement : la nouvelle implantation favorise l’achat d’impulsion.',
    downLabel: 'Les ventes diminuent : l’emplacement ou la saisonnalité pénalise ce rayon.',
    zeroLabel: 'Les quantités vendues restent parfaitement identiques entre les deux périodes.',
    upAction: 'Sécuriser les approvisionnements en plants frais et associer terreaux et jardinières à proximité.',
    downAction: 'Contrôler la fraîcheur des plants exposés et repositionner la table en allée principale.',
    zeroAction: 'Ajouter des fiches recettes/entretien simples pour déclencher l’achat.',
    distractorAbsurd: 'Ce pourcentage calcule le prix d’achat fournisseur hors taxes des pots.',
  },
  {
    key: 'bricolage-ca',
    title: 'Magasin Bricolage Pro',
    sector: 'Bricolage & habitat',
    indicator: 'Chiffre d’affaires',
    indicatorPhrase: 'le chiffre d’affaires trimestriel',
    unit: '€',
    baseRange: [25000, 56000],
    step: 1000,
    periodPairs: [
      ['T1 2025', 'T1 2026', 'T1 2025 → T1 2026'],
      ['T3 2025', 'T3 2026', 'T3 2025 → T3 2026'],
    ],
    contextTemplate: (o, n, ov, nv) =>
      `Au rayon outillage électroportatif, le chiffre d’affaires trimestriel évolue de ${ov} (${o}) à ${nv} (${n}).`,
    hint: 'Arrondissez le résultat à 2 décimales et indiquez le signe obligatoire (+ ou −, aucun signe pour 0).',
    upLabel: 'Le chiffre d’affaires est en hausse : le rayon outillage joue un rôle moteur pour le magasin.',
    downLabel: 'Le chiffre d’affaires recule : le rayon outillage doit être analysé (prix, concurrence, stock).',
    zeroLabel: 'Le chiffre d’affaires reste rigoureusement stable entre les deux trimestres.',
    upAction: 'Capitaliser sur les références phares et développer la vente d’accessoires (batteries, forets).',
    downAction: 'Comparer les prix face aux concurrents et vérifier la disponibilité des produits d’appel.',
    zeroAction: 'Organiser une démonstration produit le samedi pour relancer la dynamique du rayon.',
    distractorAbsurd: 'Ce calcul sert à mesurer le nombre d’heures travaillées par les vendeurs.',
  },
  {
    key: 'parfumerie-ca',
    title: 'Parfumerie Éclat',
    sector: 'Beauté & cosmétique',
    indicator: 'Chiffre d’affaires',
    indicatorPhrase: 'le chiffre d’affaires des coffrets',
    unit: '€',
    baseRange: [12000, 28000],
    step: 500,
    periodPairs: [
      ['Novembre', 'Décembre', 'Novembre → Décembre'],
      ['Avril', 'Mai', 'Avril → Mai'],
    ],
    contextTemplate: (o, n, ov, nv) =>
      `Après la mise en avant de coffrets cadeaux près des caisses, le chiffre d’affaires passe de ${ov} en ${o.toLowerCase()} à ${nv} en ${n.toLowerCase()}.`,
    hint: 'Calculez la différence entre les deux mois, divisez par le premier mois, puis multipliez par 100.',
    upLabel: 'Le chiffre d’affaires progresse : la mise en avant des coffrets est une réussite commerciale.',
    downLabel: 'Le chiffre d’affaires baisse malgré la mise en avant : l’offre coffrets ne convainc pas suffisamment.',
    zeroLabel: 'Le chiffre d’affaires reste identique d’un mois à l’autre.',
    upAction: 'Maintenir le présentoir en zone chaude et anticiper les commandes avant les pics de ventes.',
    downAction: 'Ajuster la gamme de prix des coffrets et proposer des échantillons testeurs en démonstration.',
    zeroAction: 'Former l’équipe à proposer systématiquement le coffret comme idée cadeau.',
    distractorAbsurd: 'Cela correspond exactement au montant de la TVA reversée par la parfumerie.',
  },
];

function computeRatePair(
  tpl: SituationTemplate,
  targetSign: 'up' | 'down' | 'zero'
): {oldVal: number; newVal: number; exactRate: number} {
  const decimals = tpl.decimals ?? 0;
  const stepsCount = Math.floor((tpl.baseRange[1] - tpl.baseRange[0]) / tpl.step);
  const oldVal = tpl.baseRange[0] + randInt(0, stepsCount) * tpl.step;

  if (targetSign === 'zero') {
    return {oldVal, newVal: oldVal, exactRate: 0};
  }

  const pctChoices = tpl.isInverted
    ? [10, 15, 20, 25, 30, 40]
    : [6, 8, 10, 12, 15, 18, 20, 24];
  const pct = pick(pctChoices) * (targetSign === 'up' ? 1 : -1);
  const rawNew = oldVal * (1 + pct / 100);

  let newVal: number;
  if (tpl.isInverted) {
    newVal = Math.max(0.5, Math.round(rawNew * 10) / 10);
  } else if (decimals === 2) {
    newVal = Math.max(1, Math.round(rawNew * 20) / 20);
  } else {
    newVal = Math.max(tpl.step, Math.round(rawNew / Math.max(1, Math.floor(tpl.step / 10))) * Math.max(1, Math.floor(tpl.step / 10)));
  }

  if (newVal === oldVal) {
    newVal = oldVal + (targetSign === 'up' ? tpl.step : -tpl.step);
  }

  const exactRate = round2(computeEvolutionRate(oldVal, newVal) ?? 0);
  return {oldVal, newVal, exactRate};
}

export function generateRandomSituations(count = 5): SituationExercise[] {
  const invertedPool = shuffle(TEMPLATES.filter((t) => t.isInverted));
  const normalPool = shuffle(TEMPLATES.filter((t) => !t.isInverted));

  // Always include 1 inverted indicator + (count - 1) varied normal situations
  const selectedTemplates = shuffle([
    invertedPool[0],
    ...normalPool.slice(0, Math.max(0, count - 1)),
  ]);

  // Balanced mix: include both rises, drops, and 1 zero evolution to drill the no-sign rule
  const signPlan = shuffle<'up' | 'down' | 'zero'>([
    'up',
    'down',
    'up',
    'down',
    'zero',
  ]).slice(0, selectedTemplates.length);

  return selectedTemplates.map((tpl, idx) => {
    const sign = signPlan[idx] ?? 'up';
    const [oldLabel, newLabel, period] = pick(tpl.periodPairs);
    const {oldVal, newVal, exactRate} = computeRatePair(tpl, sign);
    const decimals = tpl.decimals ?? (oldVal % 1 !== 0 || newVal % 1 !== 0 ? 2 : 0);

    const fmt = (v: number) => `${formatNumberFR(v, decimals)} ${tpl.unit}`;
    const isUp = exactRate > 0;
    const isZero = exactRate === 0;

    const correctText = isZero ? tpl.zeroLabel : isUp ? tpl.upLabel : tpl.downLabel;
    const wrongDirectionText = isZero
      ? tpl.upLabel
      : isUp
        ? tpl.downLabel
        : tpl.upLabel;

    const correctFeedback = isZero
      ? `Exact ! L’évolution est nulle (0 %), sans signe + ni − : ${tpl.zeroLabel.charAt(0).toLowerCase()}${tpl.zeroLabel.slice(1)}`
      : tpl.isInverted
        ? isUp
          ? 'Exact ! Sur un indicateur inversé (perte/retour/casse), une hausse est bien un signal d’alerte.'
          : 'Exact ! Sur un indicateur inversé (perte/retour/casse), une baisse est un très bon résultat.'
        : isUp
          ? 'Exact ! Le taux est positif : l’évolution est favorable.'
          : 'Exact ! Le taux est négatif : il s’agit bien d’un recul à corriger.';

    const wrongDirFeedback = tpl.isInverted
      ? 'Attention : vérifiez à la fois le signe du calcul et le fait que cet indicateur est inversé (baisse = favorable, hausse = alerte).'
      : 'Attention au sens de la variation : vérifiez bien le signe (+ pour une hausse, − pour une baisse, rien pour 0).';

    const choicesRaw = shuffle([
      {
        text: correctText,
        isCorrect: true,
        feedback: correctFeedback,
      },
      {
        text: wrongDirectionText,
        isCorrect: false,
        feedback: wrongDirFeedback,
      },
      {
        text: tpl.distractorAbsurd,
        isCorrect: false,
        feedback: 'Non : un taux d’évolution mesure uniquement la variation relative entre deux périodes pour un même indicateur.',
      },
    ]);

    const ids = ['a', 'b', 'c'];
    const commentChoices = choicesRaw.map((c, cIdx) => ({
      id: ids[cIdx] ?? String(cIdx),
      ...c,
    }));

    return {
      id: `rsit-${tpl.key}-${idx}-${Date.now()}-${randInt(10, 99)}`,
      title: tpl.title,
      sector: tpl.sector,
      period,
      indicator: tpl.indicator,
      unit: tpl.unit,
      isInverted: tpl.isInverted,
      oldLabel,
      newLabel,
      oldValue: oldVal,
      newValue: newVal,
      context: tpl.contextTemplate(oldLabel, newLabel, fmt(oldVal), fmt(newVal)),
      hint: tpl.hint,
      commentChoices,
      modelAction: isZero ? tpl.zeroAction : isUp ? tpl.upAction : tpl.downAction,
    };
  });
}
