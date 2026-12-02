import type { Stage } from '../types/supermarket';

interface StepBarProps {
  stage: Stage;
}

const STEPS = [
  { step: 1, label: 'Αγορές' },
  { step: 2, label: 'Υπολογισμός' },
  { step: 3, label: 'Πληρωμή' },
  { step: 4, label: 'Ρέστα' },
] as const;

const STAGE_TO_STEP: Record<Stage, number> = {
  shop: 1,
  calculation: 2,
  payment: 3,
  change: 4,
  success: 4,
};

export function StepBar({ stage }: StepBarProps) {
  const currentStep = STAGE_TO_STEP[stage];
  const isAllDone = stage === 'success';
  const progressPercent = isAllDone ? 100 : ((currentStep - 1) / (STEPS.length - 1)) * 100;

  return (
    <nav
      className="surface-shadow relative mb-6 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] px-3 py-3 sm:px-6 sm:py-3.5 shadow-[0_8px_24px_rgba(37,67,77,0.04)]"
      aria-label="Βήματα αγοράς"
    >
      {/* Progress connector line behind step nodes on sm+ */}
      <div
        className="pointer-events-none absolute left-[12.5%] right-[12.5%] top-[28px] hidden h-1 overflow-hidden rounded-full bg-[#e6eaf5] sm:block"
        aria-hidden="true"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-[var(--success)] to-[var(--brand)] transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="relative z-10 grid grid-cols-4 gap-1 sm:gap-2">
        {STEPS.map(({ step, label }) => {
          const isCompleted = isAllDone || step < currentStep;
          const isCurrent = !isAllDone && step === currentStep;
          const isReached = isCompleted || isCurrent;

          return (
            <div
              key={step}
              aria-current={isCurrent ? 'step' : undefined}
              className={`flex flex-col items-center justify-center gap-1.5 rounded-xl p-1 text-center text-[0.76rem] font-extrabold transition-colors sm:text-[0.92rem] ${
                isCompleted
                  ? 'text-[var(--success)]'
                  : isCurrent
                    ? 'text-[var(--brand-dark)]'
                    : 'text-[#7e8a9c]'
              }`}
            >
              <b
                className={`grid h-8 w-8 place-items-center rounded-full border-2 text-[0.9rem] font-black transition-all sm:h-9 sm:w-9 ${
                  isCompleted
                    ? 'border-[var(--success)] bg-[var(--success)] text-white shadow-[0_4px_10px_rgba(21,128,61,0.22)]'
                    : isCurrent
                      ? 'border-[var(--brand)] bg-[var(--brand)] text-white ring-4 ring-[var(--brand-soft)] shadow-[0_5px_12px_rgba(66,99,235,0.26)]'
                      : 'border-[#dde3f0] bg-[#eef1f8] text-[#6b778c]'
                }`}
              >
                {isCompleted ? '✓' : step}
              </b>
              <span className={isReached ? 'font-black' : ''}>{label}</span>
            </div>
          );
        })}
      </div>
    </nav>
  );
}
