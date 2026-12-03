import type { Denomination, Product, WalletCounts } from '../types/supermarket';
import yogurtImg from '../assets/images/product_yogurt_1796197960972.jpg';
import deodorantImg from '../assets/images/product_deodorant_1796197961100.jpg';
import padsImg from '../assets/images/product_pads_1796197961688.jpg';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'bread',
    name: 'Ψωμί',
    price: 3,
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=320&q=80',
    tint: '#fef3c7',
    borderTint: '#fde68a',
  },
  {
    id: 'milk',
    name: 'Γάλα',
    price: 1,
    image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=320&q=80',
    tint: '#e0f2fe',
    borderTint: '#bae6fd',
  },
  {
    id: 'juice',
    name: 'Χυμός',
    price: 6,
    image: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?auto=format&fit=crop&w=320&q=80',
    tint: '#ffedd5',
    borderTint: '#fed7aa',
  },
  {
    id: 'pasta',
    name: 'Μακαρόνια',
    price: 2,
    image: 'https://images.unsplash.com/photo-1551462147-ff29053bfc14?auto=format&fit=crop&w=320&q=80',
    tint: '#fef9c3',
    borderTint: '#fef08a',
  },
  {
    id: 'cheese',
    name: 'Τυρί',
    price: 8,
    image: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=320&q=80',
    tint: '#fef3c7',
    borderTint: '#fcd34d',
  },
  {
    id: 'cereal',
    name: 'Δημητριακά',
    price: 4,
    image: 'https://images.unsplash.com/photo-1521483451569-e33803c0330c?auto=format&fit=crop&w=320&q=80',
    tint: '#ffedd5',
    borderTint: '#fdba74',
  },
  {
    id: 'cookies',
    name: 'Μπισκότα',
    price: 9,
    image: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=320&q=80',
    tint: '#fae8d8',
    borderTint: '#e7c6a9',
  },
  {
    id: 'coffee',
    name: 'Καφές',
    price: 5,
    image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=320&q=80',
    tint: '#ede0d4',
    borderTint: '#ddb892',
  },
  {
    id: 'honey',
    name: 'Μέλι',
    price: 10,
    image: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?auto=format&fit=crop&w=320&q=80',
    tint: '#fef08a',
    borderTint: '#facc15',
  },
  {
    id: 'olive_oil',
    name: 'Ελαιόλαδο',
    price: 7,
    image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=320&q=80',
    tint: '#ecfccb',
    borderTint: '#bef264',
  },
  {
    id: 'yogurt',
    name: 'Γιαούρτι',
    price: 2,
    image: yogurtImg,
    tint: '#f1f5f9',
    borderTint: '#cbd5e1',
  },
  {
    id: 'deodorant',
    name: 'Αποσμητικό',
    price: 3,
    image: deodorantImg,
    tint: '#e0f2fe',
    borderTint: '#7dd3fc',
  },
  {
    id: 'pads',
    name: 'Σερβιέτες',
    price: 4,
    image: padsImg,
    tint: '#fce7f3',
    borderTint: '#f9a8d4',
  },
];

export const DENOMINATIONS: Denomination[] = [1, 2, 5, 10, 20, 50];

export const HINTS = {
  total: [
    'Κοίτα τις τιμές που φαίνονται δίπλα στα προϊόντα του καλαθιού.',
    'Πρόσθεσε την τιμή κάθε τεμαχίου. Αν έχεις πάνω από ένα ίδιο προϊόν, μέτρησε την τιμή του τόσες φορές.',
  ],
  change: [
    'Κοίτα τα ποσά «Πλήρωσες» και «Κόστος αγοράς».',
    'Ξεκίνα από τα χρήματα που πλήρωσες και αφαίρεσε το κόστος της αγοράς.',
  ],
  cashierCheck: [
    'Πάτησε πάνω σε κάθε νόμισμα ή χαρτονόμισμα για να το μετρήσεις ένα-ένα.',
    'Σύγκρινε το ποσό που σου έδωσε ο ταμίας με τα ρέστα που έπρεπε να πάρεις και βρες τη διαφορά τους.',
  ],
} as const;

export type CashierScenario = 'exact' | 'less' | 'more';

export interface CashierOffer {
  scenario: CashierScenario;
  offeredTotal: number;
  diff: number;
  items: Denomination[];
}

export function decomposeAmountToDenominations(amount: number): Denomination[] {
  const result: Denomination[] = [];
  let remaining = Math.max(0, Math.floor(amount));
  const descending: Denomination[] = [50, 20, 10, 5, 2, 1];
  for (const denom of descending) {
    while (remaining >= denom) {
      result.push(denom);
      remaining -= denom;
    }
  }
  return result;
}

