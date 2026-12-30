import {
  CaseFamilyRow,
  CourseToyRow,
  EvalQuestion,
  EvalStage,
  FormulaStyle,
  PdfEvolutionRow,
  PdfShareRow,
  SimulatorPreset,
  SituationExercise,
} from '../types';

export const FORMULA_STYLES: FormulaStyle[] = [
  {
    id: 'nn1',
    shortLabel: 'N et N-1',
    title: '1. Notation classique',
    newLabel: 'N',
    oldLabel: 'N-1',
    newDesc: 'La période que l’on compare (la plus proche dans le temps)',
    oldDesc: 'La période précédente (la plus éloignée dans le passé)',
    usageNote:
      'La formule de référence, utilisée en mathématiques, en gestion commerciale et dans de nombreux autres domaines.',
  },
  {
    id: 'avant_apres',
    shortLabel: 'Après et Avant',
    title: '2. Notation simplifiée',
    newLabel: 'Après',
    oldLabel: 'Avant',
    newDesc: 'La nouvelle valeur constatée après la période',
    oldDesc: 'L’ancienne valeur de référence avant le changement',
    usageNote:
      'Une présentation simple pour comprendre le calcul : on compare la valeur après à la valeur avant.',
  },
  {
    id: 'debut_fin',
    shortLabel: 'Récent et Ancien',
    title: '3. Notation chronologique',
    newLabel: 'Plus récent',
    oldLabel: 'Plus ancien',
    newDesc: 'La valeur la plus proche dans le temps (la plus récente)',
    oldDesc: 'La valeur la plus éloignée dans le temps (la plus ancienne)',
    usageNote:
      'Pratique pour comparer deux dates dans le cadre d’un suivi hebdomadaire, mensuel, trimestriel ou annuel.',
  },
];

export const COURSE_TOY_ROWS: CourseToyRow[] = [
  {
    id: 'poupees',
    product: 'Poupées',
    val2019: 310,
    val2020: 340,
    pdfNote:
      'Calcul exact : (340 − 310) ÷ 310 × 100 = +9,677… % soit +9,68 % à deux décimales (noté +9,67 % par troncature sur la fiche papier).',
    comment: 'Progression notable de +30 poupées vendues (+9,68 %)',
  },
  {
    id: 'jeux-videos',
    product: 'Jeux vidéos',
    val2019: 850,
    val2020: 1250,
    comment: 'Très forte hausse de +400 unités (+47,06 %) : moteur de la croissance du rayon',
  },
  {
    id: 'jeux-societe',
    product: 'Jeux de société',
    val2019: 630,
    val2020: 510,
    comment: 'Forte baisse de −120 unités (−19,05 %) : famille à analyser rapidement',
  },
  {
    id: 'total',
    product: 'TOTAL',
    val2019: 1790,
    val2020: 2100,
    isTotal: true,
    comment:
      'Hausse globale de +310 articles (+17,32 %) calculée à partir des deux totaux uniquement.',
  },
];

export const VOCABULARY_SCALE = [
  {
    range: 'Inférieur à −15 %',
    term: 'Forte baisse / Chute',
    tone: 'negative' as const,
    example: 'Les ventes de jeux de société ont fortement chuté (−19,05 %).',
  },
  {
    range: 'De −15 % à −5 %',
    term: 'Baisse sensible / Recul marqué',
    tone: 'negative' as const,
    example: 'Le chiffre d’affaires du textile accuse un recul sensible (−10,20 %).',
  },
  {
    range: 'De −5 % à −0,5 %',
    term: 'Léger recul / Tassement',
    tone: 'negative' as const,
    example: 'Le panier moyen enregistre un léger tassement (−2,10 %).',
  },
  {
    range: 'De −0,5 % à +0,5 %',
    term: 'Quasi-stabilité / Stagnation',
    tone: 'neutral' as const,
    example: 'La fréquentation est restée quasiment stable (+0,30 %).',
  },
  {
    range: 'De +0,5 % à +5 %',
    term: 'Légère progression / Hausse modérée',
    tone: 'positive' as const,
    example: 'Les ventes en magasin ont légèrement progressé (+3,40 %).',
  },
  {
    range: 'De +5 % à +15 %',
    term: 'Progression / Hausse notable',
    tone: 'positive' as const,
    example: 'Le rayon poupées connaît une progression notable (+9,68 %).',
  },
  {
    range: 'Supérieur à +15 %',
    term: 'Forte hausse / Envolée',
    tone: 'positive' as const,
    example: 'Les jeux vidéos enregistrent une forte hausse (+47,06 %).',
  },
];

export const SIMULATOR_PRESETS: SimulatorPreset[] = [
  {
    id: 'jouets-2020',
    label: 'Rayon Jouets (cours)',
    sector: 'Grande distribution spécialisée',
    indicator: 'quantites',
    unit: 'articles',
    periodLabel: 'Année',
    oldPeriod: '2019',
    newPeriod: '2020',
    oldValue: 310,
    newValue: 340,
    productAName: 'Poupées',
    productB: {
      name: 'Jeux vidéos',
      oldValue: 850,
      newValue: 1250,
    },
    context: 'Comparaison annuelle des quantités vendues sur le rayon jouets (exemple du cours).',
  },
  {
    id: 'pret-a-porter',
    label: 'Prêt-à-porter (CA mensuel)',
    sector: 'Commerce de détail',
    indicator: 'ca',
    unit: '€',
    periodLabel: 'Mois',
    oldPeriod: 'Octobre',
    newPeriod: 'Novembre',
    oldValue: 18500,
    newValue: 22200,
    productAName: 'Manteaux & vestes',
    productB: {
      name: 'T-shirts',
      oldValue: 6400,
      newValue: 4800,
    },
    context: 'Impact du changement de saison et des promotions d’automne sur le chiffre d’affaires HT.',
  },
  {
    id: 'boulangerie-panier',
    label: 'Boulangerie (Panier moyen)',
    sector: 'Commerce alimentaire de proximité',
    indicator: 'panier',
    unit: '€',
    periodLabel: 'Trimestre',
    oldPeriod: 'T1',
    newPeriod: 'T2',
    oldValue: 6.4,
    newValue: 7.2,
    context: 'Lancement de formules déjeuner et de ventes additionnelles en caisse.',
  },
  {
    id: 'supermarche-retours',
    label: 'E-commerce (Taux de retours)',
    sector: 'Vente à distance',
    indicator: 'retours',
    unit: '%',
    periodLabel: 'Semestre',
    oldPeriod: 'S1',
    newPeriod: 'S2',
    oldValue: 8.5,
    newValue: 5.1,
    context: 'Indicateur inversé : une baisse du taux de retours clients est une excellente nouvelle !',
  },
  {
    id: 'parfumerie-marge',
    label: 'Parfumerie (Marge brute)',
    sector: 'Boutique sélective',
    indicator: 'marge',
    unit: '€',
    periodLabel: 'Année',
    oldPeriod: '2025',
    newPeriod: '2026',
    oldValue: 14200,
    newValue: 12100,
    context: 'Baisse de la marge suite à une série de remises trop importantes pendant les soldes.',
  },
];

