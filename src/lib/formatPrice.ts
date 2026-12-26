import { currencyPrefix } from "@/config/site";

const numberFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export function formatPrice(amount: number): string {
  return `${currencyPrefix} ${numberFormat.format(amount)}`;
}

export function formatScore(score: number): string {
  return numberFormat.format(score);
}