export function buildCashierChangeOffer(
  expectedChange: number,
  options?: {
    excludeExact?: boolean;
    forceScenario?: 'exact' | 'wrong';
    excludeTotals?: number[];
  }
): CashierOffer {
  const excluded = new Set(options?.excludeTotals ?? []);
  const baseScenarios: CashierScenario[] =
    expectedChange >= 2 ? ['exact', 'less', 'more'] : ['exact', 'more'];

  let allowedScenarios = baseScenarios;
  if (options?.forceScenario === 'exact') {
    allowedScenarios = ['exact'];
  } else if (options?.forceScenario === 'wrong' || options?.excludeExact) {
    allowedScenarios = baseScenarios.filter((s) => s !== 'exact');
  }

  const getPrimaryForScenario = (scenario: CashierScenario): number[] => {
    if (scenario === 'exact') return [expectedChange];
    if (scenario === 'less') {
      return [1, 2, 3, 5]
        .filter((d) => d < expectedChange)
        .map((d) => expectedChange - d);
    }
    const moreDiffs = expectedChange <= 4 ? [1, 2] : [1, 2, 5];
    return moreDiffs.map((d) => expectedChange + d);
  };

  const availablePrimary = allowedScenarios
    .map((scenario) => ({
      scenario,
      totals: getPrimaryForScenario(scenario).filter((t) => !excluded.has(t)),
    }))
    .filter((entry) => entry.totals.length > 0);

  let chosenScenario: CashierScenario = allowedScenarios[0];
  let offeredTotal = expectedChange;

  if (availablePrimary.length > 0) {
    const picked =
      availablePrimary[Math.floor(Math.random() * availablePrimary.length)];
    chosenScenario = picked.scenario;
    offeredTotal =
      picked.totals[Math.floor(Math.random() * picked.totals.length)];
  } else {
    // Expand gradually to larger differences so every example in the same purchase stays unique
    const expanded: Array<{ scenario: CashierScenario; total: number }> = [];

    if (allowedScenarios.includes('less')) {
      for (let t = expectedChange - 1; t >= 1; t--) {
        if (!excluded.has(t)) expanded.push({ scenario: 'less', total: t });
      }
    }
    if (allowedScenarios.includes('more')) {
      for (const d of [3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 30]) {
        const t = expectedChange + d;
        if (!excluded.has(t)) expanded.push({ scenario: 'more', total: t });
      }
    }

    if (expanded.length > 0) {
      const pool = expanded.slice(0, Math.min(3, expanded.length));
      const picked = pool[Math.floor(Math.random() * pool.length)];
      chosenScenario = picked.scenario;
      offeredTotal = picked.total;
    } else {
      let d = 1;
      while (excluded.has(expectedChange + d)) {
        d += 1;
      }
      chosenScenario = 'more';
      offeredTotal = expectedChange + d;
    }
  }

  return {
    scenario: chosenScenario,
    offeredTotal,
    diff: Math.abs(offeredTotal - expectedChange),
    items: decomposeAmountToDenominations(offeredTotal),
  };
}

export const DEFAULT_CUSTOM_WALLET: WalletCounts = {
  1: 0,
  2: 0,
  5: 1,
  10: 1,
  20: 1,
  50: 0,
};

export function formatEuro(amount: number): string {
  return `${amount} €`;
}

export function formatRepeatedAddition(price: number, quantity: number): string {
  if (quantity <= 1) return formatEuro(price);
  return Array.from({ length: quantity }, () => formatEuro(price)).join(' + ');
}

export function sumMoneyCounts(counts: WalletCounts): number {
  return DENOMINATIONS.reduce((sum, denom) => sum + denom * (counts[denom] || 0), 0);
}

export function isNonNegativeIntegerInput(raw: string): boolean {
  const trimmed = raw.trim();
  return /^\d+$/.test(trimmed);
}

export function analyzeWalletForTarget(
  wallet: WalletCounts,
  target: number
): { canPayExact: boolean; minPayable: number | null } {
  if (target <= 0) return { canPayExact: true, minPayable: 0 };
  const totalWallet = sumMoneyCounts(wallet);
  if (totalWallet < target) return { canPayExact: false, minPayable: null };

  const reachable = new Uint8Array(target);
  reachable[0] = 1;
  let minPayable: number | null = null;

  for (const denom of DENOMINATIONS) {
    const count = wallet[denom] || 0;
    for (let c = 0; c < count; c++) {
      for (let s = target - 1; s >= 0; s--) {
        if (reachable[s]) {
          const next = s + denom;
          if (next >= target) {
            if (minPayable === null || next < minPayable) {
              minPayable = next;
            }
          } else {
            reachable[next] = 1;
          }
        }
      }
    }
  }

  return {
    canPayExact: minPayable === target,
    minPayable,
  };
}

export function findRedundantOverpayDenomination(
  counts: WalletCounts,
  total: number
): Denomination | null {
  const paid = sumMoneyCounts(counts);
  if (paid <= total) return null;
  for (const denom of DENOMINATIONS) {
    if ((counts[denom] || 0) > 0 && paid - denom >= total) {
      return denom;
    }
  }
  return null;
}

export function buildRandomShoppingList(
  availableProducts: Product[],
  maxBudget: number | null = null
): Record<string, number> {
  if (availableProducts.length === 0) return {};

  const pool = [...availableProducts].sort(() => Math.random() - 0.5);
  const list: Record<string, number> = {};
  let runningCost = 0;
  const targetKinds = Math.min(pool.length, Math.random() < 0.5 ? 2 : 3);

  for (const product of pool) {
    if (Object.keys(list).length >= targetKinds) break;
    if (maxBudget !== null && runningCost + product.price > maxBudget) {
      continue;
    }
    const maxQty =
      maxBudget !== null
        ? Math.min(2, Math.floor((maxBudget - runningCost) / product.price))
        : 2;
    if (maxQty < 1) continue;
    const qty = maxQty >= 2 && Math.random() < 0.4 ? 2 : 1;
    list[product.id] = qty;
    runningCost += qty * product.price;
  }

  return list;
}
