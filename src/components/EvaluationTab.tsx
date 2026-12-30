import {useEffect, useMemo, useState} from 'react';
import {jsPDF} from 'jspdf';
import {
  Award,
  Check,
  Download,
  Info,
  Lock,
  RotateCcw,
  X,
} from 'lucide-react';
import {EVAL_CLASS_OPTIONS} from '../data/curriculum';
import {
  EvalContextTable,
  EvalFormulaDisplay,
  EvalStage,
  EvalStageQuestion,
  FormulaStyleId,
} from '../types';
import {generateRandomEvaluationStages} from '../utils/evalGenerator';
import {formatPercentFR, validateRateInput} from '../utils/math';

interface EvaluationTabProps {
  formulaId: FormulaStyleId;
  bestScore: number | null;
  attempts: number;
  onFinishEvaluation: (score: number) => void;
  onLockChange: (locked: boolean) => void;
}

type EvalPhase = 'intro' | 'active' | 'results';

type MasteryKey = 'non' | 'insuffisant' | 'correct' | 'total';

interface MasteryMeta {
  key: MasteryKey;
  label: string;
  badgeClass: string;
  pdfFill: [number, number, number];
  pdfText: [number, number, number];
}

const MASTERY_META: Record<MasteryKey, MasteryMeta> = {
  non: {
    key: 'non',
    label: 'Non maîtrisé',
    badgeClass: 'bg-rose-100 text-rose-700 border border-rose-200',
    pdfFill: [255, 228, 230],
    pdfText: [190, 18, 60],
  },
  insuffisant: {
    key: 'insuffisant',
    label: 'Insuffisamment maîtrisé',
    badgeClass: 'bg-amber-100 text-amber-800 border border-amber-200',
    pdfFill: [254, 243, 199],
    pdfText: [146, 64, 14],
  },
  correct: {
    key: 'correct',
    label: 'Correctement maîtrisé',
    badgeClass: 'bg-emerald-50 text-emerald-700 border border-emerald-300',
    pdfFill: [209, 250, 229],
    pdfText: [4, 120, 87],
  },
  total: {
    key: 'total',
    label: 'Totalement maîtrisé',
    badgeClass: 'bg-emerald-800 text-white border border-emerald-800',
    pdfFill: [6, 95, 70],
    pdfText: [255, 255, 255],
  },
};

function getMasteryForStage(correctCount: number): MasteryMeta {
  if (correctCount >= 4) return MASTERY_META.total;
  if (correctCount === 3) return MASTERY_META.correct;
  if (correctCount === 2) return MASTERY_META.insuffisant;
  return MASTERY_META.non;
}

function getQuestionValidation(q: EvalStageQuestion, answer: string) {
  if (q.type === 'mcq') {
    const ok = answer.trim().length > 0 && answer === q.correctChoiceId;
    return {ok, message: undefined as string | undefined};
  }
  const res = validateRateInput(answer, q.expectedValue ?? 0, q.tolerance ?? 0.08);
  return {ok: res.ok, message: res.message};
}

function getAnswerLabels(q: EvalStageQuestion, rawAnswer: string) {
  if (q.type === 'mcq') {
    const userChoice = q.choices?.find((c) => c.id === rawAnswer);
    const expectedChoice = q.choices?.find((c) => c.id === q.correctChoiceId);
    return {
      userLabel: userChoice ? userChoice.label : 'Sans réponse',
      expectedLabel: expectedChoice ? expectedChoice.label : '',
      userFormula: userChoice?.formula,
      expectedFormula: expectedChoice?.formula,
    };
  }
  const trimmed = rawAnswer.trim();
  const formattedExpected =
    (q.expectedValue ?? 0) === 0
      ? '0 % (ou 0,00 % sans signe)'
      : formatPercentFR(q.expectedValue ?? 0);
  return {
    userLabel: trimmed ? `${trimmed.replace(/%/g, '').trim()} %` : 'Sans réponse',
    expectedLabel: formattedExpected,
    userFormula: undefined as EvalFormulaDisplay | undefined,
    expectedFormula: undefined as EvalFormulaDisplay | undefined,
  };
}

function EvalFormulaFraction({
  formula,
  compact = false,
}: {
  formula: EvalFormulaDisplay;
  compact?: boolean;
}) {
  if (!formula.denominator) {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5 align-middle">
        {formula.prefix && <span className="font-sans">{formula.prefix}</span>}
        <span className="font-mono">{formula.numerator}</span>
        {formula.suffix && <span className="font-mono">{formula.suffix}</span>}
      </span>
    );
  }
  return (
    <span
      className={`inline-flex flex-wrap items-center gap-x-2 gap-y-1 align-middle ${
        compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
      }`}
    >
      {formula.prefix && <span className="font-sans">{formula.prefix}</span>}
      <span className="inline-flex flex-nowrap items-center gap-2 font-mono">
        <span className="inline-flex flex-col items-center leading-tight">
          <span className="border-b-2 border-current px-2 pb-0.5 whitespace-nowrap">
            {formula.numerator}
          </span>
          <span className="px-2 pt-0.5 whitespace-nowrap">{formula.denominator}</span>
        </span>
        {formula.times100 !== false && (
          <span className="whitespace-nowrap font-semibold">× 100</span>
        )}
      </span>
      {formula.suffix && <span className="font-mono whitespace-nowrap">{formula.suffix}</span>}
    </span>
  );
}

