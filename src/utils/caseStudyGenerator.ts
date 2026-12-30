import {CaseFamilyRow} from '../types';
import {
  computeEvolutionRate,
  formatCurrencyFR,
  formatNumberFR,
  formatPercentFR,
  round2,
} from './math';

export interface CaseDiagOption {
  id: string;
  text: string;
}

export interface CaseDiagQuestion {
  id: 'q1' | 'q2' | 'q3' | 'q4';
  stepNum: number;
  verb: string;
  title: string;
  objective: string;
  prompt: string;
  options: CaseDiagOption[];
  correctId: string;
  successTitle: string;
  explanation: string;
  extraNote?: string;
}

export interface CaseStudyScenario {
  id: string;
  companyName: string;
  departmentName: string;
  roleTitle: string;
  oldPeriodFull: string;
  newPeriodFull: string;
  oldPeriodShort: string;
  newPeriodShort: string;
  oldYearShort: string;
  newYearShort: string;
  contextEnd: string;
  secondaryHeader: string;
  secondaryShortLabel: string;
  secondaryVerbUp: string; // e.g. "retournent une plus grande proportion des ..."
  secondaryVerbDown: string;
  secondaryUnitNote: string;
  leaderFamily: string;
  alertFamily: string;
  starFamily: string;
  rows: CaseFamilyRow[];
  totalCaOld: number;
  totalCaNew: number;
  totalQtyOld: number;
  totalQtyNew: number;
  totalCaRate: number;
  totalQtyRate: number;
  alertCaRate: number;
  alertQtyRate: number;
  alertSecOld: number;
  alertSecNew: number;
  alertSecEvoRate: number;
  diagQuestions: CaseDiagQuestion[];
  checklistItems: {id: string; label: string}[];
  modelMemo: {
    constat: string;
    pointsForts: string;
    vigilance: string;
    planAction: string;
  };
  pdfFileName: string;
}

interface CompanyBlueprint {
  key: string;
  companyName: string;
  departmentName: string;
  roleTitle: string;
  contextEnd: string;
  secondaryHeader: string;
  secondaryShortLabel: string;
  secondaryVerbUp: (family: string) => string;
  secondaryVerbDown: (family: string) => string;
  secondaryBuyMore: (family: string) => string;
  actionTips: [string, string, string];
  families: {
    leader: {name: string; caBase: number; qtyBase: number; secOld: number};
    alert: {name: string; caBase: number; qtyBase: number; secOld: number};
    star: {name: string; caBase: number; qtyBase: number; secOld: number};
    stable: {name: string; caBase: number; qtyBase: number; secOld: number};
  };
}

