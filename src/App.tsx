import {useEffect, useState} from 'react';
import {
  Award,
  BookOpen,
  Calculator,
  FileText,
  Lock,
  SlidersHorizontal,
} from 'lucide-react';
import {CourseTab} from './components/CourseTab';
import {SimulatorTab} from './components/SimulatorTab';
import {ExercisesTab} from './components/ExercisesTab';
import {CaseStudyTab} from './components/CaseStudyTab';
import {EvaluationTab} from './components/EvaluationTab';
import {FormulaStyleId, StudentProgress, TabId} from './types';

const STORAGE_KEY_FORMULA = 'taux_evolution_formula_v1';
const STORAGE_KEY_PROGRESS = 'taux_evolution_progress_v1';

const INITIAL_PROGRESS: StudentProgress = {
  completedExercises: [],
  caseCompletedSteps: [],
  bestEvalScore: null,
  lastEvalDate: null,
  evalAttempts: 0,
};

const NAV_TABS: {id: TabId; label: string; icon: typeof BookOpen}[] = [
  {id: 'cours', label: 'Présentation et cours', icon: BookOpen},
  {id: 'simulateur', label: 'Simulateur interactif', icon: SlidersHorizontal},
  {id: 'exercices', label: "Exercices d'entraînement", icon: Calculator},
  {id: 'cas', label: 'Étude de cas guidée', icon: FileText},
  {id: 'evaluation', label: 'Évaluation des compétences', icon: Award},
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('cours');
  const [isEvalLocked, setIsEvalLocked] = useState(false);

  const [formulaId, setFormulaId] = useState<FormulaStyleId>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_FORMULA);
      if (saved === 'nn1' || saved === 'avant_apres' || saved === 'debut_fin') {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'nn1';
  });

  const [progress, setProgress] = useState<StudentProgress>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PROGRESS);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StudentProgress>;
        return {
          completedExercises: Array.isArray(parsed.completedExercises)
            ? parsed.completedExercises
            : [],
          caseCompletedSteps: Array.isArray(parsed.caseCompletedSteps)
            ? parsed.caseCompletedSteps
            : [],
          bestEvalScore:
            typeof parsed.bestEvalScore === 'number' ? parsed.bestEvalScore : null,
          lastEvalDate:
            typeof parsed.lastEvalDate === 'string' ? parsed.lastEvalDate : null,
          evalAttempts:
            typeof parsed.evalAttempts === 'number' ? parsed.evalAttempts : 0,
        };
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_PROGRESS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_FORMULA, formulaId);
    } catch {
      // ignore storage errors
    }
  }, [formulaId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PROGRESS, JSON.stringify(progress));
    } catch {
      // ignore storage errors
    }
  }, [progress]);

  const handleCompleteExercise = (id: string) => {
    setProgress((prev) =>
      prev.completedExercises.includes(id)
        ? prev
        : {...prev, completedExercises: [...prev.completedExercises, id]}
    );
  };

  const handleCompleteCaseStep = (step: number) => {
    setProgress((prev) =>
      prev.caseCompletedSteps.includes(step)
        ? prev
        : {...prev, caseCompletedSteps: [...prev.caseCompletedSteps, step]}
    );
  };

  const handleFinishEvaluation = (score: number) => {
    setProgress((prev) => ({
      ...prev,
      evalAttempts: prev.evalAttempts + 1,
      bestEvalScore:
        prev.bestEvalScore === null ? score : Math.max(prev.bestEvalScore, score),
      lastEvalDate: new Date().toISOString(),
    }));
  };

  const handleNavigate = (tab: TabId) => {
    if (isEvalLocked && tab !== 'evaluation') return;
    setActiveTab(tab);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Hero Banner */}
      <header className="bg-gradient-to-b from-[#008EE0] to-[#C8E8F9] no-print">
        <div className="mx-auto max-w-5xl px-5 sm:px-8 py-9 sm:py-11 text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-wide uppercase text-white drop-shadow-xs leading-tight">
            LE TAUX D’ÉVOLUTION
          </h1>
          <div className="mx-auto my-4 sm:my-5 max-w-4xl border-t border-white/60" />
          <p className="text-base sm:text-lg lg:text-xl font-bold text-[#083358] leading-snug">
            « Mesurer une évolution et interpréter ses résultats »
          </p>
          <p className="mx-auto mt-2.5 max-w-3xl text-sm sm:text-base font-medium text-[#0b3d66] leading-relaxed">
            Calculez un taux d’évolution, comprenez sa signification et apprenez à commenter les
            résultats dans une situation professionnelle.
          </p>
        </div>
      </header>

      {/* Primary 5-tab navigation bar */}
      <nav
        className="border-b border-slate-200 bg-white sticky top-0 z-20 no-print"
        aria-label="Modules de l’application"
      >
        <div className="mx-auto max-w-6xl px-3 sm:px-6">
          <div className="flex items-center justify-start lg:justify-center gap-1.5 sm:gap-2 overflow-x-auto py-3">
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              const isDisabled = isEvalLocked && tab.id !== 'evaluation';
              return (
                <button
                  key={tab.id}
                  type="button"
                  disabled={isDisabled}
                  title={
                    isDisabled
                      ? 'Terminez votre évaluation pour accéder aux autres onglets'
                      : undefined
                  }
                  onClick={() => handleNavigate(tab.id)}
                  className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#4f46e5] text-white shadow-xs cursor-pointer'
                      : isDisabled
                        ? 'text-slate-400 bg-slate-50 cursor-not-allowed opacity-65'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 cursor-pointer'
                  }`}
                >
                  {isDisabled ? (
                    <Lock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  ) : (
                    <Icon className="h-4 w-4 shrink-0" />
                  )}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 lg:px-8 py-7 sm:py-9 space-y-6">
        {activeTab === 'cours' && (
          <CourseTab
            formulaId={formulaId}
            onSelectFormula={setFormulaId}
          />
        )}

        {activeTab === 'simulateur' && <SimulatorTab formulaId={formulaId} />}

        {activeTab === 'exercices' && (
          <ExercisesTab
            formulaId={formulaId}
            onComplete={handleCompleteExercise}
          />
        )}

        {activeTab === 'cas' && (
          <CaseStudyTab
            formulaId={formulaId}
            completedSteps={progress.caseCompletedSteps}
            onCompleteStep={handleCompleteCaseStep}
          />
        )}

        {activeTab === 'evaluation' && (
          <EvaluationTab
            formulaId={formulaId}
            bestScore={progress.bestEvalScore}
            attempts={progress.evalAttempts}
            onFinishEvaluation={handleFinishEvaluation}
            onLockChange={setIsEvalLocked}
          />
        )}
      </main>

      {/* Footer across all pages */}
      <footer className="border-t border-slate-200 bg-white no-print">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-6 text-center space-y-1.5">
          <p className="text-sm font-bold text-slate-900">
            Réalisé par F. AIGON – Enseignant Éco-Gestion pour les sections de Commerce &amp; de
            Vente en formation professionnelle
          </p>
          <p className="text-xs sm:text-sm text-slate-500">
            Cette application permet aux élèves de s&apos;entraîner à déterminer le taux
            d&apos;évolution d&apos;un indicateur sur une période et à l&apos;analyser.
          </p>
        </div>
      </footer>
    </div>
  );
}
