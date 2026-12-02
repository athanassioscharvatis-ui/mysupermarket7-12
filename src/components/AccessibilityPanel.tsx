import type { Product } from '../types/supermarket';
import { ProductIllustration } from './ProductIllustration';

interface AccessibilityPanelProps {
  largeText: boolean;
  onToggleLargeText: (checked: boolean) => void;
  highContrast: boolean;
  onToggleHighContrast: (checked: boolean) => void;
  simpleView: boolean;
  onToggleSimpleView: (checked: boolean) => void;
  speechSupported: boolean;
  speaking: boolean;
  onToggleSpeak: () => void;
  configLocked: boolean;
  paymentExtra: number;
  onPaymentExtraChange: (extra: number) => void;
  products: Product[];
  enabledProductIds: Set<string>;
  onToggleProductEnabled: (id: string) => void;
  onProductPriceChange: (id: string, price: number) => void;
  caregiverNotice: string;
}

export function AccessibilityPanel({
  largeText,
  onToggleLargeText,
  highContrast,
  onToggleHighContrast,
  simpleView,
  onToggleSimpleView,
  speechSupported,
  speaking,
  onToggleSpeak,
  configLocked,
  paymentExtra,
  onPaymentExtraChange,
  products,
  enabledProductIds,
  onToggleProductEnabled,
  onProductPriceChange,
  caregiverNotice,
}: AccessibilityPanelProps) {
  return (
    <section
      className="surface-shadow mb-5 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[0_5px_18px_rgba(38,49,88,0.04)]"
      aria-label="Ρυθμίσεις εμφάνισης και βοήθειας"
    >
      <h2 className="mb-3 text-[1.12rem] font-black text-[var(--ink)]">
        Ρυθμίσεις που με βοηθούν
      </h2>

      <div className="flex flex-col flex-wrap items-start gap-3 sm:flex-row sm:items-center sm:gap-x-6 sm:gap-y-3">
        <label className="flex cursor-pointer items-center gap-2.5 text-[0.98rem] font-extrabold">
          <input
            type="checkbox"
            checked={largeText}
            onChange={(e) => onToggleLargeText(e.target.checked)}
            className="h-5 w-5 accent-[var(--brand)]"
          />
          Μεγαλύτερα γράμματα
        </label>

        <label className="flex cursor-pointer items-center gap-2.5 text-[0.98rem] font-extrabold">
          <input
            type="checkbox"
            checked={highContrast}
            onChange={(e) => onToggleHighContrast(e.target.checked)}
            className="h-5 w-5 accent-[var(--brand)]"
          />
          Έντονη αντίθεση
        </label>

        <label className="flex cursor-pointer items-center gap-2.5 text-[0.98rem] font-extrabold">
          <input
            type="checkbox"
            checked={simpleView}
            onChange={(e) => onToggleSimpleView(e.target.checked)}
            className="h-5 w-5 accent-[var(--brand)]"
          />
          Απλή προβολή
        </label>

        <button
          type="button"
          onClick={onToggleSpeak}
          disabled={!speechSupported}
          className="min-h-[46px] w-full whitespace-nowrap rounded-xl border border-[var(--line)] bg-[#f0f2f8] px-4 py-2 text-[0.95rem] font-black text-[var(--ink)] transition hover:bg-[#e5e8f0] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {speaking ? '■ Σταμάτησε την εκφώνηση' : '🔊 Άκουσε τις οδηγίες'}
        </button>
      </div>

      <p className="mt-2.5 text-[0.85rem] text-[var(--muted)]">
        Η εκφώνηση ξεκινά μόνο όταν πατήσεις το κουμπί.
      </p>

      <details className="mt-3.5 border-t border-[var(--line)] pt-3">
        <summary className="cursor-pointer py-1 text-[0.98rem] font-black text-[var(--brand-dark)]">
          Ρυθμίσεις εκπαιδευτικού ή φροντιστή
        </summary>
        <p className="my-2 text-[0.92rem] text-[var(--muted)]">
          Ρύθμισε τα προϊόντα, τις τιμές και το ποσό πληρωμής πριν ξεκινήσει η αγορά. Οι ρυθμίσεις κλειδώνουν όσο υπάρχουν προϊόντα στο καλάθι.
        </p>

        <div className="mb-3 max-w-xs">
          <label
            htmlFor="paymentExtra"
            className="grid gap-1 text-[0.86rem] font-extrabold text-[var(--ink)]"
          >
            Επιπλέον ποσό πληρωμής
            <select
              id="paymentExtra"
              value={paymentExtra}
              disabled={configLocked}
              onChange={(e) => onPaymentExtraChange(Number(e.target.value))}
              className="min-h-[44px] rounded-[10px] border border-[#c8d0e0] bg-white px-3 py-1.5 text-[0.95rem] font-bold text-[var(--ink)] disabled:bg-[#f1f3f8] disabled:text-[var(--muted)]"
            >
              <option value={0}>Ακριβώς το κόστος</option>
              <option value={1}>1 € παραπάνω</option>
              <option value={2}>2 € παραπάνω</option>
              <option value={5}>5 € παραπάνω</option>
              <option value={10}>10 € παραπάνω</option>
            </select>
          </label>
        </div>

        {caregiverNotice && (
          <p
            role="status"
            className="mb-2.5 rounded-lg border border-[var(--warn-border)] bg-[var(--warn-bg)] px-3 py-2 text-[0.88rem] font-extrabold text-[var(--warn-text)]"
          >
            {caregiverNotice}
          </p>
        )}

        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {products.map((product) => {
            const isEnabled = enabledProductIds.has(product.id);
            return (
              <label
                key={product.id}
                className="grid grid-cols-[22px_40px_minmax(0,1fr)_74px] items-center gap-2.5 rounded-xl border border-[var(--line)] bg-[#fafbfe] px-3 py-2"
              >
                <input
                  type="checkbox"
                  checked={isEnabled}
                  disabled={configLocked}
                  onChange={() => onToggleProductEnabled(product.id)}
                  className="h-5 w-5 accent-[var(--brand)]"
                />
                <ProductIllustration
                  id={product.id}
                  name={product.name}
                  image={product.image}
                  size="thumb"
                  tint={product.tint}
                  borderTint={product.borderTint}
                />
                <span className="whitespace-nowrap text-[0.94rem] font-bold text-[var(--ink)]">
                  {product.name}
                </span>
                <input
                  type="number"
                  min={1}
                  step={1}
                  value={product.price}
                  disabled={configLocked}
                  aria-label={`Τιμή για ${product.name} σε ευρώ`}
                  onChange={(e) => {
                    const parsed = Number(e.target.value);
                    if (Number.isInteger(parsed) && parsed >= 1) {
                      onProductPriceChange(product.id, parsed);
                    }
                  }}
                  onBlur={(e) => {
                    const parsed = Number(e.target.value);
                    if (!Number.isInteger(parsed) || parsed < 1) {
                      e.target.value = String(product.price);
                    }
                  }}
                  className="min-h-[40px] w-full rounded-lg border border-[#c8d0e0] bg-white px-2 py-1 text-center text-[0.95rem] font-extrabold tabular-nums text-[var(--ink)] disabled:bg-[#f1f3f8] disabled:text-[var(--muted)]"
                />
              </label>
            );
          })}
        </div>
      </details>
    </section>
  );
}