const BLUEPRINTS: CompanyBlueprint[] = [
  {
    key: 'sport-ville',
    companyName: 'Sport & Ville',
    departmentName: 'Running & Loisirs',
    roleTitle: 'conseiller de vente en alternance',
    contextEnd: 'afin de préparer le plan d’action de la rentrée.',
    secondaryHeader: 'Évolution taux de retours client',
    secondaryShortLabel: 'Retours clients',
    secondaryVerbUp: (f) => `Les clients retournent une plus grande proportion des ${f.toLowerCase()} achetés.`,
    secondaryVerbDown: (f) => `Les clients retournent moins de ${f.toLowerCase()} qu’avant.`,
    secondaryBuyMore: (f) => `Les clients achètent davantage de ${f.toLowerCase()}.`,
    actionTips: [
      'Sécuriser le stock et agrandir la mise en avant des familles porteuses',
      'Corriger l’étiquetage des tailles sur la famille en difficulté et installer un guide clair en cabine',
      'Former l’équipe à proposer des ventes additionnelles complémentaires',
    ],
    families: {
      leader: {name: 'Chaussures running', caBase: 64000, qtyBase: 640, secOld: 4.5},
      alert: {name: 'Textiles techniques', caBase: 28500, qtyBase: 950, secOld: 5.0},
      star: {name: 'Accessoires connectés', caBase: 12000, qtyBase: 150, secOld: 2.0},
      stable: {name: 'Sacs & hydratation', caBase: 15500, qtyBase: 310, secOld: 3.0},
    },
  },
  {
    key: 'maison-deco',
    companyName: 'Atelier Maison & Déco',
    departmentName: 'Séjour & Éclairage',
    roleTitle: 'employé commercial en alternance',
    contextEnd: 'pour préparer la réunion commerciale trimestrielle.',
    secondaryHeader: 'Évolution taux de casse',
    secondaryShortLabel: 'Taux de casse',
    secondaryVerbUp: (f) => `Une plus grande part de ${f.toLowerCase()} est cassée en rayon ou lors de la manutention.`,
    secondaryVerbDown: (f) => `La casse diminue fortement sur la famille ${f.toLowerCase()}.`,
    secondaryBuyMore: (f) => `Les clients achètent deux fois plus de ${f.toLowerCase()}.`,
    actionTips: [
      'Renforcer la théâtralisation des familles motrices en entrée de rayon',
      'Améliorer la protection et l’emballage en rayon sur la famille fragile pour réduire la casse',
      'Créer des mises en ambiance associant plusieurs articles complémentaires',
    ],
    families: {
      leader: {name: 'Luminaires design', caBase: 54000, qtyBase: 450, secOld: 3.2},
      alert: {name: 'Vaisselle & verrerie', caBase: 24000, qtyBase: 960, secOld: 4.5},
      star: {name: 'Coussins & plaids', caBase: 14000, qtyBase: 280, secOld: 1.5},
      stable: {name: 'Bougies & senteurs', caBase: 18000, qtyBase: 600, secOld: 2.5},
    },
  },
  {
    key: 'mode-horizon',
    companyName: 'Mode Horizon',
    departmentName: 'Prêt-à-porter urbain',
    roleTitle: 'conseiller de vente',
    contextEnd: 'afin d’ajuster les commandes de la prochaine collection.',
    secondaryHeader: 'Évolution taux de retours client',
    secondaryShortLabel: 'Retours clients',
    secondaryVerbUp: (f) => `Une plus grande proportion des ${f.toLowerCase()} vendus est rapportée par les clients.`,
    secondaryVerbDown: (f) => `Les retours diminuent nettement sur les ${f.toLowerCase()}.`,
    secondaryBuyMore: (f) => `Les clients achètent davantage de ${f.toLowerCase()} en cabine.`,
    actionTips: [
      'Mettre les familles en forte hausse en vitrine principale et sécuriser les réassorts',
      'Vérifier la coupe, les tailles et la qualité des lots sur la famille qui génère des retours',
      'Développer des silhouettes complètes en magasin pour stimuler le panier moyen',
    ],
    families: {
      leader: {name: 'Manteaux & vestes', caBase: 70000, qtyBase: 700, secOld: 4.0},
      alert: {name: 'Mailles & pulls', caBase: 26000, qtyBase: 880, secOld: 5.5},
      star: {name: 'Pantalons & jeans', caBase: 16000, qtyBase: 260, secOld: 2.5},
      stable: {name: 'Écharpes & bonnets', caBase: 12000, qtyBase: 400, secOld: 2.0},
    },
  },
  {
    key: 'technoplus',
    companyName: 'TechnoPlus',
    departmentName: 'Multimédia & Audio',
    roleTitle: 'vendeur conseil multimédia',
    contextEnd: 'en vue du point de gestion avec la direction du magasin.',
    secondaryHeader: 'Évolution taux de SAV / retours',
    secondaryShortLabel: 'SAV / retours',
    secondaryVerbUp: (f) => `Davantage de ${f.toLowerCase()} reviennent au SAV ou en retour client.`,
    secondaryVerbDown: (f) => `Le taux de retour SAV baisse sur la famille ${f.toLowerCase()}.`,
    secondaryBuyMore: (f) => `Les ventes de ${f.toLowerCase()} progressent fortement.`,
    actionTips: [
      'Valoriser les produits vedettes en zone de test client avec fiche comparative claire',
      'Contrôler les lots fournisseurs et renforcer le conseil de compatibilité sur la famille en alerte',
      'Proposer systématiquement les extensions de garantie et accessoires adaptés',
    ],
    families: {
      leader: {name: 'Écouteurs sans fil', caBase: 60000, qtyBase: 600, secOld: 3.5},
      alert: {name: 'Chargeurs & câbles', caBase: 22000, qtyBase: 1100, secOld: 4.0},
      star: {name: 'Enceintes nomades', caBase: 18000, qtyBase: 225, secOld: 2.0},
      stable: {name: 'Claviers & souris', caBase: 15000, qtyBase: 300, secOld: 3.0},
    },
  },
  {
    key: 'marche-vert',
    companyName: 'Marché Vert & Bio',
    departmentName: 'Épicerie & Frais',
    roleTitle: 'employé libre-service en formation',
    contextEnd: 'afin de préparer le plan de réduction des pertes.',
    secondaryHeader: 'Évolution taux de casse & pertes',
    secondaryShortLabel: 'Casse & pertes',
    secondaryVerbUp: (f) => `Une plus grande part des ${f.toLowerCase()} est perdue ou invendue avant la date limite.`,
    secondaryVerbDown: (f) => `Les pertes diminuent nettement sur la famille ${f.toLowerCase()}.`,
    secondaryBuyMore: (f) => `Les clients achètent davantage de ${f.toLowerCase()} chaque semaine.`,
    actionTips: [
      'Maintenir la visibilité des gammes porteuses en allée centrale',
      'Réajuster les quantités commandées et appliquer rigoureusement le FIFO sur la famille en alerte',
      'Développer une zone « anti-gaspi » signalée clairement en fin de journée',
    ],
    families: {
      leader: {name: 'Huiles & épicerie salée', caBase: 48000, qtyBase: 800, secOld: 2.5},
      alert: {name: 'Fruits & légumes bio', caBase: 27000, qtyBase: 1350, secOld: 5.0},
      star: {name: 'Thés & infusions', caBase: 13500, qtyBase: 270, secOld: 1.5},
      stable: {name: 'Miels & confitures', caBase: 14500, qtyBase: 290, secOld: 2.0},
    },
  },
];

