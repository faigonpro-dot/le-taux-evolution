import {useState} from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  Info,
  TrendingDown,
  TrendingUp,
  Minus,
} from 'lucide-react';
import {COURSE_TOY_ROWS, FORMULA_STYLES, VOCABULARY_SCALE} from '../data/curriculum';
import {FormulaStyleId} from '../types';
import {computeEvolutionRate, formatNumberFR, formatPercentFR} from '../utils/math';
import {FormulaDisplay} from './FormulaDisplay';

interface CourseTabProps {
  formulaId: FormulaStyleId;
  onSelectFormula: (id: FormulaStyleId) => void;
}

export function CourseTab({formulaId, onSelectFormula}: CourseTabProps) {
  const [expandedRow, setExpandedRow] = useState<string>('poupees');
  const activeStyle = FORMULA_STYLES.find((f) => f.id === formulaId) ?? FORMULA_STYLES[0];

  const wrongSum = 9.68 + 47.06 - 19.05;
  const trueTotal = computeEvolutionRate(1790, 2100) ?? 0;

  return (
    <div className="space-y-8">
      {/* Intro & Definition */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
              1. Comprendre l’utilité du ratio
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              À quoi sert le taux d’évolution ?
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-slate-700">
              Le <strong className="font-semibold text-slate-900">taux d’évolution</strong> permet
              de mesurer l’évolution <strong className="font-semibold text-emerald-700">positive</strong>{' '}
              ou <strong className="font-semibold text-rose-700">négative</strong> d’une valeur
              commerciale (chiffre d’affaires, quantités vendues, marge, panier moyen, fréquentation,
              taux de retours…) sur <strong className="font-semibold text-slate-900">une période donnée</strong>{' '}
              (semaines, mois, trimestres, semestres, années).
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-slate-700">
              En entreprise, ce ratio permet de suivre et d’analyser les{' '}
              <strong className="font-semibold text-slate-900">performances commerciales</strong>,
              que ce soit en magasin ou dans le cadre d’une activité de vente et de prospection. Il
              aide les professionnels à prendre des décisions et à adapter leurs actions commerciales
              pour développer les ventes, conquérir et fidéliser les clients, tout en améliorant
              leur satisfaction.
            </p>
          </div>
          <div className="lg:col-span-4 rounded-xl bg-slate-50 border border-slate-200 p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Repères des deux périodes</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex items-start gap-2.5">
                <span className="mt-1 inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-blue-600" />
                <div>
                  <div className="font-semibold text-blue-700">{activeStyle.newLabel}</div>
                  <div className="text-slate-600 text-xs leading-relaxed">
                    {activeStyle.newDesc}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="mt-1 inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-orange-500" />
                <div>
                  <div className="font-semibold text-orange-500">{activeStyle.oldLabel}</div>
                  <div className="text-slate-600 text-xs leading-relaxed">
                    {activeStyle.oldDesc}
                  </div>
                </div>
              </div>
            </div>
            <div className="border-t border-slate-200 pt-3 text-xs text-slate-600">
              Astuce : on compare toujours la période récente à la période la plus ancienne. On{' '}
              <strong className="text-slate-900">
                divise donc toujours par la valeur la plus éloignée dans le temps
              </strong>{' '}
              (la valeur de départ).
            </div>
          </div>
        </div>
      </section>

      {/* The 3 Equivalent Formulas */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
              2. Mémoriser le calcul
            </p>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              3 façons d’écrire la même formule
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600">
            Cliquez sur celle qui vous parle le mieux : elle sera utilisée dans tout le site.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {FORMULA_STYLES.map((style) => {
            const isSelected = style.id === formulaId;
            return (
              <div
                key={style.id}
                className={`flex flex-col justify-between rounded-xl border bg-white p-5 transition-all ${
                  isSelected
                    ? 'border-indigo-600 ring-2 ring-indigo-100'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold text-slate-500">
                        {style.title}
                      </div>
                      <h3 className="text-base font-bold text-slate-900">{style.shortLabel}</h3>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      {style.id === 'nn1' && (
                        <span className="rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 whitespace-nowrap">
                          À privilégier
                        </span>
                      )}
                      {isSelected && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 whitespace-nowrap">
                          <Check className="h-3.5 w-3.5" />
                          Active
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex min-h-[104px] items-center justify-center rounded-lg bg-slate-50 border border-slate-100 px-2.5 py-4 overflow-x-auto">
                    <FormulaDisplay formulaId={style.id} size="md" showTimes100 />
                  </div>

                  <p className="text-xs leading-relaxed text-slate-600">{style.usageNote}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectFormula(style.id)}
                  className={`mt-4 w-full rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-800 hover:bg-indigo-50 hover:text-indigo-700'
                  }`}
                >
                  {isSelected ? 'Formule sélectionnée' : 'Utiliser cette formule'}
                </button>
              </div>
            );
          })}
        </div>

        {/* Parentheses Warning */}
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-5">
          <div className="flex flex-col md:flex-row md:items-center gap-4 justify-between">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900">
                  Attention aux parenthèses sur la calculatrice !
                </h3>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  Tapez toujours les parenthèses, ou effectuez les calculs l’un après l’autre :
                  d’abord la soustraction (touche <span className="font-mono font-semibold">=</span>),
                  puis la division, puis <span className="font-mono font-semibold">× 100</span>.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 shrink-0 font-mono text-xs tabular-nums">
              <div className="rounded-lg border border-rose-200 bg-white px-3.5 py-2.5">
                <div className="text-[11px] font-sans font-semibold text-rose-700 mb-0.5">
                  Faux (sans parenthèses)
                </div>
                <div className="text-slate-800">340 − 310 ÷ 310 × 100 = 240</div>
              </div>
              <div className="rounded-lg border border-emerald-200 bg-white px-3.5 py-2.5">
                <div className="text-[11px] font-sans font-semibold text-emerald-700 mb-0.5">
                  Juste (avec parenthèses)
                </div>
                <div className="text-slate-800">(340 − 310) ÷ 310 × 100 = +9,68 %</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Course Example Table (Magasin de jouets) */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
            3. Exemple concret du cours
          </p>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Évolution des ventes d’un rayon jouets (2019 → 2020)
          </h2>
          <p className="text-sm text-slate-600">
            On compare l’année <span className="font-semibold text-blue-700">2020 ({activeStyle.newLabel})</span>{' '}
            à l’année précédente{' '}
            <span className="font-semibold text-orange-500">2019 ({activeStyle.oldLabel})</span>.
            Cliquez sur une ligne pour afficher le détail du calcul.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Produit</th>
                <th className="py-3 px-4 text-center text-orange-500 bg-orange-50/80">
                  Quantités 2019 ({activeStyle.oldLabel})
                </th>
                <th className="py-3 px-4 text-center text-blue-700 bg-blue-50/80">
                  Quantités 2020 ({activeStyle.newLabel})
                </th>
                <th className="py-3 px-4 text-center">Taux d’évolution</th>
                <th className="py-3 px-4 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {COURSE_TOY_ROWS.map((row) => {
                const rate = computeEvolutionRate(row.val2019, row.val2020) ?? 0;
                const isOpen = expandedRow === row.id;
                const isUp = rate > 0;
                return (
                  <tr
                    key={row.id}
                    onClick={() => setExpandedRow(isOpen ? '' : row.id)}
                    className={`cursor-pointer transition-colors ${
                      row.isTotal
                        ? 'bg-indigo-50/40 font-semibold hover:bg-indigo-50/70'
                        : 'hover:bg-slate-50/70'
                    }`}
                  >
                    <td className="py-3.5 px-4 text-slate-900">
                      <div className={row.isTotal ? 'font-bold' : 'font-medium'}>{row.product}</div>
                    </td>
                    <td
                      className={`py-3.5 px-4 text-center font-mono tabular-nums text-orange-500 ${
                        row.isTotal ? 'bg-orange-100/60' : 'bg-orange-50/60'
                      }`}
                    >
                      {formatNumberFR(row.val2019)}
                    </td>
                    <td
                      className={`py-3.5 px-4 text-center font-mono tabular-nums text-blue-700 ${
                        row.isTotal ? 'bg-blue-100/50' : 'bg-blue-50/50'
                      }`}
                    >
                      {formatNumberFR(row.val2020)}
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono tabular-nums">
                      <span
                        className={`inline-flex items-center justify-center gap-1 font-semibold ${
                          isUp ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {isUp ? (
                          <TrendingUp className="h-3.5 w-3.5" />
                        ) : (
                          <TrendingDown className="h-3.5 w-3.5" />
                        )}
                        {formatPercentFR(rate)}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right text-slate-400">
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4 inline" />
                      ) : (
                        <ChevronDown className="h-4 w-4 inline" />
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Detail card for selected row */}
        {expandedRow && (() => {
          const row = COURSE_TOY_ROWS.find((r) => r.id === expandedRow);
          if (!row) return null;
          const diff = row.val2020 - row.val2019;
          const absDiff = Math.abs(diff);
          const rate = computeEvolutionRate(row.val2019, row.val2020) ?? 0;
          const isUp = rate >= 0;
          return (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-3">
              <div className="text-xs font-semibold text-slate-500">
                Détail du calcul — {row.product}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <FormulaDisplay
                  formulaId={formulaId}
                  size="sm"
                  oldValText={String(row.val2019)}
                  newValText={String(row.val2020)}
                />
                <span
                  className={`font-mono text-base font-bold tabular-nums ${
                    isUp ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  = {formatPercentFR(rate)}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                On remarque une{' '}
                <strong className={isUp ? 'text-emerald-700' : 'text-rose-700'}>
                  {isUp ? 'augmentation' : 'baisse'} de {formatNumberFR(absDiff)} unités
                </strong>{' '}
                entre 2019 ({formatNumberFR(row.val2019)}) et 2020 ({formatNumberFR(row.val2020)}) :
                le taux d’évolution est donc automatiquement{' '}
                <strong className={isUp ? 'text-emerald-700' : 'text-rose-700'}>
                  {isUp ? 'positif (+)' : 'négatif (−)'}
                </strong>
                . Pensez toujours à indiquer le signe <strong>« + »</strong> ou{' '}
                <strong>« − »</strong> devant votre résultat !
              </p>
              {row.pdfNote && (
                <p className="text-xs text-slate-500 flex items-start gap-1.5">
                  <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-indigo-500" />
                  <span>{row.pdfNote}</span>
                </p>
              )}
            </div>
          );
        })()}

        {/* Trap: Never add percentages */}
        <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-5 space-y-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Le piège absolu : ne jamais additionner les pourcentages sur la ligne TOTAL !
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 mt-1">
                Les produits n’ont pas le même poids dans le magasin (850 jeux vidéos contre 310
                poupées). Le taux d’évolution du TOTAL se calcule uniquement avec les deux totaux.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm tabular-nums">
            <div className="rounded-lg border border-rose-200 bg-white p-4">
              <div className="text-xs font-bold text-rose-700 mb-2">
                Erreur fréquente (FAUX)
              </div>
              <div className="relative inline-flex flex-wrap items-center gap-x-1.5 font-sans font-semibold tracking-tight">
                <span className="text-emerald-700">+9,68 %</span>
                <span className="text-slate-600">+</span>
                <span className="text-emerald-700">47,06 %</span>
                <span className="text-rose-700">− 19,05 %</span>
                <span className="text-slate-600">=</span>
                <span className="text-emerald-700 font-bold">{formatPercentFR(wrongSum)}</span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-x-1 top-1/2 h-[1.5px] bg-rose-500/75 -rotate-[2deg]"
                />
              </div>
            </div>
            <div className="rounded-lg border border-emerald-200 bg-white p-4">
              <div className="text-xs font-bold text-emerald-700 mb-2">
                Méthode correcte (JUSTE)
              </div>
              <div className="inline-flex flex-wrap items-center gap-x-1.5 font-sans font-semibold tracking-tight text-slate-800">
                <span>(</span>
                <span className="text-blue-700">2 100</span>
                <span>−</span>
                <span className="text-orange-500">1 790</span>
                <span>) ÷</span>
                <span className="text-orange-500">1 790</span>
                <span>× 100 =</span>
                <span className="text-emerald-700 font-bold">{formatPercentFR(trueTotal)}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How to comment and analyze */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
            4. Méthode Bac Pro : commenter et analyser
          </p>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Transformer un chiffre en analyse commerciale
          </h2>
          <p className="text-sm text-slate-600">
            En examen comme en magasin, calculer ne suffit pas : il faut expliquer ce que révèle le
            pourcentage et proposer une décision adaptée.
          </p>
        </div>

        {/* 4-step method */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              step: '01',
              title: 'Constater',
              desc: 'Donnez le sens, l’amplitude précise (%) et l’écart réel (en € ou en unités) entre les deux périodes.',
            },
            {
              step: '02',
              title: 'Nuancer par le poids',
              desc: 'Un +50 % sur un petit produit pèse moins qu’un −10 % sur la famille leader du magasin.',
            },
            {
              step: '03',
              title: 'Expliquer',
              desc: 'Formulez une hypothèse réaliste : saisonnalité, promotion, concurrence, rupture, prix, implantation.',
            },
            {
              step: '04',
              title: 'Agir',
              desc: 'Proposez une action concrète : réassort, mise en avant, vente additionnelle, ajustement de prix.',
            },
          ].map((item) => (
            <div key={item.step} className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
              <div className="font-mono text-xs font-semibold text-indigo-600">Étape {item.step}</div>
              <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
              <p className="text-xs leading-relaxed text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Vocabulary scale */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-4">Plage du taux</th>
                <th className="py-2.5 px-4">Vocabulaire professionnel</th>
                <th className="py-2.5 px-4">Exemple de phrase</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
              {VOCABULARY_SCALE.map((item) => (
                <tr key={item.range}>
                  <td className="py-2.5 px-4 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                    {item.range}
                  </td>
                  <td className="py-2.5 px-4 font-semibold whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 ${
                        item.tone === 'positive'
                          ? 'text-emerald-700'
                          : item.tone === 'negative'
                            ? 'text-rose-700'
                            : 'text-slate-700'
                      }`}
                    >
                      {item.tone === 'positive' && <TrendingUp className="h-3.5 w-3.5" />}
                      {item.tone === 'negative' && <TrendingDown className="h-3.5 w-3.5" />}
                      {item.tone === 'neutral' && <Minus className="h-3.5 w-3.5" />}
                      {item.term}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-slate-600">{item.example}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
