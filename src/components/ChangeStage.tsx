import { forwardRef, useEffect, useRef, useState } from 'react';
import {
  DENOMINATIONS,
  formatEuro,
  HINTS,
  isNonNegativeIntegerInput,
  sumMoneyCounts,
} from '../data/products';
import type { Denomination, FeedbackState, Operation } from '../types/supermarket';
import { EuroVisual } from './EuroVisual';

interface ChangeStageProps {
  paid: number;
  total: number;
  simpleView?: boolean;
  onBackToPayment: () => void;
  onCompleteSuccess: () => void;
}

export const ChangeStage = forwardRef<HTMLHeadingElement, ChangeStageProps>(
  function ChangeStage(
    { paid, total, simpleView = false, onBackToPayment, onCompleteSuccess },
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
    const [changeCounts, setChangeCounts] = useState<Partial<Record<Denomination, number>>>({});
    const [changeHistory, setChangeHistory] = useState<Denomination[]>([]);
    const [madeFeedback, setMadeFeedback] = useState<FeedbackState | null>(null);
    const [madeSolved, setMadeSolved] = useState(false);

    const makeChangeRef = useRef<HTMLDivElement>(null);
    const makeChangeHeadingRef = useRef<HTMLHeadingElement>(null);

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
      setChangeCounts({});
      setChangeHistory([]);
      setMadeFeedback(null);
      setMadeSolved(false);
    }, [paid, total]);

    const madeAmount = sumMoneyCounts(changeCounts);

    const resetHints = () => {
      setHintVisible(false);
      setHintIndex(0);
      setHintShownText('');
    };

    const handleSelectOperation = (op: 'add' | 'subtract') => {
      setChangeOperation(op);
      setEquationSolved(false);
      setMadeSolved(false);
      setMadeFeedback(null);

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
      setChangeCounts({});
      setChangeHistory([]);
      setMadeFeedback(null);

      if (change === 0) {
        setChangeFeedback({
          message:
            'Σωστά! Επειδή πλήρωσες ακριβώς το κόστος, τα ρέστα είναι 0 € και δεν χρειάζεται να πάρεις χρήματα.',
          good: true,
        });
        setMadeSolved(true);
        return;
      }

      setChangeFeedback({
        message: 'Σωστά! Τώρα σχημάτισε τα ρέστα με χρήματα.',
        good: true,
      });
      setMadeSolved(false);
      requestAnimationFrame(() => {
        const reducedMotion =
          simpleView || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        makeChangeRef.current?.scrollIntoView({
          behavior: reducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
        makeChangeHeadingRef.current?.focus({ preventScroll: true });
      });
    };

    const handleAddChangeMoney = (denom: Denomination) => {
      setChangeCounts((prev) => ({ ...prev, [denom]: (prev[denom] || 0) + 1 }));
      setChangeHistory((prev) => [...prev, denom]);
      setMadeFeedback(null);
      setMadeSolved(false);
    };

    const handleUndoChangeMoney = () => {
      if (changeHistory.length === 0) return;
      const last = changeHistory[changeHistory.length - 1];
      setChangeHistory((prev) => prev.slice(0, -1));
      setChangeCounts((prev) => {
        const nextCount = (prev[last] || 0) - 1;
        const copy = { ...prev };
        if (nextCount <= 0) delete copy[last];
        else copy[last] = nextCount;
        return copy;
      });
      setMadeFeedback(null);
      setMadeSolved(false);
    };

    const handleClearChangeMoney = () => {
      setChangeCounts({});
      setChangeHistory([]);
      setMadeFeedback(null);
      setMadeSolved(false);
    };

    const handleCheckMadeChange = () => {
      if (madeAmount === change) {
        setMadeFeedback({
          message: 'Μπράβο! Σχημάτισες ακριβώς τα ρέστα.',
          good: true,
        });
        setMadeSolved(true);
      } else if (madeAmount < change) {
        setMadeFeedback({
          message: 'Δεν έχεις φτάσει ακόμη το ποσό των ρέστων. Πρόσθεσε χρήματα.',
          good: false,
        });
        setMadeSolved(false);
      } else {
        setMadeFeedback({
          message: 'Έχεις βάλει περισσότερα χρήματα από τα ρέστα. Καθάρισε και ξαναδοκίμασε.',
          good: false,
        });
        setMadeSolved(false);
      }
    };

    return (
      <section id="changeStage" className="stage stage-focus-enter">
        <div className="mb-5 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="mb-1 text-[clamp(1.65rem,3.2vw,2.35rem)] font-black tracking-[-0.035em] [text-wrap:balance]"
            >
              4. Υπολόγισε και σχημάτισε τα ρέστα
            </h2>
            <p className="m-0 text-[var(--muted)]">
              Αφαίρεσε το κόστος της αγοράς από τα χρήματα που πλήρωσες.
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
            equationSolved && change > 0 ? 'opacity-90' : 'focus-panel'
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
              className={`min-h-[50px] flex-1 rounded-xl border-2 px-4 py-2.5 font-black transition ${
                changeOperation === 'add'
                  ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand-dark)] shadow-[inset_0_0_0_1px_var(--brand-dark)]'
                  : 'border-[var(--line)] bg-white text-[var(--ink)] hover:border-[#b7a4f5]'
              }`}
            >
              ＋ Πρόσθεση
            </button>
            <button
              type="button"
              aria-pressed={changeOperation === 'subtract'}
              onClick={() => handleSelectOperation('subtract')}
              className={`min-h-[50px] flex-1 rounded-xl border-2 px-4 py-2.5 font-black transition ${
                changeOperation === 'subtract'
                  ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand-dark)] shadow-[inset_0_0_0_1px_var(--brand-dark)]'
                  : 'border-[var(--line)] bg-white text-[var(--ink)] hover:border-[#b7a4f5]'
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
                    setMadeSolved(false);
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
                    setMadeSolved(false);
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
                    setMadeSolved(false);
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
              <button
                type="button"
                onClick={onCompleteSuccess}
                className="min-h-[48px] rounded-xl bg-[var(--success)] px-5 py-2.5 font-black text-white shadow-[0_7px_15px_rgba(21,128,61,0.2)] transition hover:bg-[#166534]"
              >
                Ολοκλήρωση αγοράς
              </button>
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

        {equationSolved && change > 0 && (
          <div
            ref={makeChangeRef}
            className="surface-shadow focus-panel stage-focus-enter scroll-mt-4 mx-auto mt-6 max-w-[740px] rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[0_18px_50px_rgba(38,49,88,0.09)] sm:p-7"
          >
            <h2
              ref={makeChangeHeadingRef}
              tabIndex={-1}
              className="mb-1 text-[1.45rem] font-black"
            >
              Σχημάτισε τα ρέστα
            </h2>
            <p className="mb-4 text-[var(--muted)]">
              Πάτησε στα χρήματα για να φτιάξεις ακριβώς το ποσό των ρέστων ({formatEuro(change)}).
            </p>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {DENOMINATIONS.map((denom) => {
                const count = changeCounts[denom] || 0;
                return (
                  <button
                    key={denom}
                    type="button"
                    aria-pressed={count > 0}
                    aria-label={`Προσθήκη ${denom} ευρώ`}
                    onClick={() => handleAddChangeMoney(denom)}
                    className={`flex min-h-[190px] flex-col items-center justify-center gap-2 rounded-2xl border-2 px-2.5 py-3.5 transition ${
                      count > 0
                        ? 'border-[var(--brand)] bg-[#f4f1ff] shadow-[inset_0_0_0_1px_var(--brand-dark)]'
                        : 'border-[#dde2ef] bg-[#fbfdfc] hover:-translate-y-0.5 hover:border-[#aaa1f3] hover:bg-[#f4f1ff]'
                    }`}
                  >
                    <EuroVisual value={denom} />
                    <span className="text-[1.45rem] font-black leading-none tabular-nums text-[var(--brand-dark)]">
                      {denom} €
                    </span>
                    <small className="text-[0.95rem] font-extrabold text-[var(--muted)]">
                      {count > 0 ? `Επιλέχθηκαν: ${count}` : 'Προσθήκη'}
                    </small>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 rounded-xl bg-[#f3f5ff] px-4 py-3">
              Έχεις σχηματίσει:{' '}
              <strong className="text-[1.35rem] font-black tabular-nums text-[var(--brand-dark)]">
                {formatEuro(madeAmount)}
              </strong>
            </div>

            <p
              aria-live="polite"
              aria-atomic="true"
              className="my-3 rounded-lg border border-[#c9d3f8] bg-[#f2f4ff] px-3.5 py-2.5 text-[1.1rem] font-black tabular-nums text-[var(--brand-dark)]"
            >
              {changeHistory.length > 0
                ? `${changeHistory.map(formatEuro).join(' + ')} = ${formatEuro(madeAmount)}`
                : 'Η πρόσθεση των χρημάτων θα εμφανιστεί εδώ.'}
            </p>

            <div className="mb-3 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleUndoChangeMoney}
                disabled={changeHistory.length === 0}
                className="min-h-[48px] rounded-xl border border-[var(--line)] bg-[#f0f2f8] px-4 py-2.5 font-black text-[var(--ink)] transition hover:bg-[#e5e8f0] disabled:cursor-not-allowed disabled:opacity-50"
              >
                ↶ Αναίρεση τελευταίου
              </button>
              <button
                type="button"
                onClick={handleClearChangeMoney}
                className="min-h-[48px] rounded-xl border border-[var(--line)] bg-[#f0f2f8] px-4 py-2.5 font-black text-[var(--ink)] transition hover:bg-[#e5e8f0]"
              >
                Καθάρισε τα χρήματα
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCheckMadeChange}
                className="min-h-[48px] rounded-xl bg-[var(--brand)] px-5 py-2.5 font-black text-white shadow-[0_7px_15px_rgba(66,99,235,0.2)] transition hover:bg-[var(--brand-dark)]"
              >
                Έλεγχος χρημάτων
              </button>

              {madeSolved && (
                <button
                  type="button"
                  onClick={onCompleteSuccess}
                  className="min-h-[48px] rounded-xl bg-[var(--success)] px-5 py-2.5 font-black text-white shadow-[0_7px_15px_rgba(21,128,61,0.2)] transition hover:bg-[#166534]"
                >
                  Ολοκλήρωση αγοράς
                </button>
              )}
            </div>

            <p
              aria-live="polite"
              className={`mt-3 min-h-[1.5em] font-extrabold ${
                madeFeedback
                  ? madeFeedback.good
                    ? 'text-[var(--success)]'
                    : 'text-[#c2410c]'
                  : ''
              }`}
            >
              {madeFeedback?.message ?? ''}
            </p>
          </div>
        )}
      </section>
    );
  }
);
