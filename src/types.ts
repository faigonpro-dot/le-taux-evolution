export type TabId = 'cours' | 'simulateur' | 'exercices' | 'cas' | 'evaluation';

export type FormulaStyleId = 'nn1' | 'avant_apres' | 'debut_fin';

export interface FormulaStyle {
  id: FormulaStyleId;
  shortLabel: string;
  title: string;
  newLabel: string;
  oldLabel: string;
  newDesc: string;
  oldDesc: string;
  usageNote: string;
}

export type IndicatorKind =
  | 'ca'
  | 'quantites'
  | 'marge'
  | 'panier'
  | 'retours';

export interface SimulatorPreset {
  id: string;
  label: string;
  sector: string;
  indicator: IndicatorKind;
  unit: string;
  periodLabel: string;
  oldPeriod: string;
  newPeriod: string;
  oldValue: number;
  newValue: number;
  context: string;
  productB?: {
    name: string;
    oldValue: number;
    newValue: number;
  };
  productAName?: string;
}

export interface CourseToyRow {
  id: string;
  product: string;
  val2019: number;
  val2020: number;
  isTotal?: boolean;
  pdfNote?: string;
  comment: string;
}

export interface PdfEvolutionRow {
  id: string;
  product: string;
  val2018: number;
  val2019: number;
  isTotal?: boolean;
}

export interface PdfShareRow {
  id: string;
  label: string;
  value: number;
  isTotal?: boolean;
}

export interface SituationExercise {
  id: string;
  title: string;
  sector: string;
  period: string;
  indicator: string;
  unit: string;
  isInverted?: boolean;
  oldLabel: string;
  newLabel: string;
  oldValue: number;
  newValue: number;
  context: string;
  hint: string;
  commentChoices: {
    id: string;
    text: string;
    isCorrect: boolean;
    feedback: string;
  }[];
  modelAction: string;
}

export interface CaseFamilyRow {
  id: string;
  family: string;
  ca2025: number;
  ca2026: number;
  qty2025: number;
  qty2026: number;
  returnRate2025: number;
  returnRate2026: number;
  isTotal?: boolean;
  note: string;
}

export type EvalCompetency = 'calcul' | 'methode' | 'analyse' | 'decision';

export interface EvalQuestion {
  id: string;
  competency: EvalCompetency;
  points: number;
  type: 'numeric' | 'mcq';
  context: string;
  prompt: string;
  hint?: string;
  unit?: string;
  expectedValue?: number;
  tolerance?: number;
  choices?: {
    id: string;
    label: string;
  }[];
  correctChoiceId?: string;
  explanation: string;
  formulaSteps?: {
    oldValue: number;
    newValue: number;
    unit?: string;
  };
}

export interface EvalTableCell {
  text: string;
  align?: 'left' | 'center' | 'right';
  tone?: 'positive' | 'negative' | 'neutral';
  bold?: boolean;
}

export interface EvalContextTable {
  headers: {
    label: string;
    align?: 'left' | 'center' | 'right';
  }[];
  rows: {
    cells: EvalTableCell[];
    highlight?: boolean;
  }[];
}

export interface EvalFormulaDisplay {
  prefix?: string;
  numerator: string;
  denominator?: string;
  times100?: boolean;
  suffix?: string;
}

export interface EvalStageQuestion {
  id: string;
  code: string;
  type: 'numeric' | 'mcq';
  context?: string;
  contextTable?: EvalContextTable;
  prompt: string;
  formulaFormatLabel?: string;
  unit?: string;
  expectedValue?: number;
  tolerance?: number;
  choices?: {
    id: string;
    label: string;
    formula?: EvalFormulaDisplay;
  }[];
  correctChoiceId?: string;
  explanation: string;
}

export interface EvalStage {
  id: string;
  stageNumber: number;
  matrixLabel: string;
  shortTitle: string;
  description: string;
  questions: EvalStageQuestion[];
}

export interface StudentProgress {
  completedExercises: string[];
  caseCompletedSteps: number[];
  bestEvalScore: number | null;
  lastEvalDate: string | null;
  evalAttempts: number;
}
