
import { CompEntry, PriceRanges, FXRates } from "../types";
import { DEFAULT_FX_RATES } from "../constants";

export const calculatePriceRanges = (
  comps: CompEntry[], 
  fx: FXRates = DEFAULT_FX_RATES
): PriceRanges => {
  if (comps.length === 0) return { quickSale: 0, median: 0, list: 0, high: 0, sources: [] };

  // Convert all to THB and keep source info
  const normalized = comps.map(c => {
    let priceInTHB = c.price;
    if (c.currency === 'USD') priceInTHB = c.price * fx.USDTHB;
    if (c.currency === 'JPY') priceInTHB = c.price * fx.JPYTHB;
    return { ...c, priceInTHB };
  }).sort((a, b) => a.priceInTHB - b.priceInTHB);

  const pricesOnly = normalized.map(n => n.priceInTHB);

  // Advanced Outlier Removal (IQR Method)
  // We identify the middle 50% and exclude values that are 1.5x IQR away from the median
  const q1 = pricesOnly[Math.floor(pricesOnly.length / 4)];
  const q3 = pricesOnly[Math.floor(pricesOnly.length * 0.75)];
  const iqr = q3 - q1;
  const lowerBound = q1 - 1.5 * iqr;
  const upperBound = q3 + 1.5 * iqr;
  
  // Filter sources that fall within the realistic range
  const filteredSet = normalized.filter(n => n.priceInTHB >= lowerBound && n.priceInTHB <= upperBound);
  const finalPrices = filteredSet.length > 0 ? filteredSet.map(f => f.priceInTHB) : pricesOnly;

  // Calculation based ONLY on filtered (non-outlier) data
  const median = finalPrices.length % 2 === 0
    ? (finalPrices[finalPrices.length / 2 - 1] + finalPrices[finalPrices.length / 2]) / 2
    : finalPrices[Math.floor(finalPrices.length / 2)];

  return {
    quickSale: Math.round(median * 0.82), // Use a slightly more conservative quick sale factor (18% disc)
    median: Math.round(median),
    list: Math.round(median * 1.05), // Conservative retail mark
    high: Math.round(finalPrices[finalPrices.length - 1]), // MAX of the FILTERED set (Realistic high)
    sources: Array.from(new Set(comps.map(c => c.source)))
  };
};
