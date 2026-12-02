import { forwardRef, useState } from 'react';
import { DENOMINATIONS, formatEuro, sumMoneyCounts } from '../data/products';
import type { Denomination, FeedbackState } from '../types/supermarket';
import { EuroVisual } from './EuroVisual';

interface PaymentStageProps {
  total: number;
  paymentExtra: number;
  onBackToCalculation: () => void;
  onPaymentComplete: (paidAmount: number) => void;
}

export const PaymentStage = forwardRef<HTMLHeadingElement, PaymentStageProps>(
  function PaymentStage({ total, paymentExtra, onBackToCalculation, onPaymentComplete }, headingRef) {
    const [counts, setCounts] = useState<Partial<Record<Denomination, number>>>({});
    const [history, setHistory] = useState<Denomination[]>([]);
    const [feedback, setFeedback] = useState<FeedbackState | null>(null);

    const paid = sumMoneyCounts(counts);
    const target = total + paymentExtra;

    const handleAddMoney = (denom: Denomination) => {
      setCounts((prev) => ({ ...prev, [denom]: (prev[denom] || 0) + 1 }));
      setHistory((prev) => [...prev, denom]);
      setFeedback(null);
    };

    const handleUndoMoney = () => {
      if (history.length === 0) return;
      const last = history[history.length - 1];
      setHistory((prev) => prev.slice(0, -1));
      setCounts((prev) => {
        const nextCount = (prev[last] || 0) - 1;
        const copy = { ...prev };
        if (nextCount <= 0) delete copy[last];
        else copy[last] = nextCount;
        return copy;
      });
      setFeedback(null);
    };

    const handleClearMoney = () => {
      setCounts({});
      setHistory([]);
      setFeedback(null);
    };

    const handleCheckPayment = () => {
      if (paid === 0) {
        setFeedback({
          message: 'Διάλεξε πρώτα τα χρήματα με τα οποία θα πληρώσεις.',
          good: false,
        });
        return;
      }
      if (paid < target) {
        setFeedback({
          message: `Έχεις επιλέξει ${formatEuro(paid)}. Πρόσθεσε χρήματα μέχρι να φτάσεις τον στόχο των ${formatEuro(target)}.`,
          good: false,
        });
        return;
      }
      if (paid > target) {
        setFeedback({
          message: `Έχεις επιλέξει ${formatEuro(paid)}. Είναι πάνω από τον στόχο των ${formatEuro(target)}. Αφαίρεσε χρήματα και ξαναδοκίμασε.`,
          good: false,
        });
        return;
      }
      onPaymentComplete(paid);
    };

    return (
      <section id="paymentStage" className="stage stage-focus-enter">
        <div className="mb-5 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="mb-1 text-[clamp(1.65rem,3.2vw,2.35rem)] font-black tracking-[-0.035em] [text-wrap:balance]"
            >
              3. Πλήρωσε στο ταμείο
            </h2>
            <p className="m-0 text-[var(--muted)]">
              Διάλεξε τα χρήματα ώστε να φτάσεις ακριβώς τον στόχο πληρωμής.
            </p>
          </div>
          <button
            type="button"
            onClick={onBackToCalculation}
            aria-label="Επιστροφή στον υπολογισμό χωρίς να χαθεί η πρόοδος"
            className="min-h-[48px] w-full shrink-0 whitespace-nowrap rounded-xl border border-[var(--line)] bg-[#f0f2f8] px-4 py-2.5 text-[0.95rem] font-black text-[var(--ink)] transition hover:bg-[#e5e8f0] sm:w-auto"
          >
            ← Πίσω στον υπολογισμό
          </button>
        </div>

        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="surface-shadow focus-panel rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[0_18px_50px_rgba(38,49,88,0.09)] sm:p-6">
            <h3 className="mb-3 text-[1.15rem] font-black">💶 Τα χρήματά σου</h3>

            <p className="mb-4 rounded-xl border border-[var(--warn-border)] bg-[var(--warn-bg)] px-4 py-3 font-black">
              Στόχος πληρωμής:{' '}
              <strong className="text-[1.18em] tabular-nums text-[var(--brand-dark)]">
                {formatEuro(target)}
              </strong>
            </p>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {DENOMINATIONS.map((denom) => {
                const count = counts[denom] || 0;
                return (
                  <button
                    key={denom}
                    type="button"
                    aria-pressed={count > 0}
                    aria-label={`Προσθήκη ${denom} ευρώ`}
                    onClick={() => handleAddMoney(denom)}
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
              Έχεις επιλέξει:{' '}
              <strong className="text-[1.35rem] font-black tabular-nums text-[var(--brand-dark)]">
                {formatEuro(paid)}
              </strong>
            </div>

            <p
              aria-live="polite"
              aria-atomic="true"
              className="my-3 rounded-lg border border-[#c9d3f8] bg-[#f2f4ff] px-3.5 py-2.5 text-[1.1rem] font-black tabular-nums text-[var(--brand-dark)]"
            >
              {history.length > 0
                ? `${history.map(formatEuro).join(' + ')} = ${formatEuro(paid)}`
                : 'Η πρόσθεση των χρημάτων θα εμφανιστεί εδώ.'}
            </p>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleUndoMoney}
                disabled={history.length === 0}
                className="min-h-[48px] rounded-xl border border-[var(--line)] bg-[#f0f2f8] px-4 py-2.5 font-black text-[var(--ink)] transition hover:bg-[#e5e8f0] disabled:cursor-not-allowed disabled:opacity-50"
              >
                ↶ Αναίρεση τελευταίου
              </button>
              <button
                type="button"
                onClick={handleClearMoney}
                className="min-h-[48px] rounded-xl border border-[var(--line)] bg-[#f0f2f8] px-4 py-2.5 font-black text-[var(--ink)] transition hover:bg-[#e5e8f0]"
              >
                Καθάρισε τα χρήματα
              </button>
            </div>

            <button
              type="button"
              onClick={handleCheckPayment}
              className="mt-3.5 min-h-[50px] w-full rounded-xl bg-[var(--brand)] px-4 py-2.5 font-black text-white shadow-[0_7px_15px_rgba(66,99,235,0.2)] transition hover:bg-[var(--brand-dark)]"
            >
              Πλήρωσα
            </button>

            <p
              aria-live="polite"
              className={`mt-3 min-h-[1.5em] font-extrabold ${
                feedback ? (feedback.good ? 'text-[var(--success)]' : 'text-[#c2410c]') : ''
              }`}
            >
              {feedback?.message ?? ''}
            </p>
          </div>

          <aside className="surface-shadow rounded-[20px] border border-[var(--line)] border-t-[5px] border-t-[var(--yellow)] bg-[var(--surface)] p-6 shadow-[0_18px_50px_rgba(38,49,88,0.09)]">
            <h3 className="mb-3 text-[1.15rem] font-black">🧾 Απόδειξη</h3>
            <p className="my-2 text-[var(--muted)]">Συνολικό κόστος:</p>
            <strong className="my-2 block text-[2.5rem] font-black tabular-nums text-[var(--brand-dark)]">
              {formatEuro(total)}
            </strong>
            <p className="m-0 text-[0.95rem] text-[var(--muted)]">
              Το ποσό που επέλεξες πρέπει να καλύπτει το κόστος της αγοράς.
            </p>
          </aside>
        </div>
      </section>
    );
  }
);
