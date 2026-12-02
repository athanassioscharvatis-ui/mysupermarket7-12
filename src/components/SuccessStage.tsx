import { forwardRef } from 'react';

interface SuccessStageProps {
  onNewPurchase: () => void;
}

export const SuccessStage = forwardRef<HTMLHeadingElement, SuccessStageProps>(
  function SuccessStage({ onNewPurchase }, headingRef) {
    return (
      <section id="successStage" className="stage stage-focus-enter">
        <div className="surface-shadow focus-panel mx-auto my-8 max-w-[620px] rounded-[20px] border border-[var(--line)] bg-[var(--surface)] px-7 py-12 text-center shadow-[0_18px_50px_rgba(38,49,88,0.09)]">
          <div
            className="mx-auto mb-5 grid h-[76px] w-[76px] place-items-center rounded-full bg-[var(--success)] text-[2.4rem] font-black text-white shadow-[0_10px_24px_rgba(21,128,61,0.2)]"
            aria-hidden="true"
          >
            ✓
          </div>
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="mb-2.5 text-[2rem] font-black [text-wrap:balance]"
          >
            Η αγορά ολοκληρώθηκε!
          </h2>
          <p className="mb-6 text-[var(--muted)]">
            Υπολόγισες το κόστος, πλήρωσες και σχημάτισες σωστά τα ρέστα.
          </p>
          <button
            type="button"
            onClick={onNewPurchase}
            className="min-h-[48px] rounded-xl bg-[var(--brand)] px-6 py-3 font-black text-white shadow-[0_7px_15px_rgba(66,99,235,0.2)] transition hover:bg-[var(--brand-dark)]"
          >
            Ξεκίνα νέα αγορά
          </button>
        </div>
      </section>
    );
  }
);
