import {IndicatorKind} from '../types';

export function computeEvolutionRate(oldVal: number, newVal: number): number | null {
  if (!Number.isFinite(oldVal) || !Number.isFinite(newVal) || oldVal === 0) {
    return null;
  }
  return ((newVal - oldVal) / oldVal) * 100;
}

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatNumberFR(value: number, decimals = 0): string {
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatCurrencyFR(value: number, decimals = 0): string {
  return `${formatNumberFR(value, decimals)} €`;
}

export function formatPercentFR(value: number, showPlus = true, decimals = 2): string {
  const rounded = round2(value);
  const abs = Math.abs(rounded);
  const formatted = formatNumberFR(abs, decimals);
  if (rounded > 0) return `${showPlus ? '+' : ''}${formatted} %`;
  if (rounded < 0) return `−${formatted} %`;
  return `${formatted} %`;
}

export function parseFrenchNumber(input: string): number | null {
  const cleaned = input
    .trim()
    .replace(/\s+/g, '')
    .replace(/%/g, '')
    .replace(/€/g, '')
    .replace(/−/g, '-')
    .replace(',', '.');
  if (!cleaned || cleaned === '-' || cleaned === '+') return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

export function isClose(actual: number | null, expected: number, tolerance = 0.08): boolean {
  if (actual === null) return false;
  return Math.abs(actual - expected) <= tolerance;
}

export type RateValidationReason =
  | 'ok'
  | 'empty'
  | 'invalid'
  | 'missing_plus'
  | 'missing_minus'
  | 'unexpected_sign_zero'
  | 'wrong_value';

export interface RateValidationResult {
  ok: boolean;
  reason: RateValidationReason;
  message?: string;
}

export function validateRateInput(
  input: string,
  expected: number,
  tolerance = 0.08
): RateValidationResult {
  const trimmed = input.trim().replace(/\s+/g, '').replace(/%/g, '');
  if (!trimmed) {
    return {ok: false, reason: 'empty', message: 'Saisissez un taux'};
  }

  const parsed = parseFrenchNumber(input);
  if (parsed === null) {
    return {ok: false, reason: 'invalid', message: 'Nombre invalide'};
  }

  const expectedRounded = round2(expected);
  const hasPlus = trimmed.startsWith('+');
  const hasMinus = trimmed.startsWith('-') || trimmed.startsWith('−');
  const valueMatches = Math.abs(parsed - expected) <= tolerance;

  if (expectedRounded > 0 && !hasPlus) {
    return {
      ok: false,
      reason: 'missing_plus',
      message: valueMatches
        ? 'Signe « + » obligatoire pour une hausse'
        : 'À vérifier (signe « + » obligatoire)',
    };
  }

  if (expectedRounded < 0 && !hasMinus) {
    return {
      ok: false,
      reason: 'missing_minus',
      message: valueMatches
        ? 'Signe « − » obligatoire pour une baisse'
        : 'À vérifier (signe « − » obligatoire)',
    };
  }

  if (expectedRounded === 0 && (hasPlus || hasMinus)) {
    return {
      ok: false,
      reason: 'unexpected_sign_zero',
      message: 'Aucun signe (+ ou −) pour un résultat égal à 0',
    };
  }

  if (!valueMatches) {
    return {
      ok: false,
      reason: 'wrong_value',
      message: 'À vérifier',
    };
  }

  return {ok: true, reason: 'ok'};
}

export function formatRateInputValue(value: number, decimals = 2): string {
  const rounded = round2(value);
  const formatted = Math.abs(rounded).toFixed(decimals).replace('.', ',');
  if (rounded > 0) return `+${formatted}`;
  if (rounded < 0) return `−${formatted}`;
  return formatted;
}

export interface RateQualification {
  label: string;
  polarityLabel: string;
  tone: 'positive' | 'negative' | 'neutral';
  verbPhrase: string;
  recommendation: string;
}

export function qualifyEvolution(
  rate: number,
  indicator: IndicatorKind
): RateQualification {
  const isInverted = indicator === 'retours';
  const rounded = round2(rate);
  const abs = Math.abs(rounded);

  const indicatorLabelMap: Record<IndicatorKind, string> = {
    ca: "le chiffre d'affaires",
    quantites: 'les quantités vendues',
    marge: 'la marge brute',
    panier: 'le panier moyen',
    retours: 'le taux de retours / casse',
  };

  const indicatorName = indicatorLabelMap[indicator];

  if (abs < 0.5) {
    return {
      label: 'Quasi-stabilité',
      polarityLabel: 'STABLE',
      tone: 'neutral',
      verbPhrase: `${indicatorName} est resté quasiment stable`,
      recommendation:
        'Surveillez l’évolution sur la prochaine période et cherchez un levier de différenciation (mise en avant, conseil client, assortiment).',
    };
  }

  const isUp = rounded > 0;
  const isFavorable = isInverted ? !isUp : isUp;

  let label = '';
  let strengthVerb = '';

  if (abs < 5) {
    label = isUp ? 'Légère hausse' : 'Léger recul';
    strengthVerb = isUp ? 'a légèrement progressé' : 'a légèrement reculé';
  } else if (abs < 15) {
    label = isUp ? 'Hausse notable' : 'Baisse sensible';
    strengthVerb = isUp ? 'a nettement progressé' : 'a sensiblement diminué';
  } else {
    label = isUp ? 'Forte hausse' : 'Forte baisse';
    strengthVerb = isUp ? 'a fortement progressé' : 'a fortement chuté';
  }

  const polarityLabel = isFavorable ? 'FAVORABLE' : 'VIGILANCE';

  let recommendation = '';
  if (isInverted) {
    recommendation = isFavorable
      ? 'Bonne maîtrise opérationnelle : maintenez les contrôles qualité, le conseil en amont et l’étiquetage clair des produits.'
      : 'Alerte qualité ou stock : identifiez les références les plus touchées, vérifiez les conditions de stockage, de livraison ou d’information client.';
  } else if (isFavorable) {
    recommendation =
      abs >= 15
        ? 'Dynamique très porteuse : sécurisez les stocks pour éviter les ruptures, valorisez cette famille en zone chaude et capitalisez sur les ventes complémentaires.'
        : 'Progression encourageante : analysez ce qui a fonctionné (animation, saisonnalité, prix, conseil) afin de reproduire cette réussite sur d’autres gammes.';
  } else {
    recommendation =
      abs >= 15
        ? 'Situation critique nécessitant un plan d’action rapide : vérifiez l’attractivité du prix, l’emplacement en rayon, la concurrence et l’état du stock avant de décider d’une promotion ou d’un réassort.'
        : 'Tendance à redresser : observez l’évolution des quantités et de la fréquentation, puis testez une action ciblée (mise en avant, vente additionnelle, offre découverte).';
  }

  return {
    label,
    polarityLabel,
    tone: isFavorable ? 'positive' : 'negative',
    verbPhrase: `${indicatorName} ${strengthVerb}`,
    recommendation,
  };
}
