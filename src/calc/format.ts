export function formatNum(n: number, sig = 4): string {
  if (!Number.isFinite(n)) return '—'
  if (n === 0) return '0'
  const abs = Math.abs(n)
  if (abs >= 1e6 || abs < 1e-4) return n.toExponential(2)
  return String(Number(n.toPrecision(sig)))
}

export function parseNum(raw: string): number | null {
  const t = raw.trim().replace(/,/g, '')
  if (t === '') return null
  const n = Number(t)
  return Number.isFinite(n) ? n : null
}

export function positive(n: number | null): n is number {
  return n !== null && Number.isFinite(n) && n > 0
}

export function nonNegative(n: number | null): n is number {
  return n !== null && Number.isFinite(n) && n >= 0
}
