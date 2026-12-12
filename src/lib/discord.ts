import { siteConfig } from '@/lib/config'

export type DiscordStats = {
  memberCount: number
  onlineCount: number
  /**
   * - `live`:     Discord guild API via bot token (most reliable)
   * - `invite`:   Discord's public invite endpoint (no token needed)
   * - `fallback`: Discord couldn't be reached; numbers come from siteConfig
   */
  source: 'live' | 'invite' | 'fallback'
}

const GUILD_ID = process.env.DISCORD_GUILD_ID
const BOT_TOKEN = process.env.DISCORD_BOT_TOKEN

const REVALIDATE_SECONDS = 60

/** "64,000+" -> 64000 */
function parseCount(value: string): number {
  return parseInt(value.replace(/\D/g, ''), 10) || 0
}

/** "https://discord.gg/abc123" or ".../invite/abc123" -> "abc123" */
function getInviteCode(): string | null {
  const match = siteConfig.discordInvite.match(/(?:discord\.gg|discord\.com\/invite)\/([\w-]+)/i)
  return match?.[1] ?? null
}

function toStats(
  data: { approximate_member_count?: number; approximate_presence_count?: number },
  source: DiscordStats['source']
): DiscordStats | null {
  const { approximate_member_count: members, approximate_presence_count: online } = data
  if (typeof members !== 'number' || members <= 0) return null
  return { memberCount: members, onlineCount: typeof online === 'number' ? online : 0, source }
}

/** Guild lookup with a bot token. Only used when DISCORD_BOT_TOKEN + DISCORD_GUILD_ID are set. */
async function fromBot(): Promise<DiscordStats | null> {
  if (!GUILD_ID || !BOT_TOKEN) return null
  try {
    const res = await fetch(`https://discord.com/api/v10/guilds/${GUILD_ID}?with_counts=true`, {
      headers: { Authorization: `Bot ${BOT_TOKEN}` },
      next: { revalidate: REVALIDATE_SECONDS },
    })
    if (!res.ok) throw new Error(`Discord guild API error: ${res.status}`)
    return toStats(await res.json(), 'live')
  } catch (error) {
    console.error('Discord guild API fetch error:', error)
    return null
  }
}

/**
 * Public invite lookup — returns the same approximate member/online counts
 * with no credentials. Requires `siteConfig.discordInvite` to be a valid,
 * non-expired invite.
 */
async function fromInvite(): Promise<DiscordStats | null> {
  const code = getInviteCode()
  if (!code) return null
  try {
    const res = await fetch(`https://discord.com/api/v10/invites/${code}?with_counts=true`, {
      next: { revalidate: REVALIDATE_SECONDS },
    })
    if (!res.ok) throw new Error(`Discord invite API error: ${res.status}`)
    return toStats(await res.json(), 'invite')
  } catch (error) {
    console.error('Discord invite API fetch error:', error)
    return null
  }
}

/**
 * Live member / online counts. Tries the bot token first (if configured),
 * then the public invite endpoint, then falls back to the numbers in siteConfig.
 */
export async function getDiscordStats(): Promise<DiscordStats> {
  return (
    (await fromBot()) ??
    (await fromInvite()) ?? {
      memberCount: parseCount(siteConfig.memberCount),
      onlineCount: parseCount(siteConfig.onlineCount),
      source: 'fallback',
    }
  )
}
