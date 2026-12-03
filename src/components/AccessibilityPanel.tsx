import { useState } from 'react';
import {
  buildRandomShoppingList,
  DENOMINATIONS,
  formatEuro,
  sumMoneyCounts,
} from '../data/products';
import type {
  BudgetMode,
  CashierFirstOfferMode,
  Denomination,
  Product,
  WalletCounts,
  WalletOverpayMode,
} from '../types/supermarket';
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
  walletOverpayMode: WalletOverpayMode;
  onWalletOverpayModeChange: (mode: WalletOverpayMode) => void;
  cashierFirstOfferMode: CashierFirstOfferMode;
  onCashierFirstOfferModeChange: (mode: CashierFirstOfferMode) => void;
  customWallet: WalletCounts;
  onCustomWalletChange: (wallet: WalletCounts) => void;
  budgetMode: BudgetMode;
  onBudgetModeChange: (mode: BudgetMode) => void;
  budgetLimit: number;
  onBudgetLimitChange: (limit: number) => void;
  activeBudget: number | null;
  shoppingListEnabled: boolean;
  onToggleShoppingList: (enabled: boolean) => void;
  shoppingList: Record<string, number>;
  onShoppingListChange: (list: Record<string, number>) => void;
  visibleProducts: Product[];
  products: Product[];
  enabledProductIds: Set<string>;
  onToggleProductEnabled: (id: string) => void;
  onProductPriceChange: (id: string, price: number) => void;
  caregiverNotice: string;
}