export const PDF_EX3_ROWS: PdfEvolutionRow[] = [
  {id: 'a', product: 'Produit A', val2018: 12325, val2019: 14821},
  {id: 'b', product: 'Produit B', val2018: 9520, val2019: 7852},
  {id: 'c', product: 'Produit C', val2018: 540, val2019: 950},
  {id: 'd', product: 'Produit D', val2018: 6389, val2019: 9854},
  {id: 'e', product: 'Produit E', val2018: 30987, val2019: 25456},
  {id: 'total', product: 'TOTAL', val2018: 59761, val2019: 58933, isTotal: true},
];

export const PDF_EX1_CA_SHARES: PdfShareRow[] = [
  {id: 'a', label: 'Produit A', value: 30200},
  {id: 'b', label: 'Produit B', value: 22000},
  {id: 'c', label: 'Produit C', value: 6800},
  {id: 'd', label: 'Produit D', value: 15950},
  {id: 'e', label: 'Produit E', value: 62000},
  {id: 'total', label: 'TOTAL', value: 136950, isTotal: true},
];

export const PDF_EX2_CONSOLE_SHARES: PdfShareRow[] = [
  {id: 'ps5', label: 'PS 5', value: 12000000},
  {id: 'switch', label: 'SWITCH', value: 6500000},
  {id: 'xbox', label: 'XBOX X', value: 9800000},
  {id: 'total', label: 'TOTAL', value: 28300000, isTotal: true},
];

export const SITUATION_EXERCISES: SituationExercise[] = [
  {
    id: 'sit-boulangerie',
    title: 'La Boulangerie du Marché',
    sector: 'Commerce alimentaire',
    period: 'Mars → Avril',
    indicator: 'Chiffre d’affaires mensuel',
    unit: '€',
    oldLabel: 'Mars',
    newLabel: 'Avril',
    oldValue: 24000,
    newValue: 26880,
    context:
      'Après la mise en place d’une vitrine snacking visible dès l’entrée, le chiffre d’affaires mensuel passe de 24 000 € en mars à 26 880 € en avril.',
    hint: 'On calcule (26 880 − 24 000) ÷ 24 000 × 100.',
    commentChoices: [
      {
        id: 'a',
        text: 'Le chiffre d’affaires a légèrement baissé suite à la nouvelle vitrine, il faut la supprimer.',
        isCorrect: false,
        feedback: 'Non : le CA passe de 24 000 € à 26 880 €, il augmente de 2 880 €.',
      },
      {
        id: 'b',
        text: 'Le chiffre d’affaires enregistre une hausse notable, confirmant l’effet positif de l’offre snacking.',
        isCorrect: true,
        feedback:
          'Exact ! Le commentaire associe le sens, l’amplitude qualitative (+12,00 %, soit +2 880 €) et le contexte.',
      },
      {
        id: 'c',
        text: 'Ce calcul indique la part de marché de la boulangerie sur l’ensemble de la ville.',
        isCorrect: false,
        feedback: 'Attention à ne pas confondre taux d’évolution et part de marché !',
      },
    ],
    modelAction:
      'Consolider l’offre snacking en préparant davantage de formules aux heures de pointe (12h–13h30).',
  },
  {
    id: 'sit-sport',
    title: 'Boutique Vélo & Plein Air',
    sector: 'Équipement sportif',
    period: 'T2 2025 → T2 2026',
    indicator: 'Quantités de casques vendues',
    unit: 'casques',
    oldLabel: 'T2 2025',
    newLabel: 'T2 2026',
    oldValue: 420,
    newValue: 357,
    context:
      'Au deuxième trimestre, la boutique a vendu 420 casques en 2025 contre 357 en 2026, malgré des ventes de vélos stables.',
    hint: 'Attention au signe négatif : (357 − 420) ÷ 420 × 100.',
    commentChoices: [
      {
        id: 'a',
        text: 'Les ventes de casques ont fortement augmenté, il faut doubler les commandes.',
        isCorrect: false,
        feedback: 'Erreur de signe : 357 est inférieur à 420, l’évolution est négative.',
      },
      {
        id: 'b',
        text: 'Les ventes de casques accusent une forte baisse alors que les vélos restent stables : la vente additionnelle doit être relancée.',
        isCorrect: true,
        feedback:
          'Très bonne analyse ! Comparer les casques (−15,00 %, soit −63 unités) aux vélos met en évidence un problème d’implantation ou d’argumentation vendeur.',
      },
      {
        id: 'c',
        text: 'Les ventes de casques ont reculé, mais le calcul doit se faire en divisant par le nombre vendu en 2026 (357).',
        isCorrect: false,
        feedback:
          'Piège classique : on divise toujours par la valeur de DÉPART (420), jamais par la valeur d’arrivée (357).',
      },
    ],
    modelAction:
      'Rapprocher les casques des vélos en exposition et proposer un pack « vélo + casque » avec remise ciblée.',
  },
  {
    id: 'sit-ecommerce',
    title: 'Maison Déco Online',
    sector: 'E-commerce',
    period: 'Janvier → Février',
    indicator: 'Taux de retours clients',
    unit: '%',
    isInverted: true,
    oldLabel: 'Janvier',
    newLabel: 'Février',
    oldValue: 12,
    newValue: 9,
    context:
      'Suite à l’ajout de photos détaillées et d’un guide des dimensions sur le site, le taux de retours clients passe de 12 % en janvier à 9 % en février.',
    hint: 'Calculez le taux d’évolution entre 12 et 9 : (9 − 12) ÷ 12 × 100. Attention, −3 points n’est pas −3 % !',
    commentChoices: [
      {
        id: 'a',
        text: 'Le taux de retours est en forte baisse : c’est une évolution très favorable qui réduit les frais logistiques.',
        isCorrect: true,
        feedback:
          'Bravo ! Vous distinguez la baisse en points (−3 pts) du taux d’évolution (−25,00 %) et vous reconnaissez qu’une baisse des retours est positive.',
      },
      {
        id: 'b',
        text: 'Le taux de retours est en forte baisse : c’est une mauvaise nouvelle pour l’entreprise.',
        isCorrect: false,
        feedback:
          'Contresens ! Moins de retours clients signifie moins de coûts et plus de satisfaction client.',
      },
      {
        id: 'c',
        text: 'La baisse correspond simplement à l’écart entre les deux pourcentages, donc le changement est négligeable.',
        isCorrect: false,
        feedback: 'Confusion fréquente entre la différence absolue (−3 points) et le taux d’évolution (−25 %).',
      },
    ],
    modelAction:
      'Généraliser les photos détaillées et les guides de dimensions à l’ensemble du catalogue.',
  },
  {
    id: 'sit-bio',
    title: 'Épicerie Bio Locale',
    sector: 'Alimentaire spécialisé',
    period: 'Semaine 12 → Semaine 13',
    indicator: 'Panier moyen',
    unit: '€',
    oldLabel: 'Semaine 12',
    newLabel: 'Semaine 13',
    oldValue: 22.5,
    newValue: 22.95,
    context:
      'Lors de la semaine de dégustation de fromages régionaux, le panier moyen est passé de 22,50 € à 22,95 €.',
    hint: 'Calculez (22,95 − 22,50) ÷ 22,50 × 100.',
    commentChoices: [
      {
        id: 'a',
        text: 'Le panier moyen connaît une envolée spectaculaire suite à la dégustation.',
        isCorrect: false,
        feedback: 'Vocabulaire inadapté : +2 % correspond à une légère progression, pas une envolée.',
      },
      {
        id: 'b',
        text: 'Le panier moyen enregistre une légère progression, positive mais à comparer au coût de la dégustation.',
        isCorrect: true,
        feedback:
          'Analyse rigoureuse et nuancée : bon vocabulaire (+2 % = légère progression) et recul sur la rentabilité de l’animation.',
      },
      {
        id: 'c',
        text: 'Le panier moyen est en baisse par rapport à la semaine précédente.',
        isCorrect: false,
        feedback: '22,95 € est supérieur à 22,50 € : le panier moyen augmente de +0,45 €.',
      },
    ],
    modelAction:
      'Proposer en caisse un produit complémentaire à forte marge (confiture, pain spécial) pour augmenter encore le panier moyen.',
  },
];

