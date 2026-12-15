export type SearchAction =
  | { type: 'noop' }
  | { type: 'local-blocked'; message: string }
  | { type: 'navigate'; url: string }

const LOCAL_PATH_PATTERN = /^(?:[a-z]:[\\/]|\\\\|file:\/\/)/i
const PROTOCOL_PATTERN = /^https?:\/\//i
const IPV4_PATTERN = /^(25[0-5]|2[0-4]\d|[01]?\d\d?)(\.(25[0-5]|2[0-4]\d|[01]?\d\d?)){3}(:\d+)?(\/\S*)?$/
const IPV6_BRACKET_PATTERN = /^\[[0-9a-fA-F:]+\](:\d+)?(\/\S*)?$/
const IPV6_BARE_PATTERN = /^[0-9a-fA-F:]+$/
const DOMAIN_PATTERN = /^(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}(?::\d+)?(?:\/\S*)?$/

function isBareIpv6(input: string): boolean {
  if (!input.includes(':') || !IPV6_BARE_PATTERN.test(input)) return false
  try {
    new URL(`http://[${input}]`)
    return true
  } catch {
    return false
  }
}

export function resolveSearchAction(rawQuery: string): SearchAction {
  const input = rawQuery.trim()
  if (!input) return { type: 'noop' }

  if (LOCAL_PATH_PATTERN.test(input)) {
    return {
      type: 'local-blocked',
      message: '浏览器限制网页打开本地路径，请用系统文件管理器打开。',
    }
  }

  // 含空白一律按搜索词处理，避免把 "vue/react 区别" 或 "how to use vue.com" 误判为网址
  if (!/\s/.test(input)) {
    if (PROTOCOL_PATTERN.test(input)) {
      return { type: 'navigate', url: input }
    }
    if (/^www\./i.test(input)) {
      return { type: 'navigate', url: `https://${input}` }
    }
    if (IPV4_PATTERN.test(input)) {
      return { type: 'navigate', url: `https://${input}` }
    }
    if (IPV6_BRACKET_PATTERN.test(input)) {
      return { type: 'navigate', url: `https://${input}` }
    }
    if (isBareIpv6(input)) {
      return { type: 'navigate', url: `https://[${input}]` }
    }
    if (DOMAIN_PATTERN.test(input)) {
      return { type: 'navigate', url: `https://${input}` }
    }
  }

  return {
    type: 'navigate',
    url: `https://www.bing.com/search?q=${encodeURIComponent(input)}`,
  }
}