const WALLET_PRESETS: Array<{ label: string; wallet: WalletCounts }> = [
  { label: 'Μόνο 1×10 €', wallet: { 1: 0, 2: 0, 5: 0, 10: 1, 20: 0, 50: 0 } },
  { label: 'Μόνο 1×20 €', wallet: { 1: 0, 2: 0, 5: 0, 10: 0, 20: 1, 50: 0 } },
  { label: 'Μόνο 1×50 €', wallet: { 1: 0, 2: 0, 5: 0, 10: 0, 20: 0, 50: 1 } },
  {
    label: 'Ανάμεικτο (2 € + 5 € + 10 € + 20 €)',
    wallet: { 1: 0, 2: 1, 5: 1, 10: 1, 20: 1, 50: 0 },
  },
];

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
  walletOverpayMode,
  onWalletOverpayModeChange,
  cashierFirstOfferMode,
  onCashierFirstOfferModeChange,
  customWallet,
  onCustomWalletChange,
  budgetMode,
  onBudgetModeChange,
  budgetLimit,
  onBudgetLimitChange,
  activeBudget,
  shoppingListEnabled,
  onToggleShoppingList,
  shoppingList,
  onShoppingListChange,
  visibleProducts,
  products,
  enabledProductIds,
  onToggleProductEnabled,
  onProductPriceChange,
  caregiverNotice,
}: AccessibilityPanelProps) {
  const [caregiverOpen, setCaregiverOpen] = useState(false);

  const customWalletTotal = sumMoneyCounts(customWallet);

  const handleAdjustCustomWallet = (denom: Denomination, delta: number) => {
    const current = customWallet[denom] || 0;
    const next = Math.max(0, Math.min(20, current + delta));
    onCustomWalletChange({ ...customWallet, [denom]: next });
  };

  const handleAdjustShoppingItem = (productId: string, delta: number) => {
    const current = shoppingList[productId] || 0;
    const next = Math.max(0, Math.min(5, current + delta));
    const copy = { ...shoppingList };
    if (next <= 0) delete copy[productId];
    else copy[productId] = next;
    onShoppingListChange(copy);
  };

  const shoppingListCost = visibleProducts.reduce(
    (sum, p) => sum + (shoppingList[p.id] || 0) * p.price,
    0
  );
  const shoppingListCount = visibleProducts.reduce(
    (sum, p) => sum + (shoppingList[p.id] || 0),
    0
  );

  return (
    <section
      className="surface-shadow mb-5 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] px-4 py-3 shadow-[0_5px_18px_rgba(38,49,88,0.04)]"
      aria-label="Ρυθμίσεις εμφάνισης και βοήθειας"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={largeText}
            onClick={() => onToggleLargeText(!largeText)}
            className={`min-h-[42px] whitespace-nowrap rounded-xl border px-3.5 py-1.5 text-[0.9rem] font-extrabold transition ${
              largeText
                ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand-dark)] shadow-[inset_0_0_0_1px_var(--brand)]'
                : 'border-[var(--line)] bg-[#f7f8fc] text-[var(--ink)] hover:bg-[#eef1f8]'
            }`}
          >
            Μεγαλύτερα γράμματα
          </button>

          <button
            type="button"
            aria-pressed={highContrast}
            onClick={() => onToggleHighContrast(!highContrast)}
            className={`min-h-[42px] whitespace-nowrap rounded-xl border px-3.5 py-1.5 text-[0.9rem] font-extrabold transition ${
              highContrast
                ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand-dark)] shadow-[inset_0_0_0_1px_var(--brand)]'
                : 'border-[var(--line)] bg-[#f7f8fc] text-[var(--ink)] hover:bg-[#eef1f8]'
            }`}
          >
            ◐ Έντονη αντίθεση
          </button>

          <button
            type="button"
            aria-pressed={simpleView}
            onClick={() => onToggleSimpleView(!simpleView)}
            className={`min-h-[42px] whitespace-nowrap rounded-xl border px-3.5 py-1.5 text-[0.9rem] font-extrabold transition ${
              simpleView
                ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand-dark)] shadow-[inset_0_0_0_1px_var(--brand)]'
                : 'border-[var(--line)] bg-[#f7f8fc] text-[var(--ink)] hover:bg-[#eef1f8]'
            }`}
          >
            ▭ Απλή προβολή
          </button>

          <button
            type="button"
            onClick={onToggleSpeak}
            disabled={!speechSupported}
            aria-label="Άκουσε τις οδηγίες. Η εκφώνηση ξεκινά μόνο όταν πατήσεις το κουμπί."
            className={`min-h-[42px] whitespace-nowrap rounded-xl border px-3.5 py-1.5 text-[0.9rem] font-black transition disabled:cursor-not-allowed disabled:opacity-50 ${
              speaking
                ? 'border-[var(--brand)] bg-[var(--brand)] text-white'
                : 'border-[var(--line)] bg-[#f0f2f8] text-[var(--ink)] hover:bg-[#e5e8f0]'
            }`}
          >
            {speaking ? '■ Σταμάτησε την εκφώνηση' : '🔊 Άκουσε τις οδηγίες'}
          </button>
        </div>

        <button
          type="button"
          aria-expanded={caregiverOpen}
          aria-controls="caregiver-settings-drawer"
          onClick={() => setCaregiverOpen((prev) => !prev)}
          className={`min-h-[42px] shrink-0 whitespace-nowrap rounded-xl border px-3.5 py-1.5 text-[0.88rem] font-black transition ${
            caregiverOpen
              ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand-dark)]'
              : 'border-[var(--line)] bg-white text-[var(--brand-dark)] hover:bg-[#f5f7fc]'
          }`}
        >
          ⚙️ Ρυθμίσεις εκπαιδευτικού {caregiverOpen ? '▴' : '▾'}
        </button>
      </div>

      {caregiverOpen && (
        <div
          id="caregiver-settings-drawer"
          className="mt-3.5 border-t border-[var(--line)] pt-3.5"
        >
          <p className="mb-3 text-[0.92rem] text-[var(--muted)]">
            Ρύθμισε τα προϊόντα, τις τιμές, το πορτοφόλι του μαθητή, τον προϋπολογισμό και τη λίστα αγορών όποτε θέλεις, ακόμη και αν υπάρχουν προϊόντα στο καλάθι.
          </p>

          <div className="mb-4 rounded-2xl border border-[var(--line)] bg-[#f8f9fd] p-3.5">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[0.94rem] font-black text-[var(--ink)]">
                👛 Πορτοφόλι μαθητή
              </span>
              <span className="rounded-lg bg-[var(--brand-soft)] px-3 py-1 text-[0.9rem] font-black tabular-nums text-[var(--brand-dark)]">
                Σύνολο: {formatEuro(customWalletTotal)}
              </span>
            </div>

            <div className="mb-3 flex flex-wrap gap-2">
              {WALLET_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => onCustomWalletChange(preset.wallet)}
                  className="min-h-[38px] rounded-lg border border-[var(--line)] bg-white px-3 py-1 text-[0.82rem] font-extrabold text-[var(--brand-dark)] transition hover:bg-[var(--brand-soft)]"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-6">
              {DENOMINATIONS.map((denom) => {
                const count = customWallet[denom] || 0;
                return (
                  <div
                    key={denom}
                    className="flex flex-col items-center gap-1.5 rounded-xl border border-[var(--line)] bg-white p-2.5"
                  >
                    <span className="text-[1rem] font-black tabular-nums text-[var(--brand-dark)]">
                      {formatEuro(denom)}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={count === 0}
                        aria-label={`Μείωση ${denom} ευρώ στο πορτοφόλι`}
                        onClick={() => handleAdjustCustomWallet(denom, -1)}
                        className="min-h-[36px] min-w-[36px] rounded-lg border border-[#cbd5e1] bg-[#f2f4ff] font-black text-[var(--brand-dark)] transition hover:bg-[#e1e6ff] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        −
                      </button>
                      <span className="min-w-[22px] text-center text-[0.95rem] font-black tabular-nums">
                        {count}
                      </span>
                      <button
                        type="button"
                        aria-label={`Αύξηση ${denom} ευρώ στο πορτοφόλι`}
                        onClick={() => handleAdjustCustomWallet(denom, 1)}
                        className="min-h-[36px] min-w-[36px] rounded-lg border border-[#cbd5e1] bg-[#f2f4ff] font-black text-[var(--brand-dark)] transition hover:bg-[#e1e6ff]"
                      >
                        ＋
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-3.5 grid grid-cols-1 gap-3 md:grid-cols-2">
              <label
                htmlFor="walletOverpayMode"
                className="grid gap-1 text-[0.86rem] font-extrabold text-[var(--ink)]"
              >
                Αν ο μαθητής δώσει παραπάνω χρήματα
                <select
                  id="walletOverpayMode"
                  value={walletOverpayMode}
                  onChange={(e) => onWalletOverpayModeChange(e.target.value as WalletOverpayMode)}
                  className="min-h-[44px] rounded-[10px] border border-[#c8d0e0] bg-white px-3 py-1.5 text-[0.95rem] font-bold text-[var(--ink)]"
                >
                  <option value="correct">Να τον διορθώνει (να διαλέγει το μικρότερο ποσό)</option>
                  <option value="accept">Να το δέχεται (να παίρνει περισσότερα ρέστα)</option>
                </select>
              </label>

              <label
                htmlFor="cashierFirstOfferMode"
                className="grid gap-1 text-[0.86rem] font-extrabold text-[var(--ink)]"
              >
                Ρέστα ταμία την 1η φορά (Βήμα 4)
                <select
                  id="cashierFirstOfferMode"
                  value={cashierFirstOfferMode}
                  onChange={(e) =>
                    onCashierFirstOfferModeChange(e.target.value as CashierFirstOfferMode)
                  }
                  className="min-h-[44px] rounded-[10px] border border-[#c8d0e0] bg-white px-3 py-1.5 text-[0.95rem] font-bold text-[var(--ink)]"
                >
                  <option value="random">Τυχαία (σωστά ή λάθος ρέστα)</option>
                  <option value="exact">Ναι — να δώσει σωστά ρέστα</option>
                  <option value="wrong">Όχι — να δώσει λάθος ρέστα</option>
                </select>
              </label>
            </div>

            {customWalletTotal === 0 && (
              <p className="mt-2.5 rounded-lg border border-[var(--warn-border)] bg-[var(--warn-bg)] px-3 py-2 text-[0.86rem] font-extrabold text-[var(--warn-text)]">
                Πρόσθεσε τουλάχιστον ένα νόμισμα ή χαρτονόμισμα στο πορτοφόλι.
              </p>
            )}
          </div>

          {/* Budget Limit Settings */}
          <div className="mb-4 rounded-2xl border border-[var(--line)] bg-[#f8f9fd] p-3.5">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <label
                htmlFor="budgetMode"
                className="grid gap-1 text-[0.86rem] font-extrabold text-[var(--ink)]"
              >
                Όριο προϋπολογισμού (Βήμα 1)
                <select
                  id="budgetMode"
                  value={budgetMode}
                  onChange={(e) => onBudgetModeChange(e.target.value as BudgetMode)}
                  className="min-h-[44px] rounded-[10px] border border-[#c8d0e0] bg-white px-3 py-1.5 text-[0.95rem] font-bold text-[var(--ink)]"
                >
                  <option value="none">Χωρίς όριο προϋπολογισμού</option>
                  <option value="wallet">
                    Όσο έχει το πορτοφόλι ({formatEuro(customWalletTotal)})
                  </option>
                  <option value="custom">Συγκεκριμένο ποσό (€)</option>
                </select>
              </label>

              {budgetMode === 'custom' && (
                <label
                  htmlFor="budgetLimit"
                  className="grid gap-1 text-[0.86rem] font-extrabold text-[var(--ink)]"
                >
                  Μέγιστο ποσό αγορών (€)
                  <input
                    id="budgetLimit"
                    type="number"
                    min={1}
                    step={1}
                    value={budgetLimit}
                    onChange={(e) => {
                      const parsed = Number(e.target.value);
                      if (Number.isInteger(parsed) && parsed >= 1) {
                        onBudgetLimitChange(parsed);
                      }
                    }}
                    onBlur={(e) => {
                      const parsed = Number(e.target.value);
                      if (!Number.isInteger(parsed) || parsed < 1) {
                        e.target.value = String(budgetLimit);
                      }
                    }}
                    className="min-h-[44px] w-full max-w-[160px] rounded-[10px] border border-[#c8d0e0] bg-white px-3 py-1.5 text-center text-[1rem] font-extrabold tabular-nums text-[var(--ink)]"
                  />
                </label>
              )}
            </div>

            {budgetMode !== 'none' && (
              <p className="mt-2.5 text-[0.86rem] font-semibold text-[var(--muted)]">
                Ο μαθητής βλέπει το όριο ({formatEuro(activeBudget ?? 0)}) στο καλάθι του και δεν μπορεί να προχωρήσει στο ταμείο αν το ξεπεράσει.
              </p>
            )}
          </div>

          {/* Shopping List Mission Settings */}
          <div className="mb-4 rounded-2xl border border-[var(--line)] bg-[#f8f9fd] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <label className="flex cursor-pointer items-center gap-2.5 text-[0.94rem] font-black text-[var(--ink)]">
                <input
                  type="checkbox"
                  checked={shoppingListEnabled}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    onToggleShoppingList(checked);
                    if (checked && shoppingListCount === 0) {
                      onShoppingListChange(
                        buildRandomShoppingList(visibleProducts, activeBudget)
                      );
                    }
                  }}
                  className="h-5 w-5 accent-[var(--brand)]"
                />
                📝 Λίστα αγορών (αποστολή για τον μαθητή)
              </label>

              {shoppingListEnabled && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onShoppingListChange(
                        buildRandomShoppingList(visibleProducts, activeBudget)
                      )
                    }
                    className="min-h-[38px] rounded-lg border border-[var(--line)] bg-white px-3 py-1 text-[0.84rem] font-extrabold text-[var(--brand-dark)] transition hover:bg-[var(--brand-soft)]"
                  >
                    🎲 Τυχαία λίστα
                  </button>
                  <button
                    type="button"
                    onClick={() => onShoppingListChange({})}
                    className="min-h-[38px] rounded-lg border border-[var(--line)] bg-white px-3 py-1 text-[0.84rem] font-extrabold text-[var(--muted)] transition hover:bg-[#f1f3f8]"
                  >
                    ✕ Καθαρισμός
                  </button>
                  <span className="rounded-lg bg-[var(--brand-soft)] px-2.5 py-1 text-[0.86rem] font-black tabular-nums text-[var(--brand-dark)]">
                    Κόστος λίστας: {formatEuro(shoppingListCost)}
                  </span>
                </div>
              )}
            </div>

            {shoppingListEnabled && (
              <>
                {activeBudget !== null && shoppingListCost > activeBudget && (
                  <p className="mt-2.5 rounded-lg border border-[var(--warn-border)] bg-[var(--warn-bg)] px-3 py-2 text-[0.86rem] font-extrabold text-[var(--warn-text)]">
                    Προσοχή: Το κόστος της λίστας ({formatEuro(shoppingListCost)}) ξεπερνά τον προϋπολογισμό ({formatEuro(activeBudget)}).
                  </p>
                )}

                {shoppingListCount === 0 && (
                  <p className="mt-2.5 rounded-lg border border-[var(--warn-border)] bg-[var(--warn-bg)] px-3 py-2 text-[0.86rem] font-extrabold text-[var(--warn-text)]">
                    Διάλεξε προϊόντα για τη λίστα ή πάτησε «Τυχαία λίστα».
                  </p>
                )}

                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
                  {visibleProducts.map((product) => {
                    const qty = shoppingList[product.id] || 0;
                    return (
                      <div
                        key={product.id}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 ${
                          qty > 0
                            ? 'border-[var(--brand)] bg-white'
                            : 'border-[var(--line)] bg-white/75'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <ProductIllustration
                            id={product.id}
                            name={product.name}
                            image={product.image}
                            size="thumb"
                            tint={product.tint}
                            borderTint={product.borderTint}
                          />
                          <div className="min-w-0">
                            <div className="truncate text-[0.88rem] font-bold text-[var(--ink)]">
                              {product.name}
                            </div>
                            <div className="text-[0.78rem] font-extrabold tabular-nums text-[var(--brand-dark)]">
                              {formatEuro(product.price)}
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            disabled={qty === 0}
                            aria-label={`Μείωση ${product.name} στη λίστα`}
                            onClick={() => handleAdjustShoppingItem(product.id, -1)}
                            className="min-h-[34px] min-w-[34px] rounded-lg border border-[#cbd5e1] bg-[#f2f4ff] font-black text-[var(--brand-dark)] transition hover:bg-[#e1e6ff] disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            −
                          </button>
                          <span className="min-w-[18px] text-center text-[0.9rem] font-black tabular-nums">
                            {qty}
                          </span>
                          <button
                            type="button"
                            aria-label={`Αύξηση ${product.name} στη λίστα`}
                            onClick={() => handleAdjustShoppingItem(product.id, 1)}
                            className="min-h-[34px] min-w-[34px] rounded-lg border border-[#cbd5e1] bg-[#f2f4ff] font-black text-[var(--brand-dark)] transition hover:bg-[#e1e6ff]"
                          >
                            ＋
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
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
                    className="min-h-[40px] w-full rounded-lg border border-[#c8d0e0] bg-white px-2 py-1 text-center text-[0.95rem] font-extrabold tabular-nums text-[var(--ink)]"
                  />
                </label>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