function pdfSafe(text: string): string {
  return text
    .replace(/[\u202F\u00A0]/g, ' ')
    .replace(/−/g, '-')
    .replace(/→/g, '->')
    .replace(/€/g, 'EUR')
    .replace(/«\s*/g, '"')
    .replace(/\s*»/g, '"')
    .replace(/[’‘]/g, "'")
    .replace(/œ/g, 'oe')
    .replace(/—/g, '-')
    .replace(/·/g, '|');
}

function formatFrenchDate(date: Date): string {
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function MiniContextTable({
  table,
  compact = false,
}: {
  table: EvalContextTable;
  compact?: boolean;
}) {
  const alignClass = (align?: 'left' | 'center' | 'right') =>
    align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left';

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full border-collapse text-xs sm:text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-100/90 text-slate-700">
            {table.headers.map((header, idx) => (
              <th
                key={`${header.label}-${idx}`}
                className={`${compact ? 'px-3 py-1.5 text-[11px]' : 'px-3.5 py-2 text-xs'} font-bold whitespace-nowrap ${alignClass(header.align)}`}
              >
                {header.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {table.rows.map((row, rowIdx) => (
            <tr
              key={rowIdx}
              className={row.highlight ? 'bg-slate-50 font-semibold border-t border-slate-300' : 'bg-white'}
            >
              {row.cells.map((cell, cellIdx) => {
                const isTonePositive = cell.tone === 'positive';
                const isToneNegative = cell.tone === 'negative';
                const isToneNeutral = cell.tone === 'neutral';
                return (
                  <td
                    key={cellIdx}
                    className={`${compact ? 'px-3 py-1.5' : 'px-3.5 py-2.5'} whitespace-nowrap ${alignClass(cell.align)} ${
                      cell.bold ? 'font-bold' : 'font-medium'
                    } ${
                      isTonePositive || isToneNegative || isToneNeutral
                        ? 'font-mono tabular-nums'
                        : 'text-slate-800'
                    }`}
                  >
                    {isTonePositive ? (
                      <span className="inline-flex items-center rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-emerald-700 font-bold">
                        {cell.text}
                      </span>
                    ) : isToneNegative ? (
                      <span className="inline-flex items-center rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-rose-700 font-bold">
                        {cell.text}
                      </span>
                    ) : isToneNeutral ? (
                      <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-slate-700 font-semibold">
                        {cell.text}
                      </span>
                    ) : (
                      cell.text
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function EvaluationTab({
  formulaId,
  onFinishEvaluation,
  onLockChange,
}: EvaluationTabProps) {
  const [phase, setPhase] = useState<EvalPhase>('intro');
  const [lastName, setLastName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [selectedClass, setSelectedClass] = useState(EVAL_CLASS_OPTIONS[0]);
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [evalDate, setEvalDate] = useState<string>(() => formatFrenchDate(new Date()));
  const [stages, setStages] = useState<EvalStage[]>(() =>
    generateRandomEvaluationStages(formulaId)
  );
  const [subjectCode, setSubjectCode] = useState<string>(() =>
    String(Math.floor(1000 + Math.random() * 9000))
  );

  const isLocked = phase === 'active';

  useEffect(() => {
    onLockChange(isLocked);
  }, [isLocked, onLockChange]);

  useEffect(() => {
    return () => {
      onLockChange(false);
    };
  }, [onLockChange]);

  const canStart = lastName.trim().length > 0 && firstName.trim().length > 0;
  const studentDisplay = `${firstName.trim()} ${lastName.trim().toUpperCase()}`.trim();

  const stageResults = useMemo(() => {
    return stages.map((stage) => {
      const items = stage.questions.map((q) => {
        const raw = answers[q.id] ?? '';
        const validation = getQuestionValidation(q, raw);
        const labels = getAnswerLabels(q, raw);
        return {
          question: q,
          rawAnswer: raw,
          ok: validation.ok,
          validationMessage: validation.message,
          userLabel: labels.userLabel,
          expectedLabel: labels.expectedLabel,
          userFormula: labels.userFormula,
          expectedFormula: labels.expectedFormula,
        };
      });
      const earned = items.filter((item) => item.ok).length;
      return {
        stage,
        items,
        earned,
        total: stage.questions.length,
        mastery: getMasteryForStage(earned),
      };
    });
  }, [answers, stages]);

  const totalScore = stageResults.reduce((acc, s) => acc + s.earned, 0);
  const maxScore = stageResults.reduce((acc, s) => acc + s.total, 0);

  const handleStart = () => {
    if (!canStart) return;
    setStages(generateRandomEvaluationStages(formulaId));
    setSubjectCode(String(Math.floor(1000 + Math.random() * 9000)));
    setAnswers({});
    setActiveStageIdx(0);
    setEvalDate(formatFrenchDate(new Date()));
    setPhase('active');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleNextOrFinish = () => {
    if (activeStageIdx < stages.length - 1) {
      setActiveStageIdx((prev) => prev + 1);
      window.scrollTo({top: 0, behavior: 'smooth'});
    } else {
      setPhase('results');
      onFinishEvaluation(totalScore);
      window.scrollTo({top: 0, behavior: 'smooth'});
    }
  };

  const handleReset = () => {
    setStages(generateRandomEvaluationStages(formulaId));
    setSubjectCode(String(Math.floor(1000 + Math.random() * 9000)));
    setAnswers({});
    setActiveStageIdx(0);
    setPhase('intro');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleExportPdf = () => {
    const doc = new jsPDF({unit: 'mm', format: 'a4'});
    const margin = 14;
    const pageW = 210;
    const pageH = 297;
    const usableW = pageW - margin * 2;
    let y = margin;

    const ensureSpace = (needed: number) => {
      if (y + needed > pageH - 18) {
        doc.addPage();
        y = margin;
      }
    };

    // Header banner
    doc.setFillColor(15, 23, 42);
    doc.roundedRect(margin, y, usableW, 26, 2.5, 2.5, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(
      pdfSafe('Evaluation par competences - Le taux d\'evolution'),
      margin + 6,
      y + 9.5
    );
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(203, 213, 225);
    doc.text(
      pdfSafe(`Eleve : ${studentDisplay} | ${selectedClass} | ${evalDate} | Sujet #${subjectCode}`),
      margin + 6,
      y + 16.5
    );
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(251, 191, 36);
    doc.text(
      pdfSafe(`Note indicative de profil : ${totalScore} / ${maxScore}`),
      margin + 6,
      y + 22.5
    );
    y += 32;

    // Disclaimer
    doc.setTextColor(71, 85, 105);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8.5);
    const disclaimerLines = doc.splitTextToSize(
      pdfSafe(
        'Cette note est donnee uniquement a titre indicatif de profil : dans une evaluation par competences, le niveau de maitrise ci-dessous fait foi.'
      ),
      usableW
    );
    doc.text(disclaimerLines, margin, y);
    y += disclaimerLines.length * 4 + 4;

    // Competency matrix table
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(pdfSafe('Evaluation par competences'), margin, y);
    y += 4;

    const colLabelW = 94;
    const colQW = 11.5;
    const colMasteryW = usableW - colLabelW - colQW * 4;

    // Table header
    doc.setFillColor(15, 23, 42);
    doc.rect(margin, y, usableW, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text(pdfSafe("L'eleve est capable de :"), margin + 3, y + 5.2);
    ['Q1', 'Q2', 'Q3', 'Q4'].forEach((label, idx) => {
      const cx = margin + colLabelW + colQW * idx + colQW / 2;
      doc.text(label, cx, y + 5.2, {align: 'center'});
    });
    doc.text(
      pdfSafe('Niveau de maitrise'),
      margin + colLabelW + colQW * 4 + colMasteryW / 2,
      y + 5.2,
      {align: 'center'}
    );
    y += 8;

    stageResults.forEach((sr, rowIdx) => {
      const rowH = 10.5;
      doc.setFillColor(rowIdx % 2 === 0 ? 255 : 248, rowIdx % 2 === 0 ? 255 : 250, rowIdx % 2 === 0 ? 255 : 252);
      doc.setDrawColor(226, 232, 240);
      doc.rect(margin, y, usableW, rowH, 'FD');

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.8);
      doc.setTextColor(30, 41, 59);
      const labelLines = doc.splitTextToSize(pdfSafe(sr.stage.matrixLabel), colLabelW - 4);
      doc.text(labelLines[0] ?? '', margin + 2.5, y + (labelLines.length > 1 ? 4.3 : 6.4));
      if (labelLines[1]) {
        doc.text(labelLines[1], margin + 2.5, y + 8.1);
      }

      sr.items.forEach((item, qIdx) => {
        const bx = margin + colLabelW + colQW * qIdx + 2.3;
        const by = y + 2.2;
        if (item.ok) {
          doc.setFillColor(209, 250, 229);
          doc.setDrawColor(52, 211, 153);
          doc.setTextColor(4, 120, 87);
        } else {
          doc.setFillColor(255, 228, 230);
          doc.setDrawColor(251, 113, 133);
          doc.setTextColor(190, 18, 60);
        }
        doc.roundedRect(bx, by, 7, 6, 1, 1, 'FD');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.text(item.ok ? 'OK' : 'X', bx + 3.5, by + 4.1, {align: 'center'});
      });

      const m = sr.mastery;
      const mx = margin + colLabelW + colQW * 4 + 2;
      const my = y + 2;
      doc.setFillColor(m.pdfFill[0], m.pdfFill[1], m.pdfFill[2]);
      doc.roundedRect(mx, my, colMasteryW - 4, 6.5, 1.5, 1.5, 'F');
      doc.setTextColor(m.pdfText[0], m.pdfText[1], m.pdfText[2]);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.8);
      doc.text(pdfSafe(m.label), mx + (colMasteryW - 4) / 2, my + 4.3, {align: 'center'});

      y += rowH;
    });

    y += 9;

    // Detailed correction
    ensureSpace(16);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text(pdfSafe('Corrige detaille des 5 etapes'), margin, y);
    y += 6;

    stageResults.forEach((sr) => {
      ensureSpace(32);
      // Dark navy stage banner
      doc.setFillColor(15, 23, 42);
      doc.roundedRect(margin, y, usableW, 13, 2, 2, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(251, 191, 36);
      doc.text(
        pdfSafe(`Etape n°${sr.stage.stageNumber} | Competence evaluee`),
        margin + 4,
        y + 4.8
      );
      doc.setFontSize(10.5);
      doc.setTextColor(255, 255, 255);
      doc.text(pdfSafe(sr.stage.shortTitle), margin + 4, y + 10);

      doc.setDrawColor(100, 116, 139);
      doc.setFillColor(30, 41, 59);
      doc.roundedRect(margin + usableW - 19, y + 3.2, 15, 6.6, 1.2, 1.2, 'FD');
      doc.setFontSize(8.5);
      doc.setTextColor(255, 255, 255);
      doc.text(`${sr.earned} / ${sr.total}`, margin + usableW - 11.5, y + 7.7, {
        align: 'center',
      });
      y += 16;

      sr.items.forEach((item) => {
        const promptLines = doc.splitTextToSize(
          pdfSafe(`${item.question.code}. ${item.question.prompt}`),
          usableW - 30
        );
        const contextLines = item.question.context
          ? doc.splitTextToSize(pdfSafe(`Contexte : ${item.question.context}`), usableW - 8)
          : [];
        const answerText = item.ok
          ? `Votre reponse : ${item.userLabel}  |  Reponse attendue : ${item.expectedLabel}`
          : `Votre reponse : ${item.userLabel}  |  Reponse attendue : ${item.expectedLabel}${
              item.question.type === 'numeric' &&
              item.validationMessage &&
              item.validationMessage !== 'À vérifier'
                ? ` (${item.validationMessage})`
                : ''
            }`;
        const answerLines = doc.splitTextToSize(pdfSafe(answerText), usableW - 8);
        const expLines = doc.splitTextToSize(
          pdfSafe(`Explication : ${item.question.explanation}`),
          usableW - 8
        );

        const tbl = item.question.contextTable;
        const tblHeaderH = tbl ? 5.2 : 0;
        const tblRowH = 5.4;
        const tblH = tbl ? tblHeaderH + tbl.rows.length * tblRowH + 2.2 : 0;

        const cardH =
          6 +
          promptLines.length * 3.8 +
          contextLines.length * 3.4 +
          tblH +
          answerLines.length * 3.6 +
          expLines.length * 3.4 +
          3;

        ensureSpace(cardH + 3);

        if (item.ok) {
          doc.setFillColor(236, 253, 245);
          doc.setDrawColor(167, 243, 208);
        } else {
          doc.setFillColor(255, 241, 242);
          doc.setDrawColor(254, 205, 211);
        }
        doc.roundedRect(margin, y, usableW, cardH, 1.5, 1.5, 'FD');

        let cy = y + 4.8;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.2);
        doc.setTextColor(15, 23, 42);
        doc.text(promptLines, margin + 3.5, cy);

        doc.setFontSize(7.5);
        doc.setTextColor(item.ok ? 4 : 190, item.ok ? 120 : 18, item.ok ? 87 : 60);
        doc.text(
          pdfSafe(item.ok ? 'Correct (+1 pt)' : 'A revoir (0 pt)'),
          margin + usableW - 3.5,
          cy,
          {align: 'right'}
        );
        cy += promptLines.length * 3.8 + 0.6;

        if (contextLines.length > 0) {
          doc.setFont('helvetica', 'italic');
          doc.setFontSize(7.3);
          doc.setTextColor(71, 85, 105);
          doc.text(contextLines, margin + 3.5, cy);
          cy += contextLines.length * 3.4 + 0.8;
        }

        if (tbl) {
          const tableX = margin + 3.5;
          const tableW = usableW - 7;
          const colCount = tbl.headers.length;
          const firstColW = colCount === 2 ? tableW * 0.62 : colCount === 3 ? tableW * 0.44 : tableW * 0.28;
          const otherColW = (tableW - firstColW) / Math.max(1, colCount - 1);
          const getColX = (idx: number) =>
            idx === 0 ? tableX : tableX + firstColW + (idx - 1) * otherColW;
          const getColW = (idx: number) => (idx === 0 ? firstColW : otherColW);

          // Header row
          doc.setFillColor(241, 245, 249);
          doc.setDrawColor(203, 213, 225);
          doc.rect(tableX, cy - 2.6, tableW, tblHeaderH, 'FD');
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(6.8);
          doc.setTextColor(51, 65, 85);
          tbl.headers.forEach((h, idx) => {
            const cx = getColX(idx);
            const cw = getColW(idx);
            if (h.align === 'right') {
              doc.text(pdfSafe(h.label), cx + cw - 2, cy + 0.9, {align: 'right'});
            } else if (h.align === 'center') {
              doc.text(pdfSafe(h.label), cx + cw / 2, cy + 0.9, {align: 'center'});
            } else {
              doc.text(pdfSafe(h.label), cx + 2, cy + 0.9);
            }
          });
          cy += tblHeaderH;

          // Data rows
          tbl.rows.forEach((row) => {
            doc.setFillColor(row.highlight ? 248 : 255, row.highlight ? 250 : 255, row.highlight ? 252 : 255);
            doc.setDrawColor(226, 232, 240);
            doc.rect(tableX, cy - 2.6, tableW, tblRowH, 'FD');

            row.cells.forEach((cell, idx) => {
              const cx = getColX(idx);
              const cw = getColW(idx);
              if (cell.tone === 'positive') {
                doc.setFillColor(236, 253, 245);
                doc.rect(cx + 0.5, cy - 2.2, cw - 1, tblRowH - 0.8, 'F');
                doc.setTextColor(4, 120, 87);
              } else if (cell.tone === 'negative') {
                doc.setFillColor(255, 241, 242);
                doc.rect(cx + 0.5, cy - 2.2, cw - 1, tblRowH - 0.8, 'F');
                doc.setTextColor(190, 18, 60);
              } else {
                doc.setTextColor(30, 41, 59);
              }
              doc.setFont('helvetica', cell.bold || cell.tone ? 'bold' : 'normal');
              doc.setFontSize(6.9);
              if (cell.align === 'right') {
                doc.text(pdfSafe(cell.text), cx + cw - 2, cy + 1, {align: 'right'});
              } else if (cell.align === 'center') {
                doc.text(pdfSafe(cell.text), cx + cw / 2, cy + 1, {align: 'center'});
              } else {
                doc.text(pdfSafe(cell.text), cx + 2, cy + 1);
              }
            });
            cy += tblRowH;
          });
          cy += 1.6;
        }

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.6);
        doc.setTextColor(30, 41, 59);
        doc.text(answerLines, margin + 3.5, cy);
        cy += answerLines.length * 3.6 + 0.6;

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.2);
        doc.setTextColor(71, 85, 105);
        doc.text(expLines, margin + 3.5, cy);

        y += cardH + 2.8;
      });

      y += 3.5;
    });

    // Page footers
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(148, 163, 184);
      doc.text(
        pdfSafe(`Evaluation par competences - Le taux d'evolution | ${studentDisplay}`),
        margin,
        pageH - 9
      );
      doc.text(`Page ${i} / ${totalPages}`, pageW - margin, pageH - 9, {align: 'right'});
    }

    const safeFileName = `evaluation-taux-evolution-${lastName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'eleve'}-sujet-${subjectCode}.pdf`;
    doc.save(safeFileName);
  };

  // ==================== PHASE 1: INTRO / IDENTIFICATION ====================
  if (phase === 'intro') {
    return (
      <div className="py-4 sm:py-8">
        <section className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white px-6 sm:px-14 py-10 sm:py-12 shadow-xs">
          <div className="text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
              <Award className="h-7 w-7" />
            </div>

            <h2
              className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight"
              style={{textWrap: 'balance'}}
            >
              Évaluation sur le taux d’évolution
            </h2>

            <p className="mx-auto max-w-xl text-sm sm:text-base text-slate-600 leading-relaxed">
              « Enchaîne 5 cas concrets pour situer ton niveau et obtenir ton bilan par compétences
              à la fin. »
            </p>
          </div>

          <div className="mt-8 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="eval-lastname"
                  className="block text-sm font-bold text-slate-800"
                >
                  Nom de l’élève :
                </label>
                <input
                  id="eval-lastname"
                  type="text"
                  placeholder="Ex : Dubois"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#4f46e5] focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="eval-firstname"
                  className="block text-sm font-bold text-slate-800"
                >
                  Prénom de l’élève :
                </label>
                <input
                  id="eval-firstname"
                  type="text"
                  placeholder="Ex : Thomas"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#4f46e5] focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="eval-class"
                className="block text-sm font-bold text-slate-800"
              >
                Classe / Section :
              </label>
              <select
                id="eval-class"
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:border-[#4f46e5] focus:outline-none focus:ring-2 focus:ring-indigo-100"
              >
                {EVAL_CLASS_OPTIONS.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              disabled={!canStart}
              onClick={handleStart}
              className={`mt-2 w-full rounded-xl px-6 py-3.5 text-sm sm:text-base font-bold transition-colors ${
                canStart
                  ? 'bg-[#4f46e5] text-white hover:bg-[#4338ca] cursor-pointer shadow-xs'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              Commencer l’évaluation
            </button>

            <p className="text-center text-xs text-slate-500 flex items-center justify-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-slate-400" />
              Pendant l’évaluation, aucune aide n’est affichée et l’accès aux autres onglets est
              verrouillé jusqu’à la fin du test.
            </p>
          </div>
        </section>
      </div>
    );
  }

  // ==================== PHASE 2: ACTIVE LOCKED EVALUATION ====================
  if (phase === 'active') {
    const stage = stages[activeStageIdx];
    const stageAnsweredCount = stage.questions.filter(
      (q) => (answers[q.id] ?? '').trim().length > 0
    ).length;
    const stageComplete = stageAnsweredCount === stage.questions.length;
    const isLastStage = activeStageIdx === stages.length - 1;
    const hasNumericQuestions = stage.questions.some((q) => q.type === 'numeric');

    return (
      <div className="space-y-5">
        {/* Progress & Lock Banner */}
        <section className="rounded-2xl border border-slate-200 bg-white px-5 py-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-slate-900">
                {studentDisplay}{' '}
                <span className="font-normal text-slate-500">({selectedClass})</span>
              </p>
              <p className="text-xs text-slate-500">
                Étape {stage.stageNumber} sur {stages.length} · Sujet #{subjectCode} · Sans aide
                ni retour en arrière
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <Lock className="h-3.5 w-3.5" />
              Mode évaluation — navigation verrouillée
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {stages.map((st, idx) => {
              const done = idx < activeStageIdx;
              const current = idx === activeStageIdx;
              return (
                <div key={st.id} className="space-y-1">
                  <div
                    className={`h-2 rounded-full transition-colors ${
                      done
                        ? 'bg-emerald-500'
                        : current
                          ? 'bg-[#4f46e5]'
                          : 'bg-slate-200'
                    }`}
                  />
                  <div
                    className={`text-[11px] font-semibold text-center ${
                      current ? 'text-[#4f46e5]' : done ? 'text-emerald-700' : 'text-slate-400'
                    }`}
                  >
                    Étape {st.stageNumber}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Active Stage Card */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0f172a] px-6 py-5 text-white">
            <div className="space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Étape n°{stage.stageNumber} · Compétence évaluée
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold">{stage.shortTitle}</h2>
            </div>
            <span className="rounded-lg border border-slate-600 bg-slate-800 px-3.5 py-1.5 font-mono text-sm font-bold text-white tabular-nums">
              {stageAnsweredCount} / {stage.questions.length}
            </span>
          </div>

          <div className="p-5 sm:p-7 space-y-5">
            {hasNumericQuestions && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs sm:text-sm text-slate-700">
                <span className="font-bold text-slate-900">Consigne de saisie :</span> arrondissez
                vos taux à <strong>2 décimales</strong> et indiquez obligatoirement le signe{' '}
                <strong className="text-emerald-700 text-base leading-none">+</strong> pour une
                hausse, <strong className="text-rose-700 text-base leading-none">−</strong> pour une
                baisse, et <strong>aucun signe</strong> si le résultat est égal à 0.
              </div>
            )}

            <div className="space-y-4">
              {stage.questions.map((q) => {
                const value = answers[q.id] ?? '';
                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-3"
                  >
                    {(q.context || q.contextTable) && (
                      <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
                        {q.context && (
                          <p className="text-xs sm:text-sm font-semibold text-slate-700 leading-relaxed">
                            {q.context}
                          </p>
                        )}
                        {q.contextTable && <MiniContextTable table={q.contextTable} />}
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <h3 className="text-sm sm:text-base font-bold text-slate-900">
                        <span className="mr-2 font-mono text-[#4f46e5]">{q.code}.</span>
                        {q.prompt}
                      </h3>
                      {q.formulaFormatLabel && (
                        <p className="inline-flex items-center rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                          {q.formulaFormatLabel}
                        </p>
                      )}
                    </div>

                    {q.type === 'numeric' ? (
                      <div className="flex items-center gap-2.5 pt-1">
                        <input
                          type="text"
                          inputMode="decimal"
                          placeholder="Votre taux (ex : 12,50)"
                          value={value}
                          onChange={(e) =>
                            setAnswers((prev) => ({...prev, [q.id]: e.target.value}))
                          }
                          className="w-52 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-right font-mono text-base tabular-nums text-slate-900 focus:border-[#4f46e5] focus:outline-none focus:ring-2 focus:ring-indigo-100"
                        />
                        <span className="text-sm font-bold text-slate-600">{q.unit ?? '%'}</span>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 auto-rows-fr gap-2 pt-1">
                        {q.choices?.map((choice) => {
                          const selected = value === choice.id;
                          return (
                            <button
                              key={choice.id}
                              type="button"
                              onClick={() =>
                                setAnswers((prev) => ({...prev, [q.id]: choice.id}))
                              }
                              className={`w-full h-full min-h-[4.5rem] flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors cursor-pointer ${
                                selected
                                  ? 'border-[#4f46e5] bg-indigo-50/70 font-semibold text-indigo-950'
                                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              <span className="font-mono font-bold uppercase text-slate-500 shrink-0">
                                {choice.id}.
                              </span>
                              {choice.formula ? (
                                <EvalFormulaFraction formula={choice.formula} />
                              ) : (
                                <span>{choice.label}</span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100 pt-5">
              <p className="text-xs sm:text-sm text-slate-500">
                {stageComplete
                  ? 'Toutes les réponses de cette étape sont saisies.'
                  : `Répondez encore à ${stage.questions.length - stageAnsweredCount} question${
                      stage.questions.length - stageAnsweredCount > 1 ? 's' : ''
                    } pour valider cette étape.`}
              </p>

              <button
                type="button"
                disabled={!stageComplete}
                onClick={handleNextOrFinish}
                className={`rounded-xl px-6 py-3 text-sm font-bold transition-colors ${
                  stageComplete
                    ? isLastStage
                      ? 'bg-emerald-700 text-white hover:bg-emerald-800 cursor-pointer shadow-xs'
                      : 'bg-[#4f46e5] text-white hover:bg-[#4338ca] cursor-pointer shadow-xs'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                {isLastStage
                  ? 'Terminer et voir mes résultats'
                  : 'Valider et passer à l’étape suivante →'}
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // ==================== PHASE 3: RESULTS & DETAILED CORRECTION ====================
  const scoreTone =
    totalScore >= 16
      ? {box: 'border-emerald-700 text-emerald-800', msg: 'Excellente maîtrise de l’ensemble des compétences attendues sur le taux d’évolution. Bravo !'}
      : totalScore >= 12
        ? {box: 'border-emerald-500 text-emerald-700', msg: 'Bon niveau global. Quelques points de précision sont à consolider grâce au corrigé ci-dessous.'}
        : totalScore >= 8
          ? {box: 'border-amber-400 text-amber-700', msg: 'Maîtrise encore fragile. Relisez attentivement le corrigé et reprenez les exercices ciblés.'}
          : {box: 'border-rose-400 text-rose-600', msg: 'Des difficultés persistent. Consultez le corrigé détaillé ci-dessous et reprenez le simulateur et les exercices.'};

  return (
    <div className="space-y-8">
      {/* Main Results Summary Card */}
      <section className="rounded-3xl border border-slate-200 bg-white px-5 sm:px-10 py-10 shadow-xs space-y-8">
        <div className="text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-amber-200 bg-amber-50 text-amber-500">
            <Award className="h-7 w-7" />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              Résultats de l’évaluation
            </h2>
            <p className="text-sm text-slate-600">
              {studentDisplay} ({selectedClass}) — {evalDate} · Sujet #{subjectCode}
            </p>
          </div>

          <div className="pt-2 space-y-2">
            <p className="text-xs font-semibold text-slate-500">Note indicative de profil</p>
            <div
              className={`mx-auto inline-flex items-baseline gap-2 rounded-2xl border-2 bg-white px-8 py-3 font-mono text-4xl font-extrabold tabular-nums ${scoreTone.box}`}
            >
              <span>{totalScore}</span>
              <span className="text-3xl">/</span>
              <span>{maxScore}</span>
            </div>
            <p className="mx-auto max-w-lg text-xs text-slate-500 leading-relaxed pt-1">
              Cette note est donnée uniquement à titre indicatif de profil : dans une évaluation
              par compétences, le niveau de maîtrise ci-dessous fait foi.
            </p>
            <p className="mx-auto max-w-xl text-sm font-semibold text-slate-800 pt-1">
              {scoreTone.msg}
            </p>
          </div>
        </div>

        {/* Competency Mastery Matrix */}
        <div className="space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <h3 className="text-base font-extrabold text-slate-900">
              Évaluation par compétences
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              {(['non', 'insuffisant', 'correct', 'total'] as MasteryKey[]).map((key) => (
                <span
                  key={key}
                  className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${MASTERY_META[key].badgeClass}`}
                >
                  {MASTERY_META[key].label}
                </span>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full min-w-[680px] border-collapse">
              <thead>
                <tr className="bg-[#0f172a] text-white text-xs sm:text-sm">
                  <th className="px-5 py-3.5 text-left font-bold">L’élève est capable de :</th>
                  <th className="w-16 px-2 py-3.5 text-center font-bold">Q1</th>
                  <th className="w-16 px-2 py-3.5 text-center font-bold">Q2</th>
                  <th className="w-16 px-2 py-3.5 text-center font-bold">Q3</th>
                  <th className="w-16 px-2 py-3.5 text-center font-bold">Q4</th>
                  <th className="w-52 px-4 py-3.5 text-center font-bold">Niveau de maîtrise</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {stageResults.map((sr) => (
                  <tr key={sr.stage.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4 text-sm font-semibold text-slate-800">
                      {sr.stage.matrixLabel}
                    </td>
                    {sr.items.map((item) => (
                      <td key={item.question.id} className="px-2 py-4 text-center">
                        <span
                          className={`mx-auto inline-flex h-8 w-8 items-center justify-center rounded-lg border ${
                            item.ok
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-600'
                              : 'border-rose-300 bg-rose-50 text-rose-500'
                          }`}
                          title={item.ok ? 'Réponse correcte' : 'Réponse à revoir'}
                        >
                          {item.ok ? (
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-emerald-500">
                              <Check className="h-3 w-3 stroke-[2.75]" />
                            </span>
                          ) : (
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-rose-400">
                              <X className="h-3 w-3 stroke-[2.75]" />
                            </span>
                          )}
                        </span>
                      </td>
                    ))}
                    <td className="px-4 py-4 text-center">
                      <span
                        className={`inline-flex items-center justify-center rounded-full px-3.5 py-1 text-xs font-bold whitespace-nowrap ${sr.mastery.badgeClass}`}
                      >
                        {sr.mastery.label}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex items-center gap-2 rounded-xl bg-[#4f46e5] px-6 py-3 text-sm font-bold text-white hover:bg-[#4338ca] transition-colors cursor-pointer shadow-xs"
          >
            <Download className="h-4 w-4" />
            Télécharger l’évaluation et le corrigé (PDF)
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-slate-950 hover:bg-amber-500 transition-colors cursor-pointer shadow-xs"
          >
            <RotateCcw className="h-4 w-4" />
            Nouvelle évaluation
          </button>
        </div>
      </section>

      {/* Detailed Correction of the 5 Stages */}
      <section className="space-y-6">
        <h3 className="text-2xl font-extrabold text-slate-900">
          Corrigé détaillé des 5 étapes
        </h3>

        {stageResults.map((sr) => (
          <div
            key={sr.stage.id}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0f172a] px-6 py-5 text-white">
              <div className="space-y-1">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  Étape n°{sr.stage.stageNumber} · Compétence évaluée
                </div>
                <h4 className="text-xl font-extrabold">{sr.stage.shortTitle}</h4>
              </div>
              <span className="rounded-lg border border-slate-600 bg-slate-800 px-3.5 py-1.5 font-mono text-sm font-bold tabular-nums">
                {sr.earned} / {sr.total}
              </span>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <p className="text-xs sm:text-sm text-slate-600">{sr.stage.description}</p>

              <div className="space-y-3">
                {sr.items.map((item) => (
                  <div
                    key={item.question.id}
                    className={`rounded-xl border px-4 sm:px-5 py-4 space-y-2 ${
                      item.ok
                        ? 'border-emerald-200 bg-emerald-50/70'
                        : 'border-rose-200 bg-rose-50/70'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <p className="text-sm font-bold text-slate-900">
                        {item.question.code}. {item.question.prompt}
                      </p>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-bold whitespace-nowrap shrink-0 ${
                          item.ok ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {item.ok ? (
                          <>
                            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-emerald-600">
                              <Check className="h-2.5 w-2.5 stroke-[3]" />
                            </span>
                            Correct (+1 pt)
                          </>
                        ) : (
                          <>
                            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-rose-600">
                              <X className="h-2.5 w-2.5 stroke-[3]" />
                            </span>
                            À revoir (0 pt)
                          </>
                        )}
                      </span>
                    </div>

                    {(item.question.context || item.question.contextTable) && (
                      <div className="space-y-2 pt-0.5">
                        {item.question.context && (
                          <p className="text-xs text-slate-600 font-medium">{item.question.context}</p>
                        )}
                        {item.question.contextTable && (
                          <MiniContextTable table={item.question.contextTable} compact />
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs sm:text-sm text-slate-800">
                      <span className="inline-flex items-center gap-1.5">
                        <strong>Votre réponse :</strong>
                        {item.userFormula ? (
                          <EvalFormulaFraction formula={item.userFormula} compact />
                        ) : (
                          <span>{item.userLabel}</span>
                        )}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="inline-flex items-center gap-1.5">
                        <strong>Réponse attendue :</strong>
                        {item.expectedFormula ? (
                          <EvalFormulaFraction formula={item.expectedFormula} compact />
                        ) : (
                          <span>{item.expectedLabel}</span>
                        )}
                      </span>
                      {!item.ok &&
                        item.question.type === 'numeric' &&
                        item.validationMessage &&
                        item.validationMessage !== 'À vérifier' && (
                          <span className="text-xs font-semibold text-rose-700">
                            ({item.validationMessage})
                          </span>
                        )}
                    </div>

                    <p className="flex items-start gap-1.5 text-xs text-slate-600 pt-0.5 leading-relaxed">
                      <Info className="h-3.5 w-3.5 mt-0.5 shrink-0 text-slate-500" />
                      <span>{item.question.explanation}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