export const CASE_STUDY_ROWS: CaseFamilyRow[] = [
  {
    id: 'chaussures',
    family: 'Chaussures running',
    ca2025: 64000,
    ca2026: 72960,
    qty2025: 640,
    qty2026: 720,
    returnRate2025: 4.5,
    returnRate2026: 4.0,
    note: 'Famille leader : plus de la moitié du chiffre d’affaires du rayon.',
  },
  {
    id: 'textiles',
    family: 'Textiles techniques',
    ca2025: 28500,
    ca2026: 24225,
    qty2025: 950,
    qty2026: 760,
    returnRate2025: 5.0,
    returnRate2026: 7.5,
    note: 'Forte hausse du taux de retours (tailles mal étiquetées signalées en caisse).',
  },
  {
    id: 'accessoires',
    family: 'Accessoires connectés',
    ca2025: 12000,
    ca2026: 16800,
    qty2025: 150,
    qty2026: 210,
    returnRate2025: 2.0,
    returnRate2026: 2.0,
    note: 'Catégorie émergente portée par la mode des montres et écouteurs sport.',
  },
  {
    id: 'sacs',
    family: 'Sacs & hydratation',
    ca2025: 15500,
    ca2026: 15015,
    qty2025: 310,
    qty2026: 300,
    returnRate2025: 3.0,
    returnRate2026: 2.5,
    note: 'Activité relativement stable entre les deux semestres.',
  },
  {
    id: 'total',
    family: 'TOTAL RAYON',
    ca2025: 120000,
    ca2026: 129000,
    qty2025: 2050,
    qty2026: 1990,
    returnRate2025: 3.8,
    returnRate2026: 4.1,
    isTotal: true,
    note: 'Calculé uniquement à partir des totaux de chiffre d’affaires et de quantités.',
  },
];

