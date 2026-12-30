import {useState} from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Lock,
  Shuffle,
  XCircle,
} from 'lucide-react';
import {jsPDF} from 'jspdf';
import {FORMULA_STYLES} from '../data/curriculum';
import {FormulaStyleId} from '../types';
import {
  CaseDiagQuestion,
  CaseStudyScenario,
  generateRandomCaseStudy,
  getInitialCaseStudy,
} from '../utils/caseStudyGenerator';
import {
  computeEvolutionRate,
  formatCurrencyFR,
  formatNumberFR,
  formatPercentFR,
  validateRateInput,
} from '../utils/math';
import {FormulaDisplay} from './FormulaDisplay';

interface CaseStudyTabProps {
  formulaId: FormulaStyleId;
  completedSteps: number[];
  onCompleteStep: (step: number) => void;
}

const pdfSafe = (text: string): string =>
  text
    .replace(/[\u202F\u00A0]/g, ' ')
    .replace(/−/g, '-')
    .replace(/→/g, '->')
    .replace(/€/g, 'EUR')
    .replace(/«\s*/g, '"')
    .replace(/\s*»/g, '"')
    .replace(/[’‘]/g, "'")
    .replace(/œ/g, 'oe')
    .replace(/—/g, '-');

export function CaseStudyTab({formulaId, onCompleteStep}: CaseStudyTabProps) {
  const activeStyle = FORMULA_STYLES.find((f) => f.id === formulaId) ?? FORMULA_STYLES[0];
  const [scenario, setScenario] = useState<CaseStudyScenario>(() => getInitialCaseStudy());
  const [step, setStep] = useState<number>(1);
  const [localCompletedSteps, setLocalCompletedSteps] = useState<number[]>([]);

  // Step 1: CA evolution inputs
  const [caInputs, setCaInputs] = useState<Record<string, string>>({});
  const [caChecked, setCaChecked] = useState(false);

  // Step 2: Qty evolution inputs
  const [qtyInputs, setQtyInputs] = useState<Record<string, string>>({});
  const [qtyChecked, setQtyChecked] = useState(false);

  // Step 3: Progressive 4-question Diagnostic
  const [diagIndex, setDiagIndex] = useState(0);
  const [diagAnswers, setDiagAnswers] = useState<Record<string, string>>({});
  const [diagCheckedMap, setDiagCheckedMap] = useState<Record<string, boolean>>({});

  // Step 4: Manager memo + self-check + PDF export
  const [studentName, setStudentName] = useState('');
  const [studentClass, setStudentClass] = useState('');
  const [memoText, setMemoText] = useState('');
  const [selfChecks, setSelfChecks] = useState<Record<string, boolean>>({});
  const [showModelMemo, setShowModelMemo] = useState(false);
  const [memoValidated, setMemoValidated] = useState(false);

  const markLocalComplete = (n: number) => {
    setLocalCompletedSteps((prev) => (prev.includes(n) ? prev : [...prev, n]));
    onCompleteStep(n);
  };

  const handleNewScenario = () => {
    setScenario((prev) => generateRandomCaseStudy(prev.companyName));
    setStep(1);
    setLocalCompletedSteps([]);
    setCaInputs({});
    setCaChecked(false);
    setQtyInputs({});
    setQtyChecked(false);
    setDiagIndex(0);
    setDiagAnswers({});
    setDiagCheckedMap({});
    setMemoText('');
    setSelfChecks({});
    setShowModelMemo(false);
    setMemoValidated(false);
  };

  const caReady = caChecked || localCompletedSteps.includes(1);
  const qtyReady = qtyChecked || localCompletedSteps.includes(2);
  const step4Validated = memoValidated || localCompletedSteps.includes(4);

  const checkStep1 = () => {
    setCaChecked(true);
    const allOk = scenario.rows.every((row) =>
      validateRateInput(
        caInputs[row.id] ?? '',
        computeEvolutionRate(row.ca2025, row.ca2026) ?? 0,
        0.08
      ).ok
    );
    if (allOk) markLocalComplete(1);
  };

  const checkStep2 = () => {
    setQtyChecked(true);
    const allOk = scenario.rows.every((row) =>
      validateRateInput(
        qtyInputs[row.id] ?? '',
        computeEvolutionRate(row.qty2025, row.qty2026) ?? 0,
        0.08
      ).ok
    );
    if (allOk) markLocalComplete(2);
  };

  const handleCheckDiagQuestion = (q: CaseDiagQuestion) => {
    const nextChecked = {...diagCheckedMap, [q.id]: true};
    setDiagCheckedMap(nextChecked);
    const allCorrect = scenario.diagQuestions.every(
      (item) => nextChecked[item.id] && diagAnswers[item.id] === item.correctId
    );
    if (allCorrect) {
      markLocalComplete(3);
    }
  };

  const handleValidateMemo = () => {
    setMemoValidated(true);
    markLocalComplete(4);
  };

  const handleExportPdf = () => {
    const doc = new jsPDF({unit: 'mm', format: 'a4'});
    const margin = 15;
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
    doc.setFillColor(39, 32, 137);
    doc.roundedRect(margin, y, usableW, 24, 2, 2, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(
      pdfSafe(`${scenario.companyName} — Bilan du rayon ${scenario.departmentName}`),
      margin + 5,
      y + 9.5
    );
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text(
      pdfSafe(
        `Dossier complet des 4 étapes corrigées (${scenario.oldPeriodShort} -> ${scenario.newPeriodShort}) | Bac Pro MCV`
      ),
      margin + 5,
      y + 16.5
    );
    y += 30;

    // Student info line
    doc.setTextColor(51, 65, 85);
    doc.setFontSize(9.5);
    const idLabel = studentName.trim()
      ? `Élève : ${studentName.trim()}${studentClass.trim() ? `  |  Classe : ${studentClass.trim()}` : ''}`
      : 'Élève : .................................................   Classe : ...........................';
    const dateStr = new Date().toLocaleDateString('fr-FR');
    doc.text(pdfSafe(`${idLabel}   |   Date : ${dateStr}`), margin, y);
    y += 8;

    const drawSectionHeader = (title: string, r: number, g: number, b: number) => {
      ensureSpace(16);
      doc.setFillColor(r, g, b);
      doc.rect(margin, y, 2.5, 7, 'F');
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text(pdfSafe(title), margin + 5, y + 5.2);
      y += 10;
    };

    const drawRateTable = (
      col1Label: string,
      col2Label: string,
      rows: {
        family: string;
        vOld: string;
        vNew: string;
        userAns: string;
        expected: string;
        ok: boolean;
        isTotal?: boolean;
      }[]
    ) => {
      const colWidths = [56, 30, 30, 32, 30];
      const headers = ['Famille', col1Label, col2Label, 'Votre réponse', 'Taux corrigé'];
      const rowH = 7;

      ensureSpace(rowH * (rows.length + 1) + 4);
      doc.setFillColor(241, 245, 249);
      doc.rect(margin, y, usableW, rowH, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      doc.setTextColor(51, 65, 85);
      let x = margin;
      headers.forEach((h, i) => {
        doc.text(pdfSafe(h), i === 0 ? x + 2 : x + colWidths[i] - 2, y + 4.8, {
          align: i === 0 ? 'left' : 'right',
        });
        x += colWidths[i];
      });
      y += rowH;

      rows.forEach((row) => {
        if (row.isTotal) {
          doc.setFillColor(238, 242, 255);
          doc.rect(margin, y, usableW, rowH, 'F');
          doc.setFont('helvetica', 'bold');
        } else {
          doc.setFont('helvetica', 'normal');
        }
        doc.setDrawColor(226, 232, 240);
        doc.line(margin, y + rowH, margin + usableW, y + rowH);
        doc.setFontSize(8.2);
        x = margin;

        doc.setTextColor(15, 23, 42);
        doc.text(pdfSafe(row.family), x + 2, y + 4.8);
        x += colWidths[0];

        doc.setTextColor(249, 115, 22);
        doc.text(pdfSafe(row.vOld), x + colWidths[1] - 2, y + 4.8, {align: 'right'});
        x += colWidths[1];

        doc.setTextColor(29, 78, 216);
        doc.text(pdfSafe(row.vNew), x + colWidths[2] - 2, y + 4.8, {align: 'right'});
        x += colWidths[2];

        doc.setTextColor(row.ok ? 4 : 190, row.ok ? 120 : 18, row.ok ? 87 : 60);
        doc.text(pdfSafe(row.userAns || '-'), x + colWidths[3] - 2, y + 4.8, {align: 'right'});
        x += colWidths[3];

        doc.setTextColor(4, 120, 87);
        doc.text(pdfSafe(row.expected), x + colWidths[4] - 2, y + 4.8, {align: 'right'});
        y += rowH;
      });
      y += 6;
    };

    // Étape 1
    drawSectionHeader(
      `Étape 1 : Taux d'évolution du chiffre d'affaires (${scenario.oldPeriodShort} -> ${scenario.newPeriodShort})`,
      124,
      46,
      210
    );
    drawRateTable(
      `CA ${scenario.oldPeriodShort}`,
      `CA ${scenario.newPeriodShort}`,
      scenario.rows.map((row) => {
        const exp = computeEvolutionRate(row.ca2025, row.ca2026) ?? 0;
        const raw = caInputs[row.id] ?? '';
        const ok = validateRateInput(raw, exp, 0.08).ok;
        return {
          family: row.family,
          vOld: formatCurrencyFR(row.ca2025),
          vNew: formatCurrencyFR(row.ca2026),
          userAns: raw ? `${raw} %` : '',
          expected: formatPercentFR(exp),
          ok,
          isTotal: row.isTotal,
        };
      })
    );

    // Étape 2
    drawSectionHeader(
      `Étape 2 : Taux d'évolution des quantités vendues (${scenario.oldPeriodShort} -> ${scenario.newPeriodShort})`,
      179,
      139,
      0
    );
    drawRateTable(
      `Qtés ${scenario.oldPeriodShort}`,
      `Qtés ${scenario.newPeriodShort}`,
      scenario.rows.map((row) => {
        const exp = computeEvolutionRate(row.qty2025, row.qty2026) ?? 0;
        const raw = qtyInputs[row.id] ?? '';
        const ok = validateRateInput(raw, exp, 0.08).ok;
        return {
          family: row.family,
          vOld: formatNumberFR(row.qty2025),
          vNew: formatNumberFR(row.qty2026),
          userAns: raw ? `${raw} %` : '',
          expected: formatPercentFR(exp),
          ok,
          isTotal: row.isTotal,
        };
      })
    );

    // Secondary indicator mini-summary
    drawSectionHeader(`Rappel : ${scenario.secondaryHeader}`, 100, 116, 139);
    const retText = scenario.rows
      .map(
        (r) =>
          `${r.family} : ${formatNumberFR(r.returnRate2025, 1)} % -> ${formatNumberFR(r.returnRate2026, 1)} %`
      )
      .join('  |  ');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    const retLines = doc.splitTextToSize(pdfSafe(retText), usableW);
    ensureSpace(retLines.length * 4 + 4);
    doc.text(retLines, margin, y);
    y += retLines.length * 4 + 5;

    // Étape 3
    drawSectionHeader('Étape 3 : Diagnostic chiffré', 233, 0, 141);
    const renderDiagBlock = (
      prompt: string,
      options: {id: string; text: string}[],
      userId: string,
      correctId: string,
      explanation: string
    ) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.8);
      doc.setTextColor(15, 23, 42);
      const pLines = doc.splitTextToSize(pdfSafe(prompt), usableW);
      ensureSpace(pLines.length * 4.2 + 24);
      doc.text(pLines, margin, y);
      y += pLines.length * 4.2 + 1.5;

      const userChoice = options.find((o) => o.id === userId)?.text ?? 'Non renseignée';
      const rightChoice = options.find((o) => o.id === correctId)?.text ?? '';

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      const isOk = userId === correctId;
      doc.setTextColor(isOk ? 4 : 190, isOk ? 120 : 18, isOk ? 87 : 60);
      const uLines = doc.splitTextToSize(pdfSafe(`Votre réponse : ${userChoice}`), usableW - 4);
      doc.text(uLines, margin + 3, y);
      y += uLines.length * 3.9 + 1;

      doc.setTextColor(4, 120, 87);
      const cLines = doc.splitTextToSize(pdfSafe(`Bonne réponse : ${rightChoice}`), usableW - 4);
      doc.text(cLines, margin + 3, y);
      y += cLines.length * 3.9 + 1;

      doc.setTextColor(71, 85, 105);
      const eLines = doc.splitTextToSize(pdfSafe(`Explication : ${explanation}`), usableW - 4);
      doc.text(eLines, margin + 3, y);
      y += eLines.length * 3.9 + 4;
    };

    scenario.diagQuestions.forEach((q) => {
      renderDiagBlock(
        `${q.stepNum}. ${q.verb} — ${q.prompt}`,
        q.options,
        diagAnswers[q.id] ?? '',
        q.correctId,
        q.explanation
      );
    });

    // Étape 4
    drawSectionHeader('Étape 4 : Note de synthèse', 192, 0, 179);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    doc.text(pdfSafe('Votre note rédigée :'), margin, y);
    y += 4.5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    const memoBody = memoText.trim() ? memoText.trim() : '(Aucune note saisie)';
    const memoLines = doc.splitTextToSize(pdfSafe(memoBody), usableW - 6);
    const memoBoxH = Math.max(14, memoLines.length * 4.2 + 6);
    ensureSpace(memoBoxH + 8);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(margin, y, usableW, memoBoxH, 1.5, 1.5, 'FD');
    doc.text(memoLines, margin + 3, y + 5);
    y += memoBoxH + 5;

    // Checklist
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.3);
    doc.setTextColor(51, 65, 85);
    ensureSpace(22);
    doc.text(pdfSafe('Check-list des données avant restitution :'), margin, y);
    y += 4.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    scenario.checklistItems.forEach((item) => {
      const mark = selfChecks[item.id] ? '[X]' : '[ ]';
      const lines = doc.splitTextToSize(pdfSafe(`${mark} ${item.label}`), usableW - 4);
      ensureSpace(lines.length * 3.8 + 1);
      doc.text(lines, margin + 2, y);
      y += lines.length * 3.8 + 1;
    });
    y += 4;

    // Model memo box
    const modelLines = doc.splitTextToSize(
      pdfSafe(
        `Constat global : ${scenario.modelMemo.constat}\n` +
          `Points forts : ${scenario.modelMemo.pointsForts}\n` +
          `Point de vigilance : ${scenario.modelMemo.vigilance}\n` +
          `Plan d'action proposé : ${scenario.modelMemo.planAction}`
      ),
      usableW - 6
    );
    const modelBoxH = modelLines.length * 4 + 12;
    ensureSpace(modelBoxH + 4);
    doc.setFillColor(236, 253, 245);
    doc.setDrawColor(167, 243, 208);
    doc.roundedRect(margin, y, usableW, modelBoxH, 1.5, 1.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(6, 95, 70);
    doc.text(pdfSafe('CORRIGÉ — Exemple de note de synthèse attendue en Bac Pro'), margin + 3, y + 5.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(30, 41, 59);
    doc.text(modelLines, margin + 3, y + 10.5);

    // Page footers
    const totalPages = doc.getNumberOfPages();
    for (let p = 1; p <= totalPages; p++) {
      doc.setPage(p);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(
        pdfSafe('Réalisé par F. AIGON - Enseignant Éco-Gestion pour les sections de Commerce & de Vente'),
        margin,
        pageH - 8
      );
      doc.text(`Page ${p} / ${totalPages}`, pageW - margin, pageH - 8, {align: 'right'});
    }

    doc.save(scenario.pdfFileName);
  };

  return (
    <div className="space-y-6">
      {/* Case Study Header */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-4 no-print">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
              Mise en situation professionnelle
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {scenario.companyName} : Bilan du rayon {scenario.departmentName}
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              Vous êtes {scenario.roleTitle} dans le magasin{' '}
              <strong>{scenario.companyName}</strong>. Le responsable de rayon vous demande
              d’analyser les résultats du{' '}
              <strong className="text-blue-700">
                {scenario.newPeriodFull} ({activeStyle.newLabel})
              </strong>{' '}
              par rapport au{' '}
              <strong className="text-orange-500">
                {scenario.oldPeriodFull} ({activeStyle.oldLabel})
              </strong>{' '}
              {scenario.contextEnd}
            </p>
          </div>
          <button
            type="button"
            onClick={handleNewScenario}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 cursor-pointer shrink-0 self-start transition-colors"
          >
            <Shuffle className="h-4 w-4" />
            Nouvelle étude de cas aléatoire
          </button>
        </div>

        {/* Dynamic Top Table: Source figures on Steps 1 & 2, Evolution rates on Steps 3 & 4 */}
        {step <= 2 ? (
          <div className="overflow-x-auto pt-2">
            <table className="w-full min-w-[740px] border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600">
                  <th rowSpan={2} className="py-2.5 px-3 align-bottom">Famille</th>
                  <th rowSpan={2} className="py-2.5 px-3 text-right align-bottom text-orange-500">
                    CA {scenario.oldPeriodShort}
                  </th>
                  <th rowSpan={2} className="py-2.5 px-3 text-right align-bottom text-blue-700">
                    CA {scenario.newPeriodShort}
                  </th>
                  <th rowSpan={2} className="py-2.5 px-3 text-right align-bottom text-orange-500">
                    Qtés {scenario.oldYearShort}
                  </th>
                  <th rowSpan={2} className="py-2.5 px-3 text-right align-bottom text-blue-700">
                    Qtés {scenario.newYearShort}
                  </th>
                  <th
                    colSpan={2}
                    className="py-2 px-3 text-center border-l border-slate-200 text-slate-800"
                  >
                    {scenario.secondaryHeader}
                  </th>
                </tr>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold">
                  <th className="py-1.5 px-3 text-center border-l border-slate-200 text-orange-500 w-24">
                    {scenario.oldYearShort}
                  </th>
                  <th className="py-1.5 px-3 text-center text-blue-700 w-24">
                    {scenario.newYearShort}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-mono tabular-nums">
                {scenario.rows.map((row) => (
                  <tr key={row.id} className={row.isTotal ? 'bg-indigo-50/50 font-bold' : ''}>
                    <td className="py-2.5 px-3 font-sans font-semibold text-slate-900">
                      {row.family}
                    </td>
                    <td className="py-2.5 px-3 text-right text-orange-500">
                      {formatCurrencyFR(row.ca2025)}
                    </td>
                    <td className="py-2.5 px-3 text-right text-blue-700">
                      {formatCurrencyFR(row.ca2026)}
                    </td>
                    <td className="py-2.5 px-3 text-right text-orange-500">
                      {formatNumberFR(row.qty2025)}
                    </td>
                    <td className="py-2.5 px-3 text-right text-blue-700">
                      {formatNumberFR(row.qty2026)}
                    </td>
                    <td className="py-2.5 px-3 text-center border-l border-slate-200 text-slate-700">
                      {formatNumberFR(row.returnRate2025, 1)} %
                    </td>
                    <td
                      className={`py-2.5 px-3 text-center ${
                        row.returnRate2026 > row.returnRate2025
                          ? 'text-emerald-600 font-bold'
                          : row.returnRate2026 < row.returnRate2025
                            ? 'text-rose-600 font-bold'
                            : 'text-slate-600'
                      }`}
                    >
                      {formatNumberFR(row.returnRate2026, 1)} %
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="space-y-3 pt-2">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600">
                    <th rowSpan={2} className="py-2.5 px-3 align-bottom">Famille</th>
                    <th rowSpan={2} className="py-2.5 px-3 text-center align-bottom text-[#7C2ED2]">
                      Taux d’évolution du CA<br />
                      <span className="font-normal text-[11px]">
                        ({scenario.oldPeriodShort} → {scenario.newPeriodShort})
                      </span>
                    </th>
                    <th rowSpan={2} className="py-2.5 px-3 text-center align-bottom text-[#856700]">
                      Taux d’évolution des quantités<br />
                      <span className="font-normal text-[11px]">
                        ({scenario.oldPeriodShort} → {scenario.newPeriodShort})
                      </span>
                    </th>
                    <th
                      colSpan={2}
                      className="py-2 px-3 text-center border-l border-slate-200 text-slate-800"
                    >
                      {scenario.secondaryHeader}
                    </th>
                  </tr>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold">
                    <th className="py-1.5 px-3 text-center border-l border-slate-200 text-orange-500 w-24">
                      {scenario.oldYearShort}
                    </th>
                    <th className="py-1.5 px-3 text-center text-blue-700 w-24">
                      {scenario.newYearShort}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-mono tabular-nums">
                  {scenario.rows.map((row) => {
                    const expCa = computeEvolutionRate(row.ca2025, row.ca2026) ?? 0;
                    const rawCa = caInputs[row.id] ?? '';
                    const caOk = validateRateInput(rawCa, expCa, 0.08).ok;

                    const expQty = computeEvolutionRate(row.qty2025, row.qty2026) ?? 0;
                    const rawQty = qtyInputs[row.id] ?? '';
                    const qtyOk = validateRateInput(rawQty, expQty, 0.08).ok;

                    return (
                      <tr key={row.id} className={row.isTotal ? 'bg-indigo-50/50 font-bold' : ''}>
                        <td className="py-2.5 px-3 font-sans font-semibold text-slate-900">
                          {row.family}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          {caReady ? (
                            caOk || !rawCa ? (
                              <span className="font-bold text-emerald-700">
                                {formatPercentFR(expCa)}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 justify-center flex-wrap">
                                <span className="text-rose-600 line-through text-xs">
                                  {rawCa} %
                                </span>
                                <span className="font-bold text-emerald-700">
                                  {formatPercentFR(expCa)}
                                </span>
                              </span>
                            )
                          ) : (
                            <span className="inline-flex items-center gap-1 font-sans text-xs text-slate-400">
                              <Lock className="h-3.5 w-3.5" />
                              À valider (étape 1)
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          {qtyReady ? (
                            qtyOk || !rawQty ? (
                              <span className="font-bold text-emerald-700">
                                {formatPercentFR(expQty)}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 justify-center flex-wrap">
                                <span className="text-rose-600 line-through text-xs">
                                  {rawQty} %
                                </span>
                                <span className="font-bold text-emerald-700">
                                  {formatPercentFR(expQty)}
                                </span>
                              </span>
                            )
                          ) : (
                            <span className="inline-flex items-center gap-1 font-sans text-xs text-slate-400">
                              <Lock className="h-3.5 w-3.5" />
                              À valider (étape 2)
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-center border-l border-slate-200 text-slate-700">
                          {formatNumberFR(row.returnRate2025, 1)} %
                        </td>
                        <td
                          className={`py-2.5 px-3 text-center ${
                            row.returnRate2026 > row.returnRate2025
                              ? 'text-emerald-600 font-bold'
                              : row.returnRate2026 < row.returnRate2025
                                ? 'text-rose-600 font-bold'
                                : 'text-slate-600'
                          }`}
                        >
                          {formatNumberFR(row.returnRate2026, 1)} %
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {(!caReady || !qtyReady) && (
              <div className="rounded-lg border border-amber-200 bg-amber-50/80 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm text-amber-950">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    Vérifiez les étapes{' '}
                    <strong>
                      {!caReady && !qtyReady ? '1 et 2' : !caReady ? '1' : '2'}
                    </strong>{' '}
                    pour reporter automatiquement vos taux d’évolution dans ce tableau avant
                    d’analyser les résultats.
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {!caReady && (
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="rounded-md bg-[#7C2ED2] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
                    >
                      Aller à l’étape 1
                    </button>
                  )}
                  {!qtyReady && (
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="rounded-md bg-[#CFA100] px-3 py-1.5 text-xs font-semibold text-slate-950 hover:opacity-90 cursor-pointer"
                    >
                      Aller à l’étape 2
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Stepper navigation */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 no-print">
        {[
          {
            n: 1,
            title: 'Évolutions du CA',
            inactive: 'border-[#7C2ED2]/30 bg-[#7C2ED2]/10 text-[#4E1A8A] hover:bg-[#7C2ED2]/15',
            active: 'border-[#7C2ED2] bg-[#7C2ED2] text-white shadow-sm',
            subInactive: 'text-[#6825B3]',
            subActive: 'text-white/85',
            checkInactive: 'text-[#7C2ED2]',
            checkActive: 'text-white',
          },
          {
            n: 2,
            title: 'Évolutions des quantités',
            inactive: 'border-[#CFA100]/40 bg-[#CFA100]/10 text-[#664F00] hover:bg-[#CFA100]/20',
            active: 'border-[#B38B00] bg-[#CFA100] text-slate-950 shadow-sm',
            subInactive: 'text-[#856700]',
            subActive: 'text-slate-900/80',
            checkInactive: 'text-[#9A7700]',
            checkActive: 'text-slate-950',
          },
          {
            n: 3,
            title: 'Diagnostic chiffré',
            inactive: 'border-[#E9008D]/30 bg-[#E9008D]/10 text-[#8F0057] hover:bg-[#E9008D]/15',
            active: 'border-[#E9008D] bg-[#E9008D] text-white shadow-sm',
            subInactive: 'text-[#B80070]',
            subActive: 'text-white/85',
            checkInactive: 'text-[#E9008D]',
            checkActive: 'text-white',
          },
          {
            n: 4,
            title: 'Note de synthèse',
            inactive: 'border-[#C000B3]/30 bg-[#C000B3]/10 text-[#780070] hover:bg-[#C000B3]/15',
            active: 'border-[#C000B3] bg-[#C000B3] text-white shadow-sm',
            subInactive: 'text-[#9C0091]',
            subActive: 'text-white/85',
            checkInactive: 'text-[#C000B3]',
            checkActive: 'text-white',
          },
        ].map((item) => {
          const active = step === item.n;
          const done = localCompletedSteps.includes(item.n);
          return (
            <button
              key={item.n}
              type="button"
              onClick={() => setStep(item.n)}
              className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer ${
                active ? item.active : item.inactive
              }`}
            >
              <div>
                <div
                  className={`text-[11px] font-semibold ${
                    active ? item.subActive : item.subInactive
                  }`}
                >
                  Étape {item.n}
                </div>
                <div className="text-xs sm:text-sm font-bold">{item.title}</div>
              </div>
              {done && (
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 ${
                    active ? item.checkActive : item.checkInactive
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Step 1: CA Evolution */}
      {step === 1 && (
        <section className="rounded-xl border border-slate-200 border-t-4 border-t-[#7C2ED2] bg-white p-6 space-y-5 no-print">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Étape 1 : Calculez le taux d’évolution du chiffre d’affaires
              </h3>
              <p className="text-xs sm:text-sm text-slate-600">
                N’oubliez pas de calculer la ligne TOTAL à partir des deux totaux (
                {formatCurrencyFR(scenario.totalCaOld)} et {formatCurrencyFR(scenario.totalCaNew)}).
                Indiquez obligatoirement le signe <strong>+</strong> (hausse) ou <strong>−</strong>{' '}
                (baisse), et aucun signe pour 0.
              </p>
            </div>
            <FormulaDisplay formulaId={formulaId} size="sm" />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600">
                  <th className="py-2.5 px-4">Famille</th>
                  <th className="py-2.5 px-4 text-right text-orange-500">
                    CA {scenario.oldPeriodShort}
                  </th>
                  <th className="py-2.5 px-4 text-right text-blue-700">
                    CA {scenario.newPeriodShort}
                  </th>
                  <th className="py-2.5 px-4 text-right">Taux d’évolution (%)</th>
                  <th className="py-2.5 px-4 text-left w-36">Corrigé</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {scenario.rows.map((row) => {
                  const expected = computeEvolutionRate(row.ca2025, row.ca2026) ?? 0;
                  const validation = validateRateInput(caInputs[row.id] ?? '', expected, 0.08);
                  const ok = caChecked && validation.ok;
                  return (
                    <tr key={row.id} className={row.isTotal ? 'bg-indigo-50/40 font-semibold' : ''}>
                      <td className="py-2.5 px-4">{row.family}</td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-orange-500">
                        {formatCurrencyFR(row.ca2025)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-blue-700">
                        {formatCurrencyFR(row.ca2026)}
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <input
                            type="text"
                            placeholder="ex: +12,50"
                            value={caInputs[row.id] ?? ''}
                            onChange={(e) =>
                              setCaInputs((p) => ({...p, [row.id]: e.target.value}))
                            }
                            className={`w-24 rounded-md border px-2 py-1 text-right font-mono text-sm tabular-nums bg-white ${
                              caChecked
                                ? ok
                                  ? 'border-emerald-500'
                                  : 'border-rose-500'
                                : 'border-slate-300'
                            }`}
                          />
                          <span className="text-xs text-slate-500">%</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-4 text-xs font-mono tabular-nums">
                        {caChecked && (
                          <span
                            className={`font-semibold inline-flex items-center gap-1 ${
                              ok ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                          >
                            {ok ? (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                            ) : (
                              <XCircle className="h-3.5 w-3.5 shrink-0" />
                            )}
                            {ok
                              ? formatPercentFR(expected)
                              : validation.reason === 'missing_plus' ||
                                  validation.reason === 'missing_minus' ||
                                  validation.reason === 'unexpected_sign_zero'
                                ? validation.message
                                : formatPercentFR(expected)}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={checkStep1}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              Vérifier l’étape 1
            </button>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Passer à l’étape 2 →
            </button>
          </div>
        </section>
      )}

      {/* Step 2: Quantities Evolution */}
      {step === 2 && (
        <section className="rounded-xl border border-slate-200 border-t-4 border-t-[#CFA100] bg-white p-6 space-y-5 no-print">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Étape 2 : Calculez le taux d’évolution des quantités vendues
            </h3>
            <p className="text-xs sm:text-sm text-slate-600">
              Comparez ensuite les taux des quantités à ceux du chiffre d’affaires ! Indiquez
              obligatoirement le signe <strong>+</strong> (hausse) ou <strong>−</strong> (baisse),
              et aucun signe pour 0.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600">
                  <th className="py-2.5 px-4">Famille</th>
                  <th className="py-2.5 px-4 text-right text-orange-500">
                    Qtés {scenario.oldPeriodShort}
                  </th>
                  <th className="py-2.5 px-4 text-right text-blue-700">
                    Qtés {scenario.newPeriodShort}
                  </th>
                  <th className="py-2.5 px-4 text-right">Taux d’évolution (%)</th>
                  <th className="py-2.5 px-4 text-left w-36">Corrigé</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {scenario.rows.map((row) => {
                  const expected = computeEvolutionRate(row.qty2025, row.qty2026) ?? 0;
                  const validation = validateRateInput(qtyInputs[row.id] ?? '', expected, 0.08);
                  const ok = qtyChecked && validation.ok;
                  return (
                    <tr key={row.id} className={row.isTotal ? 'bg-indigo-50/40 font-semibold' : ''}>
                      <td className="py-2.5 px-4">{row.family}</td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-orange-500">
                        {formatNumberFR(row.qty2025)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-blue-700">
                        {formatNumberFR(row.qty2026)}
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <input
                            type="text"
                            placeholder="ex: -4,50"
                            value={qtyInputs[row.id] ?? ''}
                            onChange={(e) =>
                              setQtyInputs((p) => ({...p, [row.id]: e.target.value}))
                            }
                            className={`w-24 rounded-md border px-2 py-1 text-right font-mono text-sm tabular-nums bg-white ${
                              qtyChecked
                                ? ok
                                  ? 'border-emerald-500'
                                  : 'border-rose-500'
                                : 'border-slate-300'
                            }`}
                          />
                          <span className="text-xs text-slate-500">%</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-4 text-xs font-mono tabular-nums">
                        {qtyChecked && (
                          <span
                            className={`font-semibold inline-flex items-center gap-1 ${
                              ok ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                          >
                            {ok ? (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                            ) : (
                              <XCircle className="h-3.5 w-3.5 shrink-0" />
                            )}
                            {ok
                              ? formatPercentFR(expected)
                              : validation.reason === 'missing_plus' ||
                                  validation.reason === 'missing_minus' ||
                                  validation.reason === 'unexpected_sign_zero'
                                ? validation.message
                                : formatPercentFR(expected)}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={checkStep2}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              Vérifier l’étape 2
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Passer à l’étape 3 →
            </button>
          </div>
        </section>
      )}

      {/* Step 3: Progressive 4-question Diagnostic */}
      {step === 3 && (() => {
        const currentQ = scenario.diagQuestions[diagIndex];
        const userAns = diagAnswers[currentQ.id] ?? '';
        const isChecked = !!diagCheckedMap[currentQ.id];
        const isRight = isChecked && userAns === currentQ.correctId;
        const doneCount = scenario.diagQuestions.filter(
          (q) => diagCheckedMap[q.id] && diagAnswers[q.id] === q.correctId
        ).length;

        return (
          <section className="rounded-xl border border-slate-200 border-t-4 border-t-[#E9008D] bg-white p-6 space-y-6 no-print">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Étape 3 : Comprendre les résultats pas à pas
                </h3>
                <p className="text-xs sm:text-sm text-slate-600">
                  Avancez une question après l’autre : observer, comprendre, repérer puis
                  interpréter.
                </p>
              </div>
              <span className="text-xs font-semibold text-slate-600 whitespace-nowrap">
                Progression :{' '}
                <strong className="font-mono text-[#E9008D]">
                  {doneCount} / {scenario.diagQuestions.length}
                </strong>
              </span>
            </div>

            {/* 4-step mini progression bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {scenario.diagQuestions.map((q, idx) => {
                const active = idx === diagIndex;
                const qOk = diagCheckedMap[q.id] && diagAnswers[q.id] === q.correctId;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setDiagIndex(idx)}
                    className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'border-[#E9008D] bg-[#E9008D] text-white'
                        : qOk
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100/70'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span>
                      {q.stepNum}. {q.verb}
                    </span>
                    {qOk && (
                      <CheckCircle2
                        className={`h-3.5 w-3.5 shrink-0 ${
                          active ? 'text-white' : 'text-emerald-600'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Active Question Card */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-5 space-y-4">
              <div className="space-y-1.5">
                <span className="inline-block rounded-md bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  {currentQ.objective}
                </span>
                <h4 className="text-base font-bold text-slate-900">{currentQ.title}</h4>
              </div>

              {/* Contextual mini-summary for Q1 */}
              {currentQ.id === 'q1' && (
                <div className="rounded-lg bg-white border border-slate-200 p-4 space-y-2 text-xs sm:text-sm text-slate-700">
                  <p className="font-medium text-slate-800">
                    Regardons d’abord les résultats de l’ensemble du rayon (ligne{' '}
                    <strong>TOTAL RAYON</strong>).
                  </p>
                  <p className="text-slate-600">
                    En {scenario.newPeriodShort}, par rapport à {scenario.oldPeriodShort} :
                  </p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>
                      Le chiffre d’affaires :{' '}
                      {caReady ? (
                        <strong className="font-mono text-emerald-700">
                          a augmenté de {formatPercentFR(scenario.totalCaRate)}
                        </strong>
                      ) : (
                        <span className="italic text-slate-400">
                          à calculer à l’étape 1
                        </span>
                      )}
                    </li>
                    <li>
                      Les quantités vendues :{' '}
                      {qtyReady ? (
                        <strong className="font-mono text-rose-600">
                          ont diminué de {formatPercentFR(scenario.totalQtyRate)}
                        </strong>
                      ) : (
                        <span className="italic text-slate-400">
                          à calculer à l’étape 2
                        </span>
                      )}
                    </li>
                  </ul>
                </div>
              )}

              {/* Contextual mini-card for Q3 */}
              {currentQ.id === 'q3' && (
                <div className="space-y-2">
                  <p className="text-xs sm:text-sm text-slate-700">
                    Regarde maintenant la famille{' '}
                    <strong>« {scenario.alertFamily} »</strong> :
                  </p>
                  <div className="rounded-lg bg-white border border-slate-200 p-4">
                    <div className="text-xs font-bold text-slate-900 mb-3">
                      {scenario.alertFamily}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                      <div className="rounded-md bg-slate-50 px-3 py-2">
                        <div className="text-[11px] text-slate-500">Chiffre d’affaires</div>
                        <div className="font-mono font-bold text-rose-600">
                          {caReady ? formatPercentFR(scenario.alertCaRate) : 'Étape 1'}
                        </div>
                      </div>
                      <div className="rounded-md bg-slate-50 px-3 py-2">
                        <div className="text-[11px] text-slate-500">Quantités vendues</div>
                        <div className="font-mono font-bold text-rose-600">
                          {qtyReady ? formatPercentFR(scenario.alertQtyRate) : 'Étape 2'}
                        </div>
                      </div>
                      <div className="rounded-md bg-slate-50 px-3 py-2">
                        <div className="text-[11px] text-slate-500">
                          {scenario.secondaryShortLabel} {scenario.oldYearShort}
                        </div>
                        <div className="font-mono font-bold text-slate-800">
                          {formatNumberFR(scenario.alertSecOld, 1)} %
                        </div>
                      </div>
                      <div className="rounded-md bg-rose-50 border border-rose-200 px-3 py-2">
                        <div className="text-[11px] text-rose-700">
                          {scenario.secondaryShortLabel} {scenario.newYearShort}
                        </div>
                        <div className="font-mono font-bold text-rose-600">
                          {formatNumberFR(scenario.alertSecNew, 1)} %
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <p className="text-sm font-semibold text-slate-900">{currentQ.prompt}</p>

              <div className="space-y-2">
                {currentQ.options.map((opt) => {
                  const selected = userAns === opt.id;
                  const showCorrect = isChecked && opt.id === currentQ.correctId;
                  const showWrong = isChecked && selected && opt.id !== currentQ.correctId;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setDiagAnswers((prev) => ({...prev, [currentQ.id]: opt.id}))
                      }
                      className={`w-full flex items-center gap-3 text-left rounded-lg border px-4 py-3 text-xs sm:text-sm cursor-pointer transition-colors ${
                        showCorrect
                          ? 'border-2 border-emerald-500 bg-emerald-50 text-emerald-950 font-medium'
                          : showWrong
                            ? 'border-rose-400 bg-rose-50 text-rose-950'
                            : selected
                              ? 'border-[#E9008D] bg-[#E9008D]/10 text-slate-900 font-medium'
                              : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <span
                        className={`h-4 w-4 rounded-full border shrink-0 flex items-center justify-center ${
                          showCorrect
                            ? 'border-emerald-600 bg-emerald-600'
                            : showWrong
                              ? 'border-rose-500 bg-rose-500'
                              : selected
                                ? 'border-[#E9008D] bg-[#E9008D]'
                                : 'border-slate-300 bg-white'
                        }`}
                      >
                        {(selected || showCorrect) && (
                          <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        )}
                      </span>
                      <span>{opt.text}</span>
                    </button>
                  );
                })}
              </div>

              {/* Immediate single-card feedback */}
              {isChecked && (
                <div className="rounded-lg border border-emerald-300 bg-emerald-50/90 p-4 space-y-1.5 text-xs sm:text-sm text-emerald-950">
                  <div className="flex items-center gap-1.5 font-bold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>
                      {isRight
                        ? currentQ.successTitle
                        : 'Pas tout à fait — regarde la bonne réponse encadrée en vert :'}
                    </span>
                  </div>
                  <p>{currentQ.explanation}</p>
                  {currentQ.extraNote && (
                    <p className="text-xs text-emerald-900/90 pt-1 border-t border-emerald-200">
                      {currentQ.extraNote}
                    </p>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={diagIndex === 0}
                    onClick={() => setDiagIndex((i) => Math.max(0, i - 1))}
                    className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    ← Précédente
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCheckDiagQuestion(currentQ)}
                    className="rounded-lg bg-[#E9008D] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:opacity-90 cursor-pointer"
                  >
                    Vérifier cette réponse
                  </button>
                </div>

                {diagIndex < scenario.diagQuestions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setDiagIndex((i) => Math.min(scenario.diagQuestions.length - 1, i + 1))
                    }
                    className="rounded-lg bg-slate-900 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
                  >
                    Question suivante →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="rounded-lg bg-[#C000B3] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:opacity-90 cursor-pointer"
                  >
                    Rédiger la note de synthèse →
                  </button>
                )}
              </div>
            </div>
          </section>
        );
      })()}

      {/* Step 4: Manager Summary Memo */}
      {step === 4 && (
        <section className="rounded-xl border border-slate-200 border-t-4 border-t-[#C000B3] bg-white p-6 space-y-5 no-print">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <FileText className="h-5 w-5 text-[#C000B3] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Étape 4 : Rédigez la note de synthèse pour le responsable de rayon
                </h3>
                <p className="text-xs sm:text-sm text-slate-600">
                  En 5 à 8 lignes, présentez le bilan de la période, expliquez les points forts et
                  les points de vigilance, puis recommandez des actions concrètes.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <input
                type="text"
                placeholder="Prénom & Nom (facultatif)"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="w-44 rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900"
              />
              <input
                type="text"
                placeholder="Classe"
                value={studentClass}
                onChange={(e) => setStudentClass(e.target.value)}
                className="w-24 rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900"
              />
            </div>
          </div>

          <textarea
            rows={6}
            value={memoText}
            onChange={(e) => setMemoText(e.target.value)}
            placeholder={`Objet : Bilan du rayon ${scenario.departmentName} (${scenario.oldPeriodShort} → ${scenario.newPeriodShort})\n\nGlobalement, le chiffre d'affaires du rayon...`}
            className="w-full rounded-lg border border-slate-300 p-4 text-sm text-slate-900 leading-relaxed focus:border-indigo-500"
          />

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2.5">
            <div className="text-xs font-bold text-slate-800">
              Check-list des données avant restitution :
            </div>
            {scenario.checklistItems.map((item) => (
              <label
                key={item.id}
                className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={!!selfChecks[item.id]}
                  onChange={(e) => {
                    const next = {...selfChecks, [item.id]: e.target.checked};
                    setSelfChecks(next);
                  }}
                  className="mt-0.5 h-4 w-4 accent-[#C000B3] cursor-pointer shrink-0"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleValidateMemo}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#C000B3] px-4 py-2 text-sm font-semibold text-white hover:opacity-90 cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              Valider ma note de synthèse
            </button>
            <button
              type="button"
              onClick={() => setShowModelMemo(!showModelMemo)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Eye className="h-4 w-4" />
              {showModelMemo ? 'Masquer la note modèle' : 'Comparer avec la note modèle'}
            </button>
            {step4Validated && (
              <button
                type="button"
                onClick={handleExportPdf}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 cursor-pointer shadow-sm"
              >
                <Download className="h-4 w-4" />
                Imprimer le dossier en PDF
              </button>
            )}
          </div>

          {step4Validated && (
            <p className="text-xs text-emerald-700 font-medium">
              Note de synthèse validée ! Vous pouvez maintenant télécharger votre dossier complet
              contenant les 4 étapes corrigées au format PDF.
            </p>
          )}

          {showModelMemo && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-5 space-y-2 text-sm text-slate-800 leading-relaxed">
              <div className="text-xs font-bold uppercase tracking-wide text-emerald-800">
                Exemple de note de synthèse attendue en Bac Pro
              </div>
              <p>
                <strong>Constat global :</strong> {scenario.modelMemo.constat}
              </p>
              <p>
                <strong>Points forts :</strong> {scenario.modelMemo.pointsForts}
              </p>
              <p>
                <strong>Point de vigilance :</strong> {scenario.modelMemo.vigilance}
              </p>
              <p>
                <strong>Plan d’action proposé :</strong> {scenario.modelMemo.planAction}
              </p>
            </div>
          )}
        </section>
      )}

      {/* Print-only complete 4-step dossier fallback (Ctrl+P) */}
      <div className="hidden print:block space-y-6 text-slate-900">
        <div className="border-b-2 border-indigo-700 pb-3">
          <h2 className="text-xl font-bold">
            {scenario.companyName} : Bilan du rayon {scenario.departmentName}
          </h2>
          <p className="text-xs text-slate-600">
            Dossier complet des 4 étapes corrigées ({scenario.oldPeriodShort} →{' '}
            {scenario.newPeriodShort}) — Bac Pro MCV
            {studentName.trim() ? ` · Élève : ${studentName.trim()}` : ''}
            {studentClass.trim() ? ` (${studentClass.trim()})` : ''}
          </p>
        </div>

        <div>
          <h3 className="text-sm font-bold mb-2">
            Étape 1 : Taux d’évolution du chiffre d’affaires
          </h3>
          <table className="w-full border-collapse text-xs border border-slate-300">
            <thead className="bg-slate-100">
              <tr>
                <th className="border border-slate-300 p-1.5 text-left">Famille</th>
                <th className="border border-slate-300 p-1.5 text-right">
                  CA {scenario.oldPeriodShort}
                </th>
                <th className="border border-slate-300 p-1.5 text-right">
                  CA {scenario.newPeriodShort}
                </th>
                <th className="border border-slate-300 p-1.5 text-right">Votre réponse</th>
                <th className="border border-slate-300 p-1.5 text-right">Corrigé</th>
              </tr>
            </thead>
            <tbody>
              {scenario.rows.map((row) => (
                <tr key={row.id} className={row.isTotal ? 'font-bold bg-slate-50' : ''}>
                  <td className="border border-slate-300 p-1.5">{row.family}</td>
                  <td className="border border-slate-300 p-1.5 text-right">
                    {formatCurrencyFR(row.ca2025)}
                  </td>
                  <td className="border border-slate-300 p-1.5 text-right">
                    {formatCurrencyFR(row.ca2026)}
                  </td>
                  <td className="border border-slate-300 p-1.5 text-right">
                    {caInputs[row.id] ? `${caInputs[row.id]} %` : '—'}
                  </td>
                  <td className="border border-slate-300 p-1.5 text-right font-semibold">
                    {formatPercentFR(computeEvolutionRate(row.ca2025, row.ca2026) ?? 0)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div>
          <h3 className="text-sm font-bold mb-2">
            Étape 2 : Taux d’évolution des quantités vendues
          </h3>
          <table className="w-full border-collapse text-xs border border-slate-300">
            <thead className="bg-slate-100">
              <tr>
                <th className="border border-slate-300 p-1.5 text-left">Famille</th>
                <th className="border border-slate-300 p-1.5 text-right">
                  Qtés {scenario.oldPeriodShort}
                </th>
                <th className="border border-slate-300 p-1.5 text-right">
                  Qtés {scenario.newPeriodShort}
                </th>
                <th className="border border-slate-300 p-1.5 text-right">Votre réponse</th>
                <th className="border border-slate-300 p-1.5 text-right">Corrigé</th>
              </tr>
            </thead>
            <tbody>
              {scenario.rows.map((row) => (
                <tr key={row.id} className={row.isTotal ? 'font-bold bg-slate-50' : ''}>
                  <td className="border border-slate-300 p-1.5">{row.family}</td>
                  <td className="border border-slate-300 p-1.5 text-right">
                    {formatNumberFR(row.qty2025)}
                  </td>
                  <td className="border border-slate-300 p-1.5 text-right">
                    {formatNumberFR(row.qty2026)}
                  </td>
                  <td className="border border-slate-300 p-1.5 text-right">
                    {qtyInputs[row.id] ? `${qtyInputs[row.id]} %` : '—'}
                  </td>
                  <td className="border border-slate-300 p-1.5 text-right font-semibold">
                    {formatPercentFR(computeEvolutionRate(row.qty2025, row.qty2026) ?? 0)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-2 text-xs">
          <h3 className="text-sm font-bold">Étape 3 : Diagnostic chiffré</h3>
          {scenario.diagQuestions.map((q) => (
            <div key={q.id}>
              <p>
                <strong>
                  {q.stepNum}. {q.verb} — {q.prompt}
                </strong>
              </p>
              <p>Bonne réponse : {q.options.find((o) => o.id === q.correctId)?.text}</p>
            </div>
          ))}
        </div>

        <div className="space-y-2 text-xs">
          <h3 className="text-sm font-bold">Étape 4 : Note de synthèse</h3>
          <div className="border border-slate-300 rounded p-3 whitespace-pre-wrap">
            {memoText.trim() || '(Aucune note saisie)'}
          </div>
          <div className="border border-emerald-300 bg-emerald-50 rounded p-3 space-y-1">
            <p className="font-bold">Corrigé — Exemple de note attendue :</p>
            <p>{scenario.modelMemo.constat}</p>
            <p>{scenario.modelMemo.pointsForts}</p>
            <p>{scenario.modelMemo.vigilance}</p>
            <p>{scenario.modelMemo.planAction}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
