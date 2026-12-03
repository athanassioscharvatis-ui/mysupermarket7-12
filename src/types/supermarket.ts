export type Stage = 'shop' | 'calculation' | 'payment' | 'change' | 'success';

export type Operation = 'add' | 'subtract' | null;

export type Denomination = 1 | 2 | 5 | 10 | 20 | 50;

export type WalletOverpayMode = 'correct' | 'accept';

export type CashierFirstOfferMode = 'random' | 'exact' | 'wrong';

export type BudgetMode = 'none' | 'wallet' | 'custom';

export type WalletCounts = Partial<Record<Denomination, number>>;

export type ProductId =
  | 'bread'
  | 'milk'
  | 'juice'
  | 'pasta'
  | 'cheese'
  | 'cereal'
  | 'cookies'
  | 'coffee'
  | 'honey'
  | 'olive_oil'
  | 'yogurt'
  | 'deodorant'
  | 'pads';

export interface Product {
  id: ProductId;
  name: string;
  price: number;
  image: string;
  tint: string;
  borderTint: string;
}

export interface BasketAction {
  name: string;
  delta: number;
}

export interface FeedbackState {
  message: string;
  good: boolean;
}