const PERIOD_PAIRS = [
  {
    oldFull: '1er semestre 2025',
    newFull: '1er semestre 2026',
    oldShort: 'S1 2025',
    newShort: 'S1 2026',
    oldYear: '2025',
    newYear: '2026',
  },
  {
    oldFull: '2nd semestre 2024',
    newFull: '2nd semestre 2025',
    oldShort: 'S2 2024',
    newShort: 'S2 2025',
    oldYear: '2024',
    newYear: '2025',
  },
  {
    oldFull: '1er trimestre 2025',
    newFull: '1er trimestre 2026',
    oldShort: 'T1 2025',
    newShort: 'T1 2026',
    oldYear: '2025',
    newYear: '2026',
  },
];

function randRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function roundTo(value: number, step: number): number {
  return Math.round(value / step) * step;
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildOptions(correctText: string, wrongTexts: [string, string]): {
  options: CaseDiagOption[];
  correctId: string;
} {
  const entries = shuffle([
    {text: correctText, isCorrect: true},
    {text: wrongTexts[0], isCorrect: false},
    {text: wrongTexts[1], isCorrect: false},
  ]);
  const ids = ['a', 'b', 'c'];
  let correctId = 'a';
  const options = entries.map((e, i) => {
    if (e.isCorrect) correctId = ids[i];
    return {id: ids[i], text: e.text};
  });
  return {options, correctId};
}

function createScenarioFromBlueprint(
  bp: CompanyBlueprint,
  useDefaultSportNumbers = false
): CaseStudyScenario {
  const period = useDefaultSportNumbers
    ? PERIOD_PAIRS[0]
    : PERIOD_PAIRS[Math.floor(Math.random() * PERIOD_PAIRS.length)];

  let leader: CaseFamilyRow;
  let alert: CaseFamilyRow;
  let star: CaseFamilyRow;
  let stable: CaseFamilyRow;

  if (useDefaultSportNumbers && bp.key === 'sport-ville') {
    leader = {
      id: 'leader',
      family: bp.families.leader.name,
      ca2025: 64000,
      ca2026: 72960,
      qty2025: 640,
      qty2026: 720,
      returnRate2025: 4.5,
      returnRate2026: 4.0,
      note: 'Famille leader portant la croissance du rayon.',
    };
    alert = {
      id: 'alert',
      family: bp.families.alert.name,
      ca2025: 28500,
      ca2026: 24225,
      qty2025: 950,
      qty2026: 760,
      returnRate2025: 5.0,
      returnRate2026: 7.5,
      note: 'Famille en difficulté nécessitant une action prioritaire.',
    };
    star = {
      id: 'star',
      family: bp.families.star.name,
      ca2025: 12000,
      ca2026: 16800,
      qty2025: 150,
      qty2026: 210,
      returnRate2025: 2.0,
      returnRate2026: 2.0,
      note: 'Famille émergente en très forte progression.',
    };
    stable = {
      id: 'stable',
      family: bp.families.stable.name,
      ca2025: 15500,
      ca2026: 15015,
      qty2025: 310,
      qty2026: 300,
      returnRate2025: 3.0,
      returnRate2026: 2.5,
      note: 'Activité relativement stable entre les deux périodes.',
    };
  } else {
    // Randomized realistic values ensuring CA TOTAL rises while Qty TOTAL drops
    const lCaOld = roundTo(bp.families.leader.caBase * randRange(0.92, 1.12), 500);
    const lCaNew = roundTo(lCaOld * randRange(1.12, 1.22), 100);
    const lQtyOld = roundTo(bp.families.leader.qtyBase * randRange(0.92, 1.1), 10);
    const lQtyNew = roundTo(lQtyOld * randRange(1.06, 1.14), 10);
    const lSecOld = bp.families.leader.secOld;
    const lSecNew = roundTo(Math.max(1.0, lSecOld - 0.5), 0.5);

    const aCaOld = roundTo(bp.families.alert.caBase * randRange(0.92, 1.12), 500);
    const aCaNew = roundTo(aCaOld * randRange(0.82, 0.9), 100);
    const aQtyOld = roundTo(bp.families.alert.qtyBase * randRange(0.95, 1.12), 10);
    const aQtyNew = roundTo(aQtyOld * randRange(0.75, 0.84), 10);
    const aSecOld = bp.families.alert.secOld;
    const aSecNew = roundTo(aSecOld + (Math.random() < 0.5 ? 2.0 : 2.5), 0.5);

    const stCaOld = roundTo(bp.families.star.caBase * randRange(0.92, 1.12), 500);
    const stCaNew = roundTo(stCaOld * randRange(1.25, 1.42), 100);
    const stQtyOld = roundTo(bp.families.star.qtyBase * randRange(0.9, 1.1), 10);
    const stQtyNew = roundTo(stQtyOld * randRange(1.22, 1.38), 10);
    const stSecOld = bp.families.star.secOld;
    const stSecNew = stSecOld;

    const sbCaOld = roundTo(bp.families.stable.caBase * randRange(0.92, 1.12), 500);
    const sbCaNew = roundTo(sbCaOld * randRange(0.95, 1.03), 100);
    const sbQtyOld = roundTo(bp.families.stable.qtyBase * randRange(0.92, 1.1), 10);
    const sbQtyNew = roundTo(sbQtyOld * randRange(0.94, 0.99), 10);
    const sbSecOld = bp.families.stable.secOld;
    const sbSecNew = roundTo(Math.max(1.0, sbSecOld - 0.5), 0.5);

    // Guarantee totalQtyNew < totalQtyOld so Q1/Q2 logic ("CA up, Qty down") always holds strictly
    let finalAlertQtyNew = aQtyNew;
    const sumQtyOldCheck = lQtyOld + aQtyOld + stQtyOld + sbQtyOld;
    let sumQtyNewCheck = lQtyNew + finalAlertQtyNew + stQtyNew + sbQtyNew;
    if (sumQtyNewCheck >= sumQtyOldCheck) {
      const neededDrop = sumQtyNewCheck - sumQtyOldCheck + 40;
      finalAlertQtyNew = Math.max(100, finalAlertQtyNew - roundTo(neededDrop, 10));
      sumQtyNewCheck = lQtyNew + finalAlertQtyNew + stQtyNew + sbQtyNew;
    }

    leader = {
      id: 'leader',
      family: bp.families.leader.name,
      ca2025: lCaOld,
      ca2026: lCaNew,
      qty2025: lQtyOld,
      qty2026: lQtyNew,
      returnRate2025: lSecOld,
      returnRate2026: lSecNew,
      note: 'Famille leader portant la croissance du rayon.',
    };
    alert = {
      id: 'alert',
      family: bp.families.alert.name,
      ca2025: aCaOld,
      ca2026: aCaNew,
      qty2025: aQtyOld,
      qty2026: finalAlertQtyNew,
      returnRate2025: aSecOld,
      returnRate2026: aSecNew,
      note: 'Famille en difficulté nécessitant une action prioritaire.',
    };
    star = {
      id: 'star',
      family: bp.families.star.name,
      ca2025: stCaOld,
      ca2026: stCaNew,
      qty2025: stQtyOld,
      qty2026: stQtyNew,
      returnRate2025: stSecOld,
      returnRate2026: stSecNew,
      note: 'Famille émergente en très forte progression.',
    };
    stable = {
      id: 'stable',
      family: bp.families.stable.name,
      ca2025: sbCaOld,
      ca2026: sbCaNew,
      qty2025: sbQtyOld,
      qty2026: sbQtyNew,
      returnRate2025: sbSecOld,
      returnRate2026: sbSecNew,
      note: 'Activité relativement stable entre les deux périodes.',
    };
  }

  const totalCaOld = leader.ca2025 + alert.ca2025 + star.ca2025 + stable.ca2025;
  const totalCaNew = leader.ca2026 + alert.ca2026 + star.ca2026 + stable.ca2026;
  const totalQtyOld = leader.qty2025 + alert.qty2025 + star.qty2025 + stable.qty2025;
  const totalQtyNew = leader.qty2026 + alert.qty2026 + star.qty2026 + stable.qty2026;

  // Weighted secondary rate for TOTAL row
  const totalSecOld = round2(
    (leader.returnRate2025 * leader.qty2025 +
      alert.returnRate2025 * alert.qty2025 +
      star.returnRate2025 * star.qty2025 +
      stable.returnRate2025 * stable.qty2025) /
      Math.max(1, totalQtyOld)
  );
  const totalSecNew = round2(
    (leader.returnRate2026 * leader.qty2026 +
      alert.returnRate2026 * alert.qty2026 +
      star.returnRate2026 * star.qty2026 +
      stable.returnRate2026 * stable.qty2026) /
      Math.max(1, totalQtyNew)
  );

  const totalRow: CaseFamilyRow = {
    id: 'total',
    family: 'TOTAL RAYON',
    ca2025: totalCaOld,
    ca2026: totalCaNew,
    qty2025: totalQtyOld,
    qty2026: totalQtyNew,
    returnRate2025: Math.round(totalSecOld * 10) / 10,
    returnRate2026: Math.round(totalSecNew * 10) / 10,
    isTotal: true,
    note: 'Calculé uniquement à partir des totaux de chiffre d’affaires et de quantités.',
  };

  const rows: CaseFamilyRow[] = [leader, alert, star, stable, totalRow];

  const totalCaRate = round2(computeEvolutionRate(totalCaOld, totalCaNew) ?? 0);
  const totalQtyRate = round2(computeEvolutionRate(totalQtyOld, totalQtyNew) ?? 0);
  const leaderCaRate = round2(computeEvolutionRate(leader.ca2025, leader.ca2026) ?? 0);
  const leaderQtyRate = round2(computeEvolutionRate(leader.qty2025, leader.qty2026) ?? 0);
  const alertCaRate = round2(computeEvolutionRate(alert.ca2025, alert.ca2026) ?? 0);
  const alertQtyRate = round2(computeEvolutionRate(alert.qty2025, alert.qty2026) ?? 0);
  const starCaRate = round2(computeEvolutionRate(star.ca2025, star.ca2026) ?? 0);
  const starQtyRate = round2(computeEvolutionRate(star.qty2025, star.qty2026) ?? 0);
  const alertSecEvoRate = round2(computeEvolutionRate(alert.returnRate2025, alert.returnRate2026) ?? 0);
  const secPointDiff = round2(alert.returnRate2026 - alert.returnRate2025);

  const avgOld = totalCaOld / Math.max(1, totalQtyOld);
  const avgNew = totalCaNew / Math.max(1, totalQtyNew);
  const avgEvo = round2(computeEvolutionRate(avgOld, avgNew) ?? 0);

  const q1Opts = buildOptions(
    'Le magasin a vendu moins d’articles, mais a réalisé plus de chiffre d’affaires.',
    [
      'Le magasin a vendu plus d’articles et réalisé plus de chiffre d’affaires.',
      'Le magasin a vendu moins d’articles et réalisé moins de chiffre d’affaires.',
    ]
  );

  const q2Opts = buildOptions(
    'Parce que le montant moyen obtenu pour chaque article vendu a augmenté.',
    [
      'Parce que tous les produits ont été vendus moins cher.',
      'Parce que le nombre d’articles vendus a augmenté.',
    ]
  );

  const q3Opts = buildOptions(bp.secondaryVerbUp(alert.family), [
    bp.secondaryBuyMore(alert.family),
    bp.secondaryVerbDown(alert.family),
  ]);

  const q4Opts = buildOptions(
    `${alert.family} : les ventes diminuent et l’indicateur « ${bp.secondaryShortLabel.toLowerCase()} » augmente.`,
    [
      `${leader.family} : les ventes et le chiffre d’affaires progressent.`,
      `${star.family} : les ventes progressent et l’indicateur « ${bp.secondaryShortLabel.toLowerCase()} » reste stable.`,
    ]
  );

  const diagQuestions: CaseDiagQuestion[] = [
    {
      id: 'q1',
      stepNum: 1,
      verb: 'Observer',
      title: 'Question 1 — Comprendre la situation globale du rayon',
      objective: 'Objectif : savoir lire les résultats ensemble',
      prompt: 'Que peut-on dire de la situation du rayon ?',
      ...q1Opts,
      successTitle: 'Bonne réponse !',
      explanation:
        'Le nombre d’articles vendus diminue, mais le chiffre d’affaires augmente. Les deux indicateurs n’évoluent donc pas dans le même sens.',
    },
    {
      id: 'q2',
      stepNum: 2,
      verb: 'Comprendre',
      title: 'Question 2 — Comprendre pourquoi les deux résultats sont différents',
      objective: 'Objectif : comprendre le lien entre quantités, prix et chiffre d’affaires',
      prompt:
        'Comment le magasin peut-il réaliser plus de chiffre d’affaires alors qu’il vend moins d’articles ?',
      ...q2Opts,
      successTitle: 'Exactement !',
      explanation: `Le chiffre d’affaires dépend des quantités vendues et du prix de vente. Ici, malgré une baisse des quantités (${formatPercentFR(totalQtyRate)}), le chiffre d’affaires augmente (${formatPercentFR(totalCaRate)}). Le chiffre d’affaires moyen par article vendu a donc progressé d’environ ${formatPercentFR(avgEvo, true, 1)}.`,
      extraNote:
        'Précision utile : le tableau ne permet pas de savoir si cette évolution vient d’une hausse des prix, d’un changement dans les produits vendus ou des deux.',
    },
    {
      id: 'q3',
      stepNum: 3,
      verb: 'Repérer',
      title: 'Question 3 — Repérer une famille qui présente un problème',
      objective: 'Objectif : apprendre à croiser plusieurs indicateurs',
      prompt: `Quel est le problème supplémentaire que l’on observe sur la famille « ${alert.family} » ?`,
      ...q3Opts,
      successTitle: 'Très bien !',
      explanation: `L’indicateur « ${bp.secondaryShortLabel} » est passé de ${formatNumberFR(alert.returnRate2025, 1)} % à ${formatNumberFR(alert.returnRate2026, 1)} % (+${formatNumberFR(secPointDiff, 1)} point${secPointDiff > 1 ? 's' : ''}, soit ${formatPercentFR(alertSecEvoRate)} d’évolution).`,
    },
    {
      id: 'q4',
      stepNum: 4,
      verb: 'Interpréter',
      title: 'Question 4 — Faire un diagnostic simple',
      objective: 'Objectif : savoir interpréter plusieurs résultats',
      prompt:
        'Avec toutes les informations que tu viens d’observer, quelle famille de produits mérite le plus l’attention du responsable du rayon ?',
      ...q4Opts,
      successTitle: 'Bravo !',
      explanation: `Tu as croisé plusieurs informations sur « ${alert.family} » : le chiffre d’affaires baisse (${formatPercentFR(alertCaRate)}), les quantités vendues baissent (${formatPercentFR(alertQtyRate)}) et l’indicateur « ${bp.secondaryShortLabel.toLowerCase()} » augmente. C’est un ensemble de signaux qui justifie d’agir en priorité.`,
    },
  ];

  const caDiff = totalCaNew - totalCaOld;
  const qtyDiff = totalQtyNew - totalQtyOld;

  const slug = bp.companyName
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_');

  return {
    id: `${bp.key}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    companyName: bp.companyName,
    departmentName: bp.departmentName,
    roleTitle: bp.roleTitle,
    oldPeriodFull: period.oldFull,
    newPeriodFull: period.newFull,
    oldPeriodShort: period.oldShort,
    newPeriodShort: period.newShort,
    oldYearShort: period.oldYear,
    newYearShort: period.newYear,
    contextEnd: bp.contextEnd,
    secondaryHeader: bp.secondaryHeader,
    secondaryShortLabel: bp.secondaryShortLabel,
    secondaryVerbUp: bp.secondaryVerbUp(alert.family),
    secondaryVerbDown: bp.secondaryVerbDown(alert.family),
    secondaryUnitNote: `${bp.secondaryShortLabel} : de ${formatNumberFR(alert.returnRate2025, 1)} % à ${formatNumberFR(alert.returnRate2026, 1)} %`,
    leaderFamily: leader.family,
    alertFamily: alert.family,
    starFamily: star.family,
    rows,
    totalCaOld,
    totalCaNew,
    totalQtyOld,
    totalQtyNew,
    totalCaRate,
    totalQtyRate,
    alertCaRate,
    alertQtyRate,
    alertSecOld: alert.returnRate2025,
    alertSecNew: alert.returnRate2026,
    alertSecEvoRate,
    diagQuestions,
    checklistItems: [
      {
        id: 'chiffres',
        label: `J’ai cité le taux global du CA (${formatPercentFR(totalCaRate)}) et celui des quantités (${formatPercentFR(totalQtyRate)}).`,
      },
      {
        id: 'poids',
        label: `J’ai identifié la famille « ${leader.family} » comme moteur principal du rayon.`,
      },
      {
        id: 'alerte',
        label: `J’ai signalé la baisse des ventes et la hausse de l’indicateur « ${bp.secondaryShortLabel.toLowerCase()} » sur « ${alert.family} ».`,
      },
      {
        id: 'actions',
        label: 'J’ai proposé au moins deux actions commerciales concrètes.',
      },
    ],
    modelMemo: {
      constat: `Entre ${period.oldShort} et ${period.newShort}, le chiffre d’affaires du rayon ${bp.departmentName} progresse de ${formatPercentFR(totalCaRate)} (${caDiff >= 0 ? '+' : '−'}${formatCurrencyFR(Math.abs(caDiff))}, passant de ${formatCurrencyFR(totalCaOld)} à ${formatCurrencyFR(totalCaNew)}), alors que les quantités vendues reculent de ${formatPercentFR(totalQtyRate)} (${qtyDiff >= 0 ? '+' : '−'}${formatNumberFR(Math.abs(qtyDiff))} unités).`,
      pointsForts: `La famille « ${leader.family} », famille leader, porte la croissance (${formatPercentFR(leaderCaRate)} en CA, ${formatPercentFR(leaderQtyRate)} en volume). La famille « ${star.family} » connaît une forte dynamique (${formatPercentFR(starCaRate)} en CA, ${formatPercentFR(starQtyRate)} en volume) avec un indicateur « ${bp.secondaryShortLabel.toLowerCase()} » maîtrisé à ${formatNumberFR(star.returnRate2026, 1)} %.`,
      vigilance: `La famille « ${alert.family} » recule nettement (${formatPercentFR(alertCaRate)} en CA, ${formatPercentFR(alertQtyRate)} en volume) et son indicateur « ${bp.secondaryShortLabel.toLowerCase()} » passe de ${formatNumberFR(alert.returnRate2025, 1)} % à ${formatNumberFR(alert.returnRate2026, 1)} % (${formatPercentFR(alertSecEvoRate)} d’évolution).`,
      planAction: `(1) ${bp.actionTips[0]} (${leader.family} et ${star.family}) ; (2) ${bp.actionTips[1]} (${alert.family}) ; (3) ${bp.actionTips[2]}.`,
    },
    pdfFileName: `Dossier_${slug}_${period.oldYear}_${period.newYear}.pdf`,
  };
}

export function getInitialCaseStudy(): CaseStudyScenario {
  return createScenarioFromBlueprint(BLUEPRINTS[0], true);
}

export function generateRandomCaseStudy(currentCompany?: string): CaseStudyScenario {
  const candidates = BLUEPRINTS.filter((bp) => bp.companyName !== currentCompany);
  const pool = candidates.length > 0 ? candidates : BLUEPRINTS;
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  return createScenarioFromBlueprint(chosen, false);
}