export const EVAL_QUESTIONS: EvalQuestion[] = [
  {
    id: 'q1',
    competency: 'calcul',
    points: 2,
    type: 'numeric',
    context: 'Une librairie réalise un chiffre d’affaires de 12 000 € en mai et 13 800 € en juin.',
    prompt: 'Calculez le taux d’évolution du chiffre d’affaires entre mai et juin (en %, arrondi à 2 décimales).',
    unit: '%',
    expectedValue: 15,
    tolerance: 0.08,
    formulaSteps: {oldValue: 12000, newValue: 13800, unit: '€'},
    explanation: '(13 800 − 12 000) ÷ 12 000 × 100 = 1 800 ÷ 12 000 × 100 = +15,00 %. C’est une forte progression.',
  },
  {
    id: 'q2',
    competency: 'calcul',
    points: 2,
    type: 'numeric',
    context: 'Les ventes d’un rayon papeterie passent de 800 articles en 2025 à 680 articles en 2026.',
    prompt: 'Quel est le taux d’évolution des ventes entre 2025 et 2026 (en %, arrondi à 2 décimales) ?',
    unit: '%',
    expectedValue: -15,
    tolerance: 0.08,
    formulaSteps: {oldValue: 800, newValue: 680, unit: 'articles'},
    explanation: '(680 − 800) ÷ 800 × 100 = −120 ÷ 800 × 100 = −15,00 %. Les ventes reculent nettement.',
  },
  {
    id: 'q3',
    competency: 'methode',
    points: 2,
    type: 'mcq',
    context: 'Un élève veut calculer le taux d’évolution d’une valeur passant de 400 € à 500 € sur sa calculatrice.',
    prompt: 'Quelle séquence de calcul est juste ?',
    choices: [
      {id: 'a', label: '500 − 400 ÷ 400 × 100'},
      {id: 'b', label: '(500 − 400) ÷ 400 × 100'},
      {id: 'c', label: '(500 − 400) ÷ 500 × 100'},
      {id: 'd', label: '(400 − 500) ÷ 400 × 100'},
    ],
    correctChoiceId: 'b',
    explanation:
      'Sans parenthèses, la division est prioritaire et fausse le résultat. Et on divise toujours par la valeur de départ (400), pas par 500.',
  },
  {
    id: 'q4',
    competency: 'methode',
    points: 2,
    type: 'mcq',
    context:
      'Un magasin vend deux produits. Produit A : +25 % (poids faible). Produit B : −10 % (gros volume). On cherche le taux d’évolution du TOTAL.',
    prompt: 'Comment obtenir le taux d’évolution de la ligne TOTAL ?',
    choices: [
      {id: 'a', label: 'Additionner les deux taux : +25 % + (−10 %) = +15 %.'},
      {id: 'b', label: 'Faire la moyenne simple : (+25 − 10) ÷ 2 = +7,5 %.'},
      {id: 'c', label: 'Calculer le taux avec le TOTAL d’arrivée et le TOTAL de départ uniquement.'},
      {id: 'd', label: 'Garder uniquement le pourcentage du produit qui a le plus augmenté.'},
    ],
    correctChoiceId: 'c',
    explanation:
      'On n’additionne jamais des taux d’évolution et on ne fait pas de moyenne simple : les produits n’ont pas le même poids dans le total.',
  },
  {
    id: 'q5',
    competency: 'calcul',
    points: 2,
    type: 'numeric',
    context:
      'Un salon de coiffure a enregistré 1 450 clients au T1 2026 contre 1 320 clients au T1 2025.',
    prompt: 'Calculez le taux d’évolution de la fréquentation (en %, arrondi à 2 décimales).',
    unit: '%',
    expectedValue: 9.85,
    tolerance: 0.08,
    formulaSteps: {oldValue: 1320, newValue: 1450, unit: 'clients'},
    explanation:
      'Attention à l’ordre chronologique ! T1 2025 (1 320) est la valeur de départ, T1 2026 (1 450) est la valeur d’arrivée : (1 450 − 1 320) ÷ 1 320 × 100 = +9,85 %.',
  },
  {
    id: 'q6',
    competency: 'analyse',
    points: 2,
    type: 'mcq',
    context:
      'Dans un supermarché, le taux de démarque inconnue (vols et casse) a évolué de −18,00 % en un an.',
    prompt: 'Quelle interprétation est correcte ?',
    choices: [
      {id: 'a', label: 'C’est une mauvaise nouvelle car le pourcentage est négatif.'},
      {id: 'b', label: 'C’est une évolution très favorable car les pertes du magasin diminuent fortement.'},
      {id: 'c', label: 'Cela signifie que le magasin a perdu 18 % de son chiffre d’affaires.'},
      {id: 'd', label: 'Il faut augmenter le taux de casse pour revenir à 0 %.'},
    ],
    correctChoiceId: 'b',
    explanation:
      'Un taux de démarque inconnue est un indicateur de coût/perte : une baisse (−18 %) est donc un résultat très positif.',
  },
  {
    id: 'q7',
    competency: 'analyse',
    points: 2,
    type: 'mcq',
    context:
      'Sur un tableau annuel : Produit 1 (petit volume) = +80 %, Produit 2 (gros volume) = −12 %, TOTAL = −4,50 %.',
    prompt: 'Pourquoi le TOTAL est-il négatif alors qu’un produit affiche +80 % ?',
    choices: [
      {id: 'a', label: 'Il y a obligatoirement une erreur dans le tableau.'},
      {id: 'b', label: 'Parce que le Produit 2 pèse beaucoup plus lourd dans les ventes et sa baisse emporte le total.'},
      {id: 'c', label: 'Parce qu’il faut soustraire 80 % à 12 %.'},
      {id: 'd', label: 'Parce que les évolutions positives comptent deux fois moins que les négatives.'},
    ],
    correctChoiceId: 'b',
    explanation:
      'C’est exactement le cas de l’exercice du cours (2018 → 2019) : un gros produit en baisse pèse bien plus lourd qu’un petit produit en forte hausse.',
  },
  {
    id: 'q8',
    competency: 'calcul',
    points: 2,
    type: 'numeric',
    context:
      'Le ticket moyen d’une boutique de fleurs est passé de 32,00 € en 2025 à 30,40 € en 2026.',
    prompt: 'Calculez le taux d’évolution du ticket moyen (en %, arrondi à 2 décimales).',
    unit: '%',
    expectedValue: -5,
    tolerance: 0.08,
    formulaSteps: {oldValue: 32, newValue: 30.4, unit: '€'},
    explanation: '(30,40 − 32,00) ÷ 32,00 × 100 = −1,60 ÷ 32,00 × 100 = −5,00 %.',
  },
  {
    id: 'q9',
    competency: 'analyse',
    points: 2,
    type: 'mcq',
    context:
      'Entre 2025 et 2026, un rayon d’électroménager voit son chiffre d’affaires évoluer de +6,50 %, alors que les quantités vendues évoluent de −2,00 %.',
    prompt: 'Quelle hypothèse explique le mieux cette situation ?',
    choices: [
      {id: 'a', label: 'Le prix moyen des appareils vendus a augmenté (montée en gamme ou hausse des tarifs).'},
      {id: 'b', label: 'Le magasin a bradé tous ses produits à −50 %.'},
      {id: 'c', label: 'Les clients ont acheté deux fois plus d’articles moins chers.'},
      {id: 'd', label: 'Le chiffre d’affaires baisse toujours quand les quantités baissent.'},
    ],
    correctChoiceId: 'a',
    explanation:
      'Si l’on vend légèrement moins d’articles mais que le CA progresse, c’est que chaque article vendu rapporte en moyenne plus cher.',
  },
  {
    id: 'q10',
    competency: 'decision',
    points: 2,
    type: 'mcq',
    context:
      'Dans votre point de vente, le rayon « Sacs à dos » réalise +32 % de ventes avec des ruptures régulières, tandis que le rayon « Valises rigides » baisse de −18 % avec un stock élevé.',
    prompt: 'Quelle décision commerciale est la plus pertinente ?',
    choices: [
      {id: 'a', label: 'Arrêter les sacs à dos pour ne garder que les valises.'},
      {id: 'b', label: 'Réapprovisionner rapidement les sacs à dos et lancer une action promotionnelle ciblée pour écouler les valises.'},
      {id: 'c', label: 'Ne rien changer puisque la somme des deux taux est positive (+14 %).'},
      {id: 'd', label: 'Augmenter fortement le prix des valises rigides.'},
    ],
    correctChoiceId: 'b',
    explanation:
      'Une bonne analyse débouche sur des actions concrètes : sécuriser le stock sur le produit moteur (+32 %) et relancer/écouler la gamme en difficulté (−18 %).',
  },
];

