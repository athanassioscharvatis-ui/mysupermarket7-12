import { forwardRef, useEffect, useRef, useState } from 'react';
import {
  buildCashierChangeOffer,
  formatEuro,
  HINTS,
  isNonNegativeIntegerInput,
  type CashierOffer,
  type CashierScenario,
} from '../data/products';
import type {
  CashierFirstOfferMode,
  FeedbackState,
  Operation,
} from '../types/supermarket';
import { EuroVisual } from './EuroVisual';

interface ChangeStageProps {
  paid: number;
  total: number;
  simpleView?: boolean;
  cashierFirstOfferMode?: CashierFirstOfferMode;
  onBackToPayment: () => void;
  onCompleteSuccess: () => void;
}

export const ChangeStage = forwardRef<HTMLHeadingElement, ChangeStageProps>(
  function ChangeStage(
    {
      paid,
      total,
      simpleView = false,
      cashierFirstOfferMode = 'random',
      onBackToPayment,
      onCompleteSuccess,
    },
    headingRef
  ) {
    const change = paid - total;

    const [changeOperation, setChangeOperation] = useState<Operation>(null);
    const [paidInput, setPaidInput] = useState('');
    const [costInput, setCostInput] = useState('');
    const [answerInput, setAnswerInput] = useState('');
    const [changeFeedback, setChangeFeedback] = useState<FeedbackState | null>(null);
    const [hintVisible, setHintVisible] = useState(false);
    const [hintIndex, setHintIndex] = useState(0);
    const [hintShownText, setHintShownText] = useState('');

    const [equationSolved, setEquationSolved] = useState(false);

    const [cashierOffer, setCashierOffer] = useState<CashierOffer | null>(null);
    const [countedIndices, setCountedIndices] = useState<Set<number>>(() => new Set());
    const [cashierOfferedInput, setCashierOfferedInput] = useState('');
    const [cashierVerdict, setCashierVerdict] = useState<CashierScenario | null>(null);
    const [cashierDiffInput, setCashierDiffInput] = useState('');
    const [cashierFeedback, setCashierFeedback] = useState<FeedbackState | null>(null);
    const [cashierHintVisible, setCashierHintVisible] = useState(false);
    const [cashierHintIndex, setCashierHintIndex] = useState(0);
    const [cashierHintText, setCashierHintText] = useState('');
    const [cashierSolved, setCashierSolved] = useState(false);
    const [firstOfferWasExact, setFirstOfferWasExact] = useState(false);
    const [usedOfferedTotals, setUsedOfferedTotals] = useState<number[]>([]);

    const cashierCheckRef = useRef<HTMLDivElement>(null);
    const cashierHeadingRef = useRef<HTMLHeadingElement>(null);

    const resetCashierState = (offer: CashierOffer | null) => {
      setCashierOffer(offer);
      setCountedIndices(new Set());
      setCashierOfferedInput('');
      setCashierVerdict(null);
      setCashierDiffInput('');
      setCashierFeedback(null);
      setCashierHintVisible(false);
      setCashierHintIndex(0);
      setCashierHintText('');
      setCashierSolved(false);
      if (offer === null) {
        setFirstOfferWasExact(false);
        setUsedOfferedTotals([]);
      }
    };

    useEffect(() => {
      setChangeOperation(null);
      setPaidInput('');
      setCostInput('');
      setAnswerInput('');
      setChangeFeedback(null);
      setHintVisible(false);
      setHintIndex(0);
      setHintShownText('');
      setEquationSolved(false);
      resetCashierState(null);
    }, [paid, total]);

    const resetHints = () => {
      setHintVisible(false);
      setHintIndex(0);
      setHintShownText('');
    };

    const focusSection = (
      container: HTMLDivElement | null,
      heading: HTMLHeadingElement | null
    ) => {
      requestAnimationFrame(() => {
        const reducedMotion =
          simpleView || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        container?.scrollIntoView({
          behavior: reducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
        heading?.focus({ preventScroll: true });
      });
    };

    const handleSelectOperation = (op: 'add' | 'subtract') => {
      setChangeOperation(op);
      setEquationSolved(false);
      resetCashierState(null);

      if (op === 'subtract') {
        resetHints();
        setPaidInput('');
        setCostInput('');
        setAnswerInput('');
        setChangeFeedback({
          message: 'Σωστά. Αφαίρεσε το κόστος από τα χρήματα που πλήρωσες.',
          good: true,
        });
      } else {
        setHintVisible(true);
        setChangeFeedback({
          message: 'Δοκίμασε ξανά. Για να βρεις τα ρέστα, αφαίρεσε το κόστος από τα χρήματα που πλήρωσες.',
          good: false,
        });
      }
    };

    const handleShowNextHint = () => {
      const hints = HINTS.change;
      const idx = Math.min(hintIndex, hints.length - 1);
      setHintShownText(hints[idx]);
      setHintIndex((prev) => prev + 1);
    };

    const handleCheckChangeEquation = () => {
      if (!changeOperation) {
        setChangeFeedback({
          message: 'Πρώτα διάλεξε ποια πράξη χρειάζεται.',
          good: false,
        });
        return;
      }

      if (changeOperation !== 'subtract') {
        setHintVisible(true);
        setChangeFeedback({
          message: 'Σκέψου ξανά: για τα ρέστα βρίσκουμε τη διαφορά.',
          good: false,
        });
        return;
      }

      if (
        !isNonNegativeIntegerInput(paidInput) ||
        !isNonNegativeIntegerInput(costInput) ||
        !isNonNegativeIntegerInput(answerInput)
      ) {
        setChangeFeedback({
          message: 'Συμπλήρωσε και τα τρία κουτάκια με ολόκληρα ποσά σε ευρώ.',
          good: false,
        });
        return;
      }

      const enteredPaid = Number(paidInput.trim());
      const enteredCost = Number(costInput.trim());
      const enteredAnswer = Number(answerInput.trim());

      if (enteredPaid !== paid || enteredCost !== total || enteredAnswer !== change) {
        setHintVisible(true);
        setChangeFeedback({
          message: 'Έλεγξε τα ποσά που πλήρωσες και το κόστος της αγοράς και αφαίρεσε σωστά.',
          good: false,
        });
        return;
      }

      resetHints();
      setEquationSolved(true);

      if (change === 0) {
        resetCashierState(null);
        setChangeFeedback({
          message:
            'Σωστά! Επειδή πλήρωσες ακριβώς το κόστος, τα ρέστα είναι 0 € και δεν χρειάζεται να πάρεις χρήματα.',
          good: true,
        });
        return;
      }

      const firstOffer = buildCashierChangeOffer(change, {
        forceScenario:
          cashierFirstOfferMode === 'random' ? undefined : cashierFirstOfferMode,
      });
      setFirstOfferWasExact(firstOffer.scenario === 'exact');
      setUsedOfferedTotals([firstOffer.offeredTotal]);
      resetCashierState(firstOffer);
      setChangeFeedback({
        message: 'Σωστά! Τώρα έλεγξε τα ρέστα που σου έδωσε ο ταμίας.',
        good: true,
      });
      focusSection(cashierCheckRef.current, cashierHeadingRef.current);
    };

    const handleToggleCountedItem = (index: number) => {
      setCountedIndices((prev) => {
        const next = new Set(prev);
        if (next.has(index)) next.delete(index);
        else next.add(index);
        return next;
      });
    };

    const handleSelectVerdict = (verdict: CashierScenario) => {
      setCashierVerdict(verdict);
      setCashierFeedback(null);
      setCashierSolved(false);
      if (verdict === 'exact') {
        setCashierDiffInput('');
      }
    };

    const handleShowCashierHint = () => {
      const hints = HINTS.cashierCheck;
      const idx = Math.min(cashierHintIndex, hints.length - 1);
      setCashierHintText(hints[idx]);
      setCashierHintIndex((prev) => prev + 1);
    };

    const handleCheckCashierOffer = () => {
      if (!cashierOffer) return;

      if (!isNonNegativeIntegerInput(cashierOfferedInput)) {
        setCashierHintVisible(true);
        setCashierFeedback({
          message: 'Γράψε πρώτα πόσα € σου έδωσε ο ταμίας.',
          good: false,
        });
        setCashierSolved(false);
        return;
      }

      const enteredOffered = Number(cashierOfferedInput.trim());
      if (enteredOffered !== cashierOffer.offeredTotal) {
        setCashierHintVisible(true);
        setCashierFeedback({
          message:
            'Έλεγξε ξανά το μέτρημα. Πάτησε κάθε νόμισμα και χαρτονόμισμα για να τα μετρήσεις ένα-ένα.',
          good: false,
        });
        setCashierSolved(false);
        return;
      }

      if (!cashierVerdict) {
        setCashierFeedback({
          message: 'Διάλεξε αν τα ρέστα είναι σωστά, λιγότερα ή περισσότερα.',
          good: false,
        });
        setCashierSolved(false);
        return;
      }

      if (cashierVerdict !== cashierOffer.scenario) {
        setCashierHintVisible(true);
        setCashierFeedback({
          message: `Σύγκρινε τα ${formatEuro(cashierOffer.offeredTotal)} που σου έδωσε με τα ${formatEuro(change)} που έπρεπε να πάρεις.`,
          good: false,
        });
        setCashierSolved(false);
        return;
      }

      if (cashierOffer.scenario !== 'exact') {
        if (!isNonNegativeIntegerInput(cashierDiffInput)) {
          setCashierHintVisible(true);
          setCashierFeedback({
            message:
              cashierOffer.scenario === 'less'
                ? 'Συμπλήρωσε πόσα € λείπουν από τα ρέστα.'
                : 'Συμπλήρωσε πόσα € περισσεύουν από τα ρέστα.',
            good: false,
          });
          setCashierSolved(false);
          return;
        }

        const enteredDiff = Number(cashierDiffInput.trim());
        if (enteredDiff !== cashierOffer.diff) {
          setCashierHintVisible(true);
          setCashierFeedback({
            message: `Βρες τη διαφορά ανάμεσα στα ${formatEuro(change)} (σωστά ρέστα) και στα ${formatEuro(cashierOffer.offeredTotal)} (ποσό ταμία).`,
            good: false,
          });
          setCashierSolved(false);
          return;
        }
      }

      setCashierHintVisible(false);
      setCashierSolved(true);
      if (cashierOffer.scenario === 'exact') {
        setCashierFeedback({
          message: `Μπράβο! Έλεγξες σωστά ότι ο ταμίας σού έδωσε ακριβώς ${formatEuro(change)}.`,
          good: true,
        });
      } else if (cashierOffer.scenario === 'less') {
        setCashierFeedback({
          message: `Μπράβο! Κατάλαβες ότι ο ταμίας σού έδωσε ${formatEuro(cashierOffer.offeredTotal)} αντί για ${formatEuro(change)} — λείπουν ${formatEuro(cashierOffer.diff)}.`,
          good: true,
        });
      } else {
        setCashierFeedback({
          message: `Μπράβο! Κατάλαβες ότι ο ταμίας σού έδωσε ${formatEuro(cashierOffer.offeredTotal)} αντί για ${formatEuro(change)} — περισσεύουν ${formatEuro(cashierOffer.diff)}.`,
          good: true,
        });
      }
    };

    const handleNewCashierTrial = () => {
      const nextOffer = buildCashierChangeOffer(change, {
        excludeExact: firstOfferWasExact,
        excludeTotals: usedOfferedTotals,
      });
      setUsedOfferedTotals((prev) => [...prev, nextOffer.offeredTotal]);
      resetCashierState(nextOffer);
    };

    const showCashierCheck = equationSolved && change > 0 && cashierOffer !== null;

    return (
      <section id="changeStage" className="stage stage-focus-enter">
        <div className="mb-5 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="mb-1 text-[clamp(1.65rem,3.2vw,2.35rem)] font-black tracking-[-0.035em] [text-wrap:balance]"
            >
              4. Υπολόγισε και έλεγξε τα ρέστα
            </h2>
            <p className="m-0 text-[var(--muted)]">
              Αφαίρεσε το κόστος από τα χρήματα που πλήρωσες και έλεγξε αν ο ταμίας σού έδωσε σωστά ρέστα.
            </p>
          </div>
          <button
            type="button"
            onClick={onBackToPayment}
            aria-label="Επιστροφή στην πληρωμή χωρίς να χαθεί η επιλογή χρημάτων"
            className="min-h-[48px] w-full shrink-0 whitespace-nowrap rounded-xl border border-[var(--line)] bg-[#f0f2f8] px-4 py-2.5 text-[0.95rem] font-black text-[var(--ink)] transition hover:bg-[#e5e8f0] sm:w-auto"
          >
            ← Πίσω στην πληρωμή
          </button>
        </div>

        <div
          className={`surface-shadow mx-auto max-w-[740px] rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[0_18px_50px_rgba(38,49,88,0.09)] sm:p-7 ${
            showCashierCheck ? 'opacity-90' : 'focus-panel'
          }`}
        >
          <details className="mb-5 rounded-xl border border-[#ddd6fe] bg-[#f7f5ff] px-4 py-3">
            <summary className="cursor-pointer font-black text-[var(--brand-dark)]">
              Δες ένα παράδειγμα
            </summary>
            <p className="mt-2 text-[0.96rem] leading-snug text-[var(--ink)]">
              Αν πλήρωσα 10 € και η αγορά κόστισε 7 €, αφαιρώ:{' '}
              <strong>10 € − 7 € = 3 €</strong> ρέστα.
            </p>
          </details>

          <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-[13px] bg-[#f3f5ff] px-4 py-3.5">
              <span className="block text-[0.95rem] text-[var(--muted)]">Πλήρωσες</span>
              <strong className="block text-[1.5rem] font-black tabular-nums text-[var(--brand-dark)]">
                {formatEuro(paid)}
              </strong>
            </div>
            <div className="rounded-[13px] bg-[#f3f5ff] px-4 py-3.5">
              <span className="block text-[0.95rem] text-[var(--muted)]">Κόστος αγοράς</span>
              <strong className="block text-[1.5rem] font-black tabular-nums text-[var(--brand-dark)]">
                {formatEuro(total)}
              </strong>
            </div>
          </div>

          <h3 className="mb-3 text-[1.15rem] font-black">
            Ποια πράξη χρειάζεται για να βρεις τα ρέστα;
          </h3>
          <div className="mb-5 flex gap-3">
            <button
              type="button"
              aria-pressed={changeOperation === 'add'}
              onClick={() => handleSelectOperation('add')}
              className={`min-h-[50px] flex-1 rounded-xl border-2 bg-[#32a46d] px-4 py-2.5 font-black text-white transition hover:brightness-95 ${
                changeOperation === 'add'
                  ? 'border-[#0f172a] ring-4 ring-[#32a46d]/35 shadow-md'
                  : 'border-[#247a50]'
              }`}
            >
              ＋ Πρόσθεση
            </button>
            <button
              type="button"
              aria-pressed={changeOperation === 'subtract'}
              onClick={() => handleSelectOperation('subtract')}
              className={`min-h-[50px] flex-1 rounded-xl border-2 bg-[#de7b7b] px-4 py-2.5 font-black text-white transition hover:brightness-95 ${
                changeOperation === 'subtract'
                  ? 'border-[#0f172a] ring-4 ring-[#de7b7b]/35 shadow-md'
                  : 'border-[#b95b5b]'
              }`}
            >
              − Αφαίρεση
            </button>
          </div>

          {changeOperation === 'subtract' && (
            <div className="mb-4">
              <label
                htmlFor="changeAnswer"
                className="mb-2.5 block font-extrabold text-[var(--ink)]"
              >
                Γράψε τα ρέστα σε ευρώ:
              </label>
              <div
                className="flex flex-wrap items-center gap-2.5"
                aria-label="Πράξη για τα ρέστα"
              >
                <input
                  type="number"
                  min={0}
                  step={1}
                  inputMode="numeric"
                  placeholder="?"
                  aria-label="Ποσό που πλήρωσες σε ευρώ"
                  value={paidInput}
                  onChange={(e) => {
                    setPaidInput(e.target.value);
                    setEquationSolved(false);
                    resetCashierState(null);
                  }}
                  className="min-h-[64px] w-[110px] rounded-xl border-2 border-[var(--brand)] bg-white px-3 py-2 text-center text-[1.4rem] font-black tabular-nums text-[var(--brand-dark)]"
                />
                <span className="text-[1.6rem] font-black text-[var(--ink)]" aria-hidden="true">
                  −
                </span>
                <input
                  type="number"
                  min={0}
                  step={1}
                  inputMode="numeric"
                  placeholder="?"
                  aria-label="Κόστος αγοράς σε ευρώ"
                  value={costInput}
                  onChange={(e) => {
                    setCostInput(e.target.value);
                    setEquationSolved(false);
                    resetCashierState(null);
                  }}
                  className="min-h-[64px] w-[110px] rounded-xl border-2 border-[var(--brand)] bg-white px-3 py-2 text-center text-[1.4rem] font-black tabular-nums text-[var(--brand-dark)]"
                />
                <span className="text-[1.6rem] font-black text-[var(--ink)]" aria-hidden="true">
                  =
                </span>
                <input
                  id="changeAnswer"
                  type="number"
                  min={0}
                  step={1}
                  inputMode="numeric"
                  placeholder="?"
                  aria-label="Ρέστα σε ευρώ"
                  value={answerInput}
                  onChange={(e) => {
                    setAnswerInput(e.target.value);
                    setEquationSolved(false);
                    resetCashierState(null);
                  }}
                  className="min-h-[64px] w-[110px] rounded-xl border-2 border-[var(--brand)] bg-white px-3 py-2 text-center text-[1.4rem] font-black tabular-nums text-[var(--brand-dark)]"
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCheckChangeEquation}
              className="min-h-[48px] rounded-xl bg-[var(--brand)] px-5 py-2.5 font-black text-white shadow-[0_7px_15px_rgba(66,99,235,0.2)] transition hover:bg-[var(--brand-dark)]"
            >
              Έλεγχος απάντησης
            </button>

            {equationSolved && change === 0 && (
              <div className="flex flex-col items-start gap-2">
                <button
                  type="button"
                  onClick={onCompleteSuccess}
                  className="min-h-[48px] rounded-xl bg-[var(--success)] px-5 py-2.5 font-black text-white shadow-[0_7px_15px_rgba(21,128,61,0.2)] transition hover:bg-[#166534]"
                >
                  Ολοκλήρωση αγοράς
                </button>
                <p className="m-0 text-[0.86rem] font-semibold text-[var(--muted)]">
                  Για εξάσκηση στον έλεγχο ρέστων, επίλεξε «Επιπλέον ποσό πληρωμής» από τις Ρυθμίσεις εκπαιδευτικού.
                </p>
              </div>
            )}
          </div>

          <p
            aria-live="polite"
            className={`mt-3.5 min-h-[1.5em] font-extrabold ${
              changeFeedback
                ? changeFeedback.good
                  ? 'text-[var(--success)]'
                  : 'text-[#c2410c]'
                : ''
            }`}
          >
            {changeFeedback?.message ?? ''}
          </p>

          {hintVisible && (
            <div className="mt-2">
              <button
                type="button"
                onClick={handleShowNextHint}
                disabled={hintIndex >= HINTS.change.length}
                className="min-h-[46px] rounded-xl border border-[var(--line)] bg-[#f0f2f8] px-4 py-2 font-black text-[var(--ink)] transition hover:bg-[#e5e8f0] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Χρειάζομαι βοήθεια
              </button>
              {hintShownText && (
                <p
                  aria-live="polite"
                  className="mt-2.5 rounded-lg border border-[var(--warn-border)] bg-[var(--warn-bg)] px-3.5 py-2.5 font-extrabold text-[var(--warn-text)]"
                >
                  {hintShownText}
                </p>
              )}
            </div>
          )}
        </div>

        {showCashierCheck && cashierOffer && (
          <div
            ref={cashierCheckRef}
            className="surface-shadow focus-panel stage-focus-enter scroll-mt-4 mx-auto mt-6 max-w-[740px] rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[0_18px_50px_rgba(38,49,88,0.09)] sm:p-7"
          >
            <h2
              ref={cashierHeadingRef}
              tabIndex={-1}
              className="mb-1 text-[1.45rem] font-black"
            >
              Έλεγξε τα ρέστα που σου έδωσε ο ταμίας
            </h2>
            <p className="mb-4 text-[var(--muted)]">
              Έπρεπε να πάρεις <strong className="text-[var(--brand-dark)]">{formatEuro(change)}</strong>.
              Μέτρησε τα χρήματα που σου έδωσε ο ταμίας (πάτησε πάνω τους αν θέλεις να τα σημειώνεις).
            </p>

            <div
              className="mb-5 grid grid-cols-2 gap-3 rounded-2xl border border-[#dde2ef] bg-[#f7f9ff] p-3.5 sm:grid-cols-3"
              aria-label="Χρήματα που έδωσε ο ταμίας"
            >
              {cashierOffer.items.map((denom, idx) => {
                const isCounted = countedIndices.has(idx);
                return (
                  <button
                    key={`${denom}-${idx}`}
                    type="button"
                    aria-pressed={isCounted}
                    aria-label={`${denom} ευρώ${isCounted ? ' — μετρήθηκε' : ''}`}
                    onClick={() => handleToggleCountedItem(idx)}
                    className={`flex min-h-[175px] flex-col items-center justify-center gap-2 rounded-2xl border-2 px-2.5 py-3 transition ${
                      isCounted
                        ? 'border-[var(--success)] bg-[var(--success-soft)] shadow-[inset_0_0_0_1px_var(--success)]'
                        : 'border-[#dde2ef] bg-white hover:border-[#aaa1f3]'
                    }`}
                  >
                    <div className="flex w-full items-center justify-center rounded-xl bg-white/85 px-2 py-1.5 ring-1 ring-inset ring-slate-200/70">
                      <EuroVisual value={denom} />
                    </div>
                    <span className="text-[1.35rem] font-black leading-none tabular-nums text-[var(--brand-dark)]">
                      {denom} €
                    </span>
                    <small
                      className={`text-[0.88rem] font-extrabold ${
                        isCounted ? 'text-[var(--success)]' : 'text-[var(--muted)]'
                      }`}
                    >
                      {isCounted ? '✓ Μετρήθηκε' : 'Πάτησε για μέτρημα'}
                    </small>
                  </button>
                );
              })}
            </div>

            <div className="mb-5">
              <label
                htmlFor="cashierOfferedTotal"
                className="mb-2 block font-extrabold text-[var(--ink)]"
              >
                1. Πόσα € σου έδωσε ο ταμίας;
              </label>
              <div className="flex items-center gap-2.5">
                <input
                  id="cashierOfferedTotal"
                  type="number"
                  min={0}
                  step={1}
                  inputMode="numeric"
                  placeholder="?"
                  value={cashierOfferedInput}
                  onChange={(e) => {
                    setCashierOfferedInput(e.target.value);
                    setCashierSolved(false);
                    setCashierFeedback(null);
                  }}
                  className="min-h-[60px] w-[130px] rounded-xl border-2 border-[var(--brand)] bg-white px-3 py-2 text-center text-[1.4rem] font-black tabular-nums text-[var(--brand-dark)]"
                />
                <span className="text-[1.4rem] font-black text-[var(--ink)]">€</span>
              </div>
            </div>

            <div className="mb-5">
              <p className="mb-2.5 font-extrabold text-[var(--ink)]">
                2. Τι παρατηρείς για τα ρέστα;
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <button
                  type="button"
                  aria-pressed={cashierVerdict === 'exact'}
                  onClick={() => handleSelectVerdict('exact')}
                  className={`min-h-[52px] rounded-xl border-2 px-3.5 py-2.5 text-[0.95rem] font-black transition ${
                    cashierVerdict === 'exact'
                      ? 'border-[var(--success)] bg-[var(--success-soft)] text-[var(--success)] shadow-[inset_0_0_0_1px_var(--success)]'
                      : 'border-[var(--line)] bg-white text-[var(--ink)] hover:border-[#b7a4f5]'
                  }`}
                >
                  ✓ Είναι σωστά
                </button>
                <button
                  type="button"
                  aria-pressed={cashierVerdict === 'less'}
                  onClick={() => handleSelectVerdict('less')}
                  className={`min-h-[52px] rounded-xl border-2 px-3.5 py-2.5 text-[0.95rem] font-black transition ${
                    cashierVerdict === 'less'
                      ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand-dark)] shadow-[inset_0_0_0_1px_var(--brand-dark)]'
                      : 'border-[var(--line)] bg-white text-[var(--ink)] hover:border-[#b7a4f5]'
                  }`}
                >
                  ↓ Μου έδωσε λιγότερα
                </button>
                <button
                  type="button"
                  aria-pressed={cashierVerdict === 'more'}
                  onClick={() => handleSelectVerdict('more')}
                  className={`min-h-[52px] rounded-xl border-2 px-3.5 py-2.5 text-[0.95rem] font-black transition ${
                    cashierVerdict === 'more'
                      ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand-dark)] shadow-[inset_0_0_0_1px_var(--brand-dark)]'
                      : 'border-[var(--line)] bg-white text-[var(--ink)] hover:border-[#b7a4f5]'
                  }`}
                >
                  ↑ Μου έδωσε περισσότερα
                </button>
              </div>
            </div>

            {(cashierVerdict === 'less' || cashierVerdict === 'more') && (
              <div className="mb-5">
                <label
                  htmlFor="cashierDiffInput"
                  className="mb-2 block font-extrabold text-[var(--ink)]"
                >
                  {cashierVerdict === 'less' ? '3. Πόσα € λείπουν;' : '3. Πόσα € περισσεύουν;'}
                </label>
                <div className="flex items-center gap-2.5">
                  <input
                    id="cashierDiffInput"
                    type="number"
                    min={1}
                    step={1}
                    inputMode="numeric"
                    placeholder="?"
                    value={cashierDiffInput}
                    onChange={(e) => {
                      setCashierDiffInput(e.target.value);
                      setCashierSolved(false);
                      setCashierFeedback(null);
                    }}
                    className="min-h-[60px] w-[130px] rounded-xl border-2 border-[var(--brand)] bg-white px-3 py-2 text-center text-[1.4rem] font-black tabular-nums text-[var(--brand-dark)]"
                  />
                  <span className="text-[1.4rem] font-black text-[var(--ink)]">€</span>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCheckCashierOffer}
                className="min-h-[48px] rounded-xl bg-[var(--brand)] px-5 py-2.5 font-black text-white shadow-[0_7px_15px_rgba(66,99,235,0.2)] transition hover:bg-[var(--brand-dark)]"
              >
                Έλεγχος ταμία
              </button>

              {cashierSolved && (
                <>
                  <button
                    type="button"
                    onClick={onCompleteSuccess}
                    className="min-h-[48px] rounded-xl bg-[var(--success)] px-5 py-2.5 font-black text-white shadow-[0_7px_15px_rgba(21,128,61,0.2)] transition hover:bg-[#166534]"
                  >
                    Ολοκλήρωση αγοράς
                  </button>
                  <button
                    type="button"
                    onClick={handleNewCashierTrial}
                    className="min-h-[48px] rounded-xl border border-[var(--line)] bg-[#f0f2f8] px-4 py-2.5 font-black text-[var(--ink)] transition hover:bg-[#e5e8f0]"
                  >
                    ↻ Άλλο παράδειγμα ταμία
                  </button>
                </>
              )}
            </div>

            <p
              aria-live="polite"
              className={`mt-3.5 min-h-[1.5em] font-extrabold ${
                cashierFeedback
                  ? cashierFeedback.good
                    ? 'text-[var(--success)]'
                    : 'text-[#c2410c]'
                  : ''
              }`}
            >
              {cashierFeedback?.message ?? ''}
            </p>

            {cashierHintVisible && (
              <div className="mt-2">
                <button
                  type="button"
                  onClick={handleShowCashierHint}
                  disabled={cashierHintIndex >= HINTS.cashierCheck.length}
                  className="min-h-[46px] rounded-xl border border-[var(--line)] bg-[#f0f2f8] px-4 py-2 font-black text-[var(--ink)] transition hover:bg-[#e5e8f0] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Χρειάζομαι βοήθεια
                </button>
                {cashierHintText && (
                  <p
                    aria-live="polite"
                    className="mt-2.5 rounded-lg border border-[var(--warn-border)] bg-[var(--warn-bg)] px-3.5 py-2.5 font-extrabold text-[var(--warn-text)]"
                  >
                    {cashierHintText}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </section>
    );
  }
);
