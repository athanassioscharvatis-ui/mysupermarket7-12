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

  return (
    <nav
      className="surface-shadow mb-7 grid grid-cols-4 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-2 sm:p-2.5 shadow-[0_8px_24px_rgba(37,67,77,0.04)]"
      aria-label="Βήματα αγοράς"
    >
      {STEPS.map(({ step, label }) => {
        const isReached = step <= currentStep;
        const isCurrent = step === currentStep;
        return (
          <div
            key={step}
            aria-current={isCurrent ? 'step' : undefined}
            className={`flex flex-col items-center justify-center gap-1 p-1.5 text-center text-[0.76rem] font-extrabold sm:flex-row sm:gap-2.5 sm:p-2 sm:text-[0.95rem] ${
              isReached ? 'text-[var(--brand-dark)]' : 'text-[#7e8a9c]'
            }`}
          >
            <b
              className={`grid h-8 w-8 place-items-center rounded-full text-[0.9rem] font-black sm:h-9 sm:w-9 ${
                isReached
                  ? 'bg-[var(--brand)] text-white shadow-[0_5px_12px_rgba(66,99,235,0.24)]'
                  : 'bg-[#eef1f8] text-[#6b778c]'
              }`}
            >
              {step}
            </b>
            <span>{label}</span>
          </div>
        );
      })}
    </nav>
  );
}
