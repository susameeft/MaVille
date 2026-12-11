/** 1234567 → « 1 234 567 » (espaces fines entre les milliers). */
export function formatMoney(value: number): string {
  return Math.floor(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}
