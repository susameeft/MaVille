const SUFFIXES = ['', 'K', 'M', 'Md', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc'];

/** 1234 → « 1,23K », 15 → « 15 ». */
export function formatMoney(value: number): string {
  const n = Math.floor(Math.max(0, value));
  if (n < 1000) return String(n);
  let tier = Math.min(Math.floor(Math.log10(n) / 3), SUFFIXES.length - 1);
  let scaled = n / Math.pow(1000, tier);
  if (scaled >= 999.995 && tier < SUFFIXES.length - 1) {
    tier += 1;
    scaled /= 1000;
  }
  const digits = scaled < 10 ? 2 : scaled < 100 ? 1 : 0;
  const text = (Math.floor(scaled * 10 ** digits) / 10 ** digits).toFixed(digits);
  return text.replace('.', ',') + SUFFIXES[tier];
}

/** 272 → « 4:32 ». */
export function formatTimer(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** 7860 → « 2 h 11 min ». */
export function formatDuration(seconds: number): string {
  const total = Math.floor(seconds / 60);
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `${Math.max(1, m)} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}