export const EVAL_CLASS_OPTIONS: string[] = [
  '1ère Bac Professionnel MCV (Métiers du Commerce et de la Vente)',
  '2nde Bac Professionnel MRC (Métiers de la Relation Client)',
  'Terminale Bac Professionnel MCV (Métiers du Commerce et de la Vente)',
  'CAP EPC (Équipier Polyvalent du Commerce)',
  'Bac Pro Tertiaire / Autre classe',
];

export const EVAL_STAGES: EvalStage[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    matrixLabel: 'Étape n°1 — Maîtriser la formule et les règles du cours',
    shortTitle: 'Formule et règles du cours',
    description:
      'Questions sur la formule du taux d’évolution, la saisie calculatrice, la règle des signes et le calcul de la ligne TOTAL.',
    questions: [
      {
        id: 's1q1',
        code: 'Q1',
        type: 'mcq',
        prompt:
          'Quelle est la bonne formule pour calculer un taux d’évolution entre N−1 (valeur ancienne) et N (valeur récente) ?',
        choices: [
          {id: 'a', label: '(N − N−1) ÷ N × 100'},
          {id: 'b', label: '(N − N−1) ÷ N−1 × 100'},
          {id: 'c', label: '(N−1 − N) ÷ N−1 × 100'},
          {id: 'd', label: 'N ÷ N−1 × 100'},
        ],
        correctChoiceId: 'b',
        explanation:
          'On calcule toujours (Valeur récente − Valeur ancienne) ÷ Valeur ancienne × 100, soit (N − N−1) ÷ N−1 × 100.',
      },
      {
        id: 's1q2',
        code: 'Q2',
        type: 'mcq',
        prompt:
          'Sur une calculatrice, quelle séquence est correcte pour calculer le taux d’évolution de 400 € à 500 € ?',
        choices: [
          {id: 'a', label: '500 − 400 ÷ 400 × 100'},
          {id: 'b', label: '(500 − 400) ÷ 400 × 100'},
          {id: 'c', label: '(500 − 400) ÷ 500 × 100'},
          {id: 'd', label: '(400 − 500) ÷ 400 × 100'},
        ],
        correctChoiceId: 'b',
        explanation:
          'Sans parenthèses, la division est prioritaire et fausse le calcul. Et on divise toujours par la valeur de départ (400).',
      },
      {
        id: 's1q3',
        code: 'Q3',
        type: 'mcq',
        prompt:
          'Quelle règle d’écriture des signes faut-il respecter pour présenter un taux d’évolution ?',
        choices: [
          {id: 'a', label: 'On ne met jamais de signe devant un pourcentage.'},
          {
            id: 'b',
            label: 'Signe « + » pour une hausse, « − » pour une baisse, aucun signe pour 0.',
          },
          {id: 'c', label: 'Signe « + » uniquement pour les résultats supérieurs à 10 %.'},
          {id: 'd', label: 'On met toujours un signe « + » devant 0 %.'},
        ],
        correctChoiceId: 'b',
        explanation:
          'Un taux d’évolution indique obligatoirement le sens de la variation : « + » en hausse, « − » en baisse, et aucun signe si le résultat est égal à 0.',
      },
      {
        id: 's1q4',
        code: 'Q4',
        type: 'mcq',
        context: 'Boutique de prêt-à-porter — Extrait du chiffre d’affaires annuel :',
        contextTable: {
          headers: [
            {label: 'Famille de produits', align: 'left'},
            {label: 'CA 2025', align: 'right'},
            {label: 'CA 2026', align: 'right'},
            {label: 'Taux d’évolution', align: 'right'},
          ],
          rows: [
            {
              cells: [
                {text: 'Écharpes & bonnets', align: 'left', bold: true},
                {text: '4 000 €', align: 'right'},
                {text: '5 000 €', align: 'right'},
                {text: '+25,00 %', align: 'right', tone: 'positive', bold: true},
              ],
            },
            {
              cells: [
                {text: 'Manteaux d’hiver', align: 'left', bold: true},
                {text: '36 000 €', align: 'right'},
                {text: '32 400 €', align: 'right'},
                {text: '−10,00 %', align: 'right', tone: 'negative', bold: true},
              ],
            },
            {
              highlight: true,
              cells: [
                {text: 'TOTAL RAYON', align: 'left', bold: true},
                {text: '40 000 €', align: 'right', bold: true},
                {text: '37 400 €', align: 'right', bold: true},
                {text: '?', align: 'right', tone: 'neutral', bold: true},
              ],
            },
          ],
        },
        prompt: 'Comment obtenir le taux d’évolution de la ligne TOTAL RAYON ?',
        choices: [
          {id: 'a', label: 'Additionner les deux taux : +25,00 % + (−10,00 %) = +15,00 %.'},
          {id: 'b', label: 'Faire la moyenne simple : (+25,00 − 10,00) ÷ 2 = +7,50 %.'},
          {
            id: 'c',
            label: 'Calculer le taux à partir des montants totaux : (37 400 − 40 000) ÷ 40 000 × 100.',
          },
          {id: 'd', label: 'Garder le taux de la famille qui a le plus progressé (+25,00 %).'},
        ],
        correctChoiceId: 'c',
        explanation:
          'On n’additionne jamais des taux d’évolution : on utilise toujours les montants de la ligne TOTAL, soit (37 400 − 40 000) ÷ 40 000 × 100 = −6,50 %.',
      },
    ],
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    matrixLabel: 'Étape n°2 — Calculer un taux d’évolution simple (hausses et baisses)',
    shortTitle: 'Calculs simples (hausses et baisses)',
    description:
      'Calculez le taux d’évolution en % (arrondi à 2 décimales) pour des indicateurs commerciaux variés sur différentes périodes.',
    questions: [
      {
        id: 's2q1',
        code: 'Q1',
        type: 'numeric',
        context: 'Librairie — Évolution mensuelle du chiffre d’affaires :',
        contextTable: {
          headers: [
            {label: 'Indicateur', align: 'left'},
            {label: 'Mai', align: 'right'},
            {label: 'Juin', align: 'right'},
          ],
          rows: [
            {
              cells: [
                {text: 'Chiffre d’affaires', align: 'left', bold: true},
                {text: '12 000 €', align: 'right'},
                {text: '13 800 €', align: 'right'},
              ],
            },
          ],
        },
        prompt: 'Calculez le taux d’évolution du chiffre d’affaires entre mai et juin.',
        unit: '%',
        expectedValue: 15,
        tolerance: 0.08,
        explanation: '(13 800 − 12 000) ÷ 12 000 × 100 = 1 800 ÷ 12 000 × 100 = +15,00 %.',
      },
      {
        id: 's2q2',
        code: 'Q2',
        type: 'numeric',
        context: 'Papeterie — Évolution annuelle des quantités vendues :',
        contextTable: {
          headers: [
            {label: 'Indicateur', align: 'left'},
            {label: '2025', align: 'right'},
            {label: '2026', align: 'right'},
          ],
          rows: [
            {
              cells: [
                {text: 'Quantités vendues', align: 'left', bold: true},
                {text: '800 articles', align: 'right'},
                {text: '680 articles', align: 'right'},
              ],
            },
          ],
        },
        prompt: 'Calculez le taux d’évolution des quantités vendues entre 2025 et 2026.',
        unit: '%',
        expectedValue: -15,
        tolerance: 0.08,
        explanation: '(680 − 800) ÷ 800 × 100 = −120 ÷ 800 × 100 = −15,00 %.',
      },
      {
        id: 's2q3',
        code: 'Q3',
        type: 'numeric',
        context: 'Boutique de fleurs — Évolution trimestrielle du panier moyen :',
        contextTable: {
          headers: [
            {label: 'Indicateur', align: 'left'},
            {label: 'T1 2025', align: 'right'},
            {label: 'T1 2026', align: 'right'},
          ],
          rows: [
            {
              cells: [
                {text: 'Panier moyen', align: 'left', bold: true},
                {text: '32,00 €', align: 'right'},
                {text: '30,40 €', align: 'right'},
              ],
            },
          ],
        },
        prompt: 'Calculez le taux d’évolution du panier moyen entre T1 2025 et T1 2026.',
        unit: '%',
        expectedValue: -5,
        tolerance: 0.08,
        explanation: '(30,40 − 32,00) ÷ 32,00 × 100 = −1,60 ÷ 32,00 × 100 = −5,00 %.',
      },
      {
        id: 's2q4',
        code: 'Q4',
        type: 'numeric',
        context: 'Boulangerie — Évolution hebdomadaire de la fréquentation :',
        contextTable: {
          headers: [
            {label: 'Indicateur', align: 'left'},
            {label: 'Semaine 12', align: 'right'},
            {label: 'Semaine 13', align: 'right'},
          ],
          rows: [
            {
              cells: [
                {text: 'Fréquentation', align: 'left', bold: true},
                {text: '1 250 clients', align: 'right'},
                {text: '1 400 clients', align: 'right'},
              ],
            },
          ],
        },
        prompt: 'Calculez le taux d’évolution de la fréquentation entre la semaine 12 et la semaine 13.',
        unit: '%',
        expectedValue: 12,
        tolerance: 0.08,
        explanation: '(1 400 − 1 250) ÷ 1 250 × 100 = 150 ÷ 1 250 × 100 = +12,00 %.',
      },
    ],
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    matrixLabel: 'Étape n°3 — Calculer sur des cas particuliers et périodes variées',
    shortTitle: 'Cas particuliers et périodes variées',
    description:
      'Ordre chronologique inversé dans l’énoncé, marge brute semestrielle, résultat inchangé et évolution d’un taux de retours.',
    questions: [
      {
        id: 's3q1',
        code: 'Q1',
        type: 'numeric',
        context: 'Salon de coiffure — Fréquentation trimestrielle (lisez bien les dates) :',
        contextTable: {
          headers: [
            {label: 'Indicateur', align: 'left'},
            {label: 'T1 2026', align: 'right'},
            {label: 'T1 2025', align: 'right'},
          ],
          rows: [
            {
              cells: [
                {text: 'Clients accueillis', align: 'left', bold: true},
                {text: '1 450 clients', align: 'right'},
                {text: '1 320 clients', align: 'right'},
              ],
            },
          ],
        },
        prompt: 'Calculez le taux d’évolution de la fréquentation du T1 2025 au T1 2026.',
        unit: '%',
        expectedValue: 9.85,
        tolerance: 0.08,
        explanation:
          'Attention à l’ordre des dates : T1 2025 (1 320) est la valeur de départ. (1 450 − 1 320) ÷ 1 320 × 100 = +9,85 %.',
      },
      {
        id: 's3q2',
        code: 'Q2',
        type: 'numeric',
        context: 'Prêt-à-porter — Évolution semestrielle de la marge brute :',
        contextTable: {
          headers: [
            {label: 'Indicateur', align: 'left'},
            {label: 'S1 2025', align: 'right'},
            {label: 'S1 2026', align: 'right'},
          ],
          rows: [
            {
              cells: [
                {text: 'Marge brute', align: 'left', bold: true},
                {text: '24 000 €', align: 'right'},
                {text: '26 280 €', align: 'right'},
              ],
            },
          ],
        },
        prompt: 'Calculez le taux d’évolution de la marge brute entre S1 2025 et S1 2026.',
        unit: '%',
        expectedValue: 9.5,
        tolerance: 0.08,
        explanation: '(26 280 − 24 000) ÷ 24 000 × 100 = 2 280 ÷ 24 000 × 100 = +9,50 %.',
      },
      {
        id: 's3q3',
        code: 'Q3',
        type: 'numeric',
        context: 'Rayon nutrition — Évolution mensuelle des quantités vendues :',
        contextTable: {
          headers: [
            {label: 'Indicateur', align: 'left'},
            {label: 'Janvier', align: 'right'},
            {label: 'Février', align: 'right'},
          ],
          rows: [
            {
              cells: [
                {text: 'Quantités vendues', align: 'left', bold: true},
                {text: '420 unités', align: 'right'},
                {text: '420 unités', align: 'right'},
              ],
            },
          ],
        },
        prompt: 'Calculez le taux d’évolution des ventes entre janvier et février.',
        unit: '%',
        expectedValue: 0,
        tolerance: 0.05,
        explanation:
          '(420 − 420) ÷ 420 × 100 = 0 %. Quand la valeur ne change pas, on écrit 0 (ou 0,00) sans signe + ni −.',
      },
      {
        id: 's3q4',
        code: 'Q4',
        type: 'numeric',
        context: 'E-commerce — Évolution du taux de retours clients :',
        contextTable: {
          headers: [
            {label: 'Indicateur', align: 'left'},
            {label: 'Année N−1', align: 'right'},
            {label: 'Année N', align: 'right'},
          ],
          rows: [
            {
              cells: [
                {text: 'Taux de retours clients', align: 'left', bold: true},
                {text: '8,0 %', align: 'right'},
                {text: '6,0 %', align: 'right'},
              ],
            },
          ],
        },
        prompt:
          'Calculez le taux d’évolution (en %) du taux de retours entre N−1 et N (attention : pas l’écart en points).',
        unit: '%',
        expectedValue: -25,
        tolerance: 0.08,
        explanation:
          '(6,0 − 8,0) ÷ 8,0 × 100 = −2,0 ÷ 8,0 × 100 = −25,00 %. Le taux de retours a baissé d’un quart.',
      },
    ],
  },
  {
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
        context: 'Magasin de sport — Chiffre d’affaires de deux familles du rayon :',
        contextTable: {
          headers: [
            {label: 'Famille', align: 'left'},
            {label: 'Année N−1', align: 'right'},
            {label: 'Année N', align: 'right'},
          ],
          rows: [
            {
              cells: [
                {text: 'Chaussures', align: 'left'},
                {text: '2 000 €', align: 'right'},
                {text: '3 000 €', align: 'right'},
              ],
            },
            {
              cells: [
                {text: 'Textiles', align: 'left'},
                {text: '8 000 €', align: 'right'},
                {text: '7 600 €', align: 'right'},
              ],
            },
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
        prompt: 'Calculez le taux d’évolution global de la ligne TOTAL du rayon.',
        unit: '%',
        expectedValue: 6,
        tolerance: 0.08,
        explanation:
          'Total départ = 2 000 + 8 000 = 10 000 €. Total arrivée = 3 000 + 7 600 = 10 600 €. (10 600 − 10 000) ÷ 10 000 × 100 = +6,00 %.',
      },
      {
        id: 's4q2',
        code: 'Q2',
        type: 'mcq',
        context: 'Magasin de bricolage — Chiffre d’affaires annuel par famille :',
        contextTable: {
          headers: [
            {label: 'Famille de produits', align: 'left'},
            {label: 'CA 2025', align: 'right'},
            {label: 'CA 2026', align: 'right'},
            {label: 'Taux d’évolution', align: 'right'},
          ],
          rows: [
            {
              cells: [
                {text: 'Visserie & fixations', align: 'left', bold: true},
                {text: '5 000 €', align: 'right'},
                {text: '9 000 €', align: 'right'},
                {text: '+80,00 %', align: 'right', tone: 'positive', bold: true},
              ],
            },
            {
              cells: [
                {text: 'Outillage électroportatif', align: 'left', bold: true},
                {text: '45 000 €', align: 'right'},
                {text: '39 600 €', align: 'right'},
                {text: '−12,00 %', align: 'right', tone: 'negative', bold: true},
              ],
            },
            {
              highlight: true,
              cells: [
                {text: 'TOTAL RAYON', align: 'left', bold: true},
                {text: '50 000 €', align: 'right', bold: true},
                {text: '48 600 €', align: 'right', bold: true},
                {text: '−2,80 %', align: 'right', tone: 'negative', bold: true},
              ],
            },
          ],
        },
        prompt:
          'Pourquoi le TOTAL RAYON est-il négatif (−2,80 %) alors que la visserie affiche +80,00 % ?',
        choices: [
          {id: 'a', label: 'Il y a obligatoirement une erreur de calcul dans le tableau.'},
          {
            id: 'b',
            label:
              'L’outillage électroportatif représente 90 % du chiffre d’affaires (45 000 € sur 50 000 €) : sa baisse (−5 400 €) dépasse largement la hausse de la visserie (+4 000 €).',
          },
          {id: 'c', label: 'Il faut soustraire 80 % à 12 %.'},
          {id: 'd', label: 'Les taux négatifs comptent deux fois plus que les taux positifs.'},
        ],
        correctChoiceId: 'b',
        explanation:
          'La visserie gagne +4 000 € (de 5 000 € à 9 000 €), tandis que l’outillage électroportatif perd −5 400 € (de 45 000 € à 39 600 €). Au total, le rayon recule de 1 400 €, soit −2,80 %.',
      },
      {
        id: 's4q3',
        code: 'Q3',
        type: 'mcq',
        context: 'Rayon alimentaire — Suivi du taux de casse :',
        contextTable: {
          headers: [
            {label: 'Indicateur', align: 'left'},
            {label: 'Année N−1', align: 'right'},
            {label: 'Année N', align: 'right'},
          ],
          rows: [
            {
              cells: [
                {text: 'Taux de casse', align: 'left', bold: true},
                {text: '4,0 %', align: 'right'},
                {text: '5,0 %', align: 'right'},
              ],
            },
          ],
        },
        prompt: 'Quelle phrase est mathématiquement exacte ?',
        choices: [
          {id: 'a', label: 'Le taux de casse a augmenté de +1,00 %.'},
          {
            id: 'b',
            label: 'Le taux de casse a augmenté de +1 point, soit un taux d’évolution de +25,00 %.',
          },
          {id: 'c', label: 'Le taux de casse est resté stable.'},
          {id: 'd', label: 'Le taux de casse a augmenté de +25 points.'},
        ],
        correctChoiceId: 'b',
        explanation:
          '5,0 − 4,0 = +1 point d’écart absolu. En évolution relative : (5,0 − 4,0) ÷ 4,0 × 100 = +25,00 %.',
      },
      {
        id: 's4q4',
        code: 'Q4',
        type: 'mcq',
        context: 'Résultat annuel du point de vente :',
        contextTable: {
          headers: [
            {label: 'Indicateur', align: 'left'},
            {label: 'Taux d’évolution annuel', align: 'right'},
          ],
          rows: [
            {
              cells: [
                {text: 'Chiffre d’affaires', align: 'left', bold: true},
                {text: '−1,20 %', align: 'right', tone: 'negative', bold: true},
              ],
            },
          ],
        },
        prompt: 'Quel qualificatif commercial est le plus adapté ?',
        choices: [
          {id: 'a', label: 'Une chute brutale.'},
          {id: 'b', label: 'Une forte progression.'},
          {id: 'c', label: 'Un léger recul.'},
          {id: 'd', label: 'Une stabilité parfaite (0 %).'},
        ],
        correctChoiceId: 'c',
        explanation:
          'Une variation de −1,20 % correspond à un léger recul (entre −0,5 % et −5 %).',
      },
    ],
  },
  {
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
        context: 'Supermarché — Suivi annuel des pertes :',
        contextTable: {
          headers: [
            {label: 'Indicateur', align: 'left'},
            {label: 'Taux d’évolution sur 1 an', align: 'right'},
          ],
          rows: [
            {
              cells: [
                {text: 'Taux de démarque inconnue (vols et casse)', align: 'left', bold: true},
                {text: '−18,00 %', align: 'right', tone: 'negative', bold: true},
              ],
            },
          ],
        },
        prompt: 'Quelle interprétation est correcte ?',
        choices: [
          {id: 'a', label: 'C’est une mauvaise nouvelle car le pourcentage est négatif.'},
          {
            id: 'b',
            label: 'C’est une évolution très favorable car les pertes du magasin diminuent fortement.',
          },
          {id: 'c', label: 'Le magasin a perdu 18 % de son chiffre d’affaires.'},
          {id: 'd', label: 'Il faut augmenter la casse pour revenir à 0 %.'},
        ],
        correctChoiceId: 'b',
        explanation:
          'La démarque inconnue est un indicateur de perte : lorsqu’elle baisse (−18,00 %), c’est un très bon résultat.',
      },
      {
        id: 's5q2',
        code: 'Q2',
        type: 'mcq',
        context: 'Rayon électroménager — Résultats comparés (2025 → 2026) :',
        contextTable: {
          headers: [
            {label: 'Indicateur', align: 'left'},
            {label: 'Taux d’évolution', align: 'right'},
          ],
          rows: [
            {
              cells: [
                {text: 'Chiffre d’affaires', align: 'left', bold: true},
                {text: '+6,50 %', align: 'right', tone: 'positive', bold: true},
              ],
            },
            {
              cells: [
                {text: 'Quantités vendues', align: 'left', bold: true},
                {text: '−2,00 %', align: 'right', tone: 'negative', bold: true},
              ],
            },
          ],
        },
        prompt: 'Quelle hypothèse explique le mieux cette situation ?',
        choices: [
          {
            id: 'a',
            label: 'Le prix moyen des appareils vendus a augmenté (montée en gamme ou hausse des tarifs).',
          },
          {id: 'b', label: 'Le magasin a bradé tous ses produits à −50 %.'},
          {id: 'c', label: 'Les clients ont acheté deux fois plus d’articles moins chers.'},
          {id: 'd', label: 'Le chiffre d’affaires baisse toujours quand les quantités baissent.'},
        ],
        correctChoiceId: 'a',
        explanation:
          'Si le magasin vend légèrement moins d’articles mais réalise plus de CA, chaque article vendu rapporte en moyenne plus cher.',
      },
      {
        id: 's5q3',
        code: 'Q3',
        type: 'mcq',
        context: 'Tableau de bord des trois familles du magasin :',
        contextTable: {
          headers: [
            {label: 'Famille', align: 'left'},
            {label: 'Évolution CA', align: 'right'},
            {label: 'Évolution Quantités', align: 'right'},
            {label: 'Évolution Retours', align: 'right'},
          ],
          rows: [
            {
              cells: [
                {text: 'Chaussures', align: 'left', bold: true},
                {text: '+12,00 %', align: 'right', tone: 'positive', bold: true},
                {text: '+8,00 %', align: 'right', tone: 'positive', bold: true},
                {text: '−10,00 %', align: 'right', tone: 'negative', bold: true},
              ],
            },
            {
              cells: [
                {text: 'Textiles', align: 'left', bold: true},
                {text: '−9,50 %', align: 'right', tone: 'negative', bold: true},
                {text: '−14,00 %', align: 'right', tone: 'negative', bold: true},
                {text: '+45,00 %', align: 'right', tone: 'positive', bold: true},
              ],
            },
            {
              cells: [
                {text: 'Accessoires', align: 'left', bold: true},
                {text: '+2,00 %', align: 'right', tone: 'positive', bold: true},
                {text: '+1,50 %', align: 'right', tone: 'positive', bold: true},
                {text: '0 %', align: 'right', tone: 'neutral', bold: true},
              ],
            },
          ],
        },
        prompt: 'Quelle famille mérite en priorité l’attention du responsable de rayon ?',
        choices: [
          {id: 'a', label: 'Les Chaussures, car leur taux de retours est négatif.'},
          {id: 'b', label: 'Les Accessoires, car leur taux de retours n’évolue pas.'},
          {
            id: 'c',
            label: 'Les Textiles, car les ventes reculent et les retours augmentent fortement.',
          },
          {id: 'd', label: 'Aucune famille, car les autres rayons compensent.'},
        ],
        correctChoiceId: 'c',
        explanation:
          'La famille Textiles cumule trois signaux d’alerte : CA en baisse (−9,50 %), quantités en baisse (−14,00 %) et retours en forte hausse (+45,00 %).',
      },
      {
        id: 's5q4',
        code: 'Q4',
        type: 'mcq',
        context: 'Bilan des deux rayons bagagerie :',
        contextTable: {
          headers: [
            {label: 'Rayon', align: 'left'},
            {label: 'Évolution des ventes', align: 'right'},
            {label: 'Situation du stock', align: 'center'},
          ],
          rows: [
            {
              cells: [
                {text: 'Sacs à dos', align: 'left', bold: true},
                {text: '+32,00 %', align: 'right', tone: 'positive', bold: true},
                {text: 'Ruptures régulières', align: 'center'},
              ],
            },
            {
              cells: [
                {text: 'Valises rigides', align: 'left', bold: true},
                {text: '−18,00 %', align: 'right', tone: 'negative', bold: true},
                {text: 'Stock élevé', align: 'center'},
              ],
            },
          ],
        },
        prompt: 'Quelle décision commerciale est la plus pertinente ?',
        choices: [
          {id: 'a', label: 'Arrêter les sacs à dos pour ne garder que les valises.'},
          {
            id: 'b',
            label:
              'Réapprovisionner rapidement les sacs à dos et lancer une action promotionnelle ciblée pour écouler les valises.',
          },
          {id: 'c', label: 'Ne rien changer puisque la somme des deux taux semble positive.'},
          {id: 'd', label: 'Augmenter fortement le prix des valises rigides.'},
        ],
        correctChoiceId: 'b',
        explanation:
          'Une analyse commerciale débouche sur des décisions concrètes : sécuriser le stock sur la gamme porteuse (+32 %) et relancer/écouler la gamme en recul (−18 %).',
      },
    ],
  },
];
