import { clamp } from './text.js'

export function initialMemory(now = new Date()) {
  return {
    S: 3,
    D: 0.5,
    trustAlpha: 2,
    trustBeta: 1,
    useCount: 0,
    lastUsed: null,
    created: now.toISOString(),
    updated: now.toISOString(),
    importance: 0.5,
    status: 'active',
    pinned: false,
    excluded: false,
  }
}

export function retrievability(meta, now = new Date()) {
  const stability = Math.max(0.1, Number(meta?.S) || 3)
  const anchor = meta?.lastUsed || meta?.created || now.toISOString()
  const elapsedDays = Math.max(0, (now.getTime() - new Date(anchor).getTime()) / 86_400_000)
  return clamp(1 / (1 + elapsedDays / (9 * stability)), 0, 1)
}

export function review(meta, rating, now = new Date()) {
  const value = Number(rating) || 3
  const next = { ...meta, updated: now.toISOString(), lastUsed: now.toISOString(), useCount: (Number(meta.useCount) || 0) + 1 }
  if (value <= 1) {
    next.S = Math.max(0.1, (Number(meta.S) || 3) * 0.45)
    next.D = clamp((Number(meta.D) || 0.5) + 0.12, 0.05, 1)
  } else {
    const growth = value === 2 ? 1.15 : value === 4 ? 2.4 : 1.8
    next.S = Math.min(3650, Math.max(0.1, (Number(meta.S) || 3) * growth))
    next.D = clamp((Number(meta.D) || 0.5) - (value - 2) * 0.04, 0.05, 1)
  }
  return next
}
