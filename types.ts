
export enum Rarity {
  C = 'C',
  UC = 'UC',
  R = 'R',
  SR = 'SR',
  SEC = 'SEC',
  L = 'L',
  P = 'P'
}

export interface CardScanResult {
  card_code: string;
  card_name: string;
  language: 'TH' | 'JP' | 'EN';
  rarity: Rarity | string;
  variant: string;
  condition_estimate: string;
  confidence: number;
  thumbnail?: string;
  cost_life?: string;
  power?: string;
  counter?: string;
  color?: string[];
  attribute?: string;
  features?: string;
  effect?: string;
}

export interface CompEntry {
  source: string;
  price: number; 
  currency: 'THB' | 'USD' | 'JPY';
}

export interface PriceRanges {
  quickSale: number;
  median: number;
  list: number;
  high: number;
  sources: string[]; // List of source names used for calculation
}

export interface CollectionItem extends CardScanResult {
  id: string;
  scannedAt: string;
  quantity: number;
  priceHistory: PriceRanges;
  manualNote?: string;
  priceAlertThreshold?: number;
}

export interface FXRates {
  USDTHB: number;
  JPYTHB: number;
}
