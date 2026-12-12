'use client'

import { useSyncExternalStore } from 'react'
import { siteConfig } from '@/lib/config'
import type { DiscordStats } from '@/lib/discord'

/**
 * One shared store for the whole page: every <LiveCount /> and <Stats />
 * subscribes to the same snapshot, so we make a single request to
 * /api/discord-stats (not one per component) and re-poll while the tab is open.
 */
const POLL_MS = 60_000

let snapshot: DiscordStats | null = null
let timer: ReturnType<typeof setInterval> | undefined
const listeners = new Set<() => void>()

async function refresh() {
  if (typeof document !== 'undefined' && document.hidden) return
  try {
    const res = await fetch('/api/discord-stats')
    if (!res.ok) return
    const next: DiscordStats = await res.json()
    if (
      snapshot?.memberCount !== next.memberCount ||
      snapshot?.onlineCount !== next.onlineCount ||
      snapshot?.source !== next.source
    ) {
      snapshot = next
      listeners.forEach((l) => l())
    }
  } catch {
    // Keep showing the last good value (or the static config text).
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (listeners.size === 1) {
    refresh()
    timer = setInterval(refresh, POLL_MS)
  }
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0 && timer) {
      clearInterval(timer)
      timer = undefined
    }
  }
}

/** Latest stats from /api/discord-stats, or null until the first response. */
export function useDiscordStats(): DiscordStats | null {
  return useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => null
  )
}

/** True when the numbers came from Discord rather than the config fallback. */
export function isLiveSource(stats: DiscordStats | null): stats is DiscordStats {
  return stats !== null && stats.source !== 'fallback'
}

/**
 * Renders the live member or online count inline. Until Discord responds
 * (or if it can't be reached) it shows the static text from siteConfig,
 * so there's no empty flash and the server-rendered HTML is unchanged.
 */
export default function LiveCount({ kind }: { kind: 'members' | 'online' }) {
  const stats = useDiscordStats()
  const staticText = kind === 'members' ? siteConfig.memberCount : siteConfig.onlineCount
  const live = isLiveSource(stats) ? (kind === 'members' ? stats.memberCount : stats.onlineCount) : 0

  return <span className="tabular-nums">{live > 0 ? live.toLocaleString('en-IN') : staticText}</span>
}
