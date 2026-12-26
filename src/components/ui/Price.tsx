import { formatPrice } from "@/lib/formatPrice";

interface PriceProps {
  amount: number;
  className?: string;
}

export function Price({ amount, className = "" }: PriceProps) {
  return <span className={`whitespace-nowrap tabular-nums ${className}`}>{formatPrice(amount)}</span>;
}
