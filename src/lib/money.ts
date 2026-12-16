/**
 * One currency format for the whole app: dollars, thousands grouped, two decimals.
 * Every page imports this rather than formatting money its own way, so a total on
 * Orders and the same total on an invoice can never print in two different shapes.
 */
export const money = (n: number) =>
  `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/**
 * The same currency in a tighter space, for chart labels where a full total will not fit.
 * Kept here next to money() so the app has one place that decides how money looks.
 */
export const moneyCompact = (n: number) => (n >= 1000 ? `$${(n / 1000).toFixed(1)}k` : `$${Math.round(n)}`);
