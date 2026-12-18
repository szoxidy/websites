export type SearchProviderGroup = 'searchEngine' | 'site' | 'ai'

export interface SearchProvider {
  key: string
  name: string
  aliases: string[]
  group: SearchProviderGroup
  icon: string
  invertDark?: boolean
  template?: string
  homeUrl: string
  mode?: 'copy-open'
}

export const SEARCH_PROVIDERS: Record<SearchProviderGroup, SearchProvider[]> = {
  searchEngine: [
    { key: 'bi', name: 'Bing', aliases: ['bing', '必应'], group: 'searchEngine', icon: './images/bing.svg', template: 'https://www.bing.com/search?q={query}', homeUrl: 'https://www.bing.com/' },
    { key: 'gg', name: 'Google', aliases: ['google', 'g', '谷歌'], group: 'searchEngine', icon: './images/Google.svg', template: 'https://www.google.com/search?q={query}', homeUrl: 'https://www.google.com/' },
    { key: 'bd', name: '百度', aliases: ['baidu', '百度'], group: 'searchEngine', icon: './images/baidu.svg', template: 'https://www.baidu.com/s?wd={query}', homeUrl: 'https://www.baidu.com/' },
    { key: 'ddg', name: 'DuckDuckGo', aliases: ['duckduckgo', 'duck'], group: 'searchEngine', icon: './images/duckduckgo.svg', template: 'https://duckduckgo.com/?q={query}', homeUrl: 'https://duckduckgo.com/' }
  ],
  site: [
    { key: 'gh', name: 'GitHub', aliases: ['github'], group: 'site', icon: './images/github.svg', invertDark: true, template: 'https://github.com/search?q={query}', homeUrl: 'https://github.com/' },
    { key: 'bb', name: '哔哩哔哩', aliases: ['bilibili', 'bili', 'b站', '哔哩哔哩'], group: 'site', icon: './images/BiliBili.png', template: 'https://search.bilibili.com/all?keyword={query}', homeUrl: 'https://www.bilibili.com/' },
    { key: 'yt', name: 'YouTube', aliases: ['youtube', '油管'], group: 'site', icon: './images/YouTube.png', template: 'https://www.youtube.com/results?search_query={query}', homeUrl: 'https://www.youtube.com/' },
    { key: 'tw', name: 'X', aliases: ['twitter', 'x', '推特'], group: 'site', icon: './images/x.svg', template: 'https://x.com/search?q={query}', homeUrl: 'https://x.com/' },
    { key: 'dy', name: '抖音', aliases: ['douyin', '抖音'], group: 'site', icon: './images/douyin.png', template: 'https://www.douyin.com/search/{query}', homeUrl: 'https://www.douyin.com/' },
    { key: 'xhs', name: '小红书', aliases: ['xiaohongshu', 'rednote', '小红书'], group: 'site', icon: './images/xiaohongshu.png', template: 'https://www.xiaohongshu.com/search_result?keyword={query}', homeUrl: 'https://www.xiaohongshu.com/' },
    { key: 'zh', name: '知乎', aliases: ['zhihu', '知乎'], group: 'site', icon: './images/KnowAlmost.png', template: 'https://www.zhihu.com/search?q={query}', homeUrl: 'https://www.zhihu.com/' },
    { key: 'mdn', name: 'MDN', aliases: ['mdn', 'mozilla'], group: 'site', icon: './images/mdn.svg', invertDark: true, template: 'https://developer.mozilla.org/zh-CN/search?q={query}', homeUrl: 'https://developer.mozilla.org/' },
    { key: 'npm', name: 'npm', aliases: ['npmjs'], group: 'site', icon: './images/npm.svg', template: 'https://www.npmjs.com/search?q={query}', homeUrl: 'https://www.npmjs.com/' },
    { key: 'wk', name: 'Wikipedia', aliases: ['wiki', 'wikipedia', '维基'], group: 'site', icon: './images/Wikipedia.png', template: 'https://zh.wikipedia.org/wiki/Special:Search?search={query}', homeUrl: 'https://zh.wikipedia.org/' },
    { key: 'tr', name: 'Google 翻译', aliases: ['translate', 'fanyi', '翻译'], group: 'site', icon: './images/Translate.png', template: 'https://translate.google.com/?sl=auto&tl=zh-CN&text={query}&op=translate', homeUrl: 'https://translate.google.com/' }
  ],
  ai: [
    { key: 'ds', name: 'DeepSeek', aliases: ['deepseek', '深度求索'], group: 'ai', icon: './images/deepseek.svg', homeUrl: 'https://chat.deepseek.com/', mode: 'copy-open' },
    { key: 'gpt', name: 'ChatGPT', aliases: ['chatgpt', 'openai'], group: 'ai', icon: './images/ChatGPT.svg', invertDark: true, template: 'https://chatgpt.com/?hints=search&q={query}', homeUrl: 'https://chatgpt.com/' },
    { key: 'gm', name: 'Gemini', aliases: ['gemini'], group: 'ai', icon: './images/gemini.svg', homeUrl: 'https://gemini.google.com/app', mode: 'copy-open' },
    { key: 'pplx', name: 'Perplexity', aliases: ['perplexity'], group: 'ai', icon: './images/perplexity.svg', template: 'https://www.perplexity.ai/search?q={query}', homeUrl: 'https://www.perplexity.ai/' },
    { key: 'metaso', name: '秘塔', aliases: ['metaso', '秘塔', '秘塔搜索'], group: 'ai', icon: './images/metaso.png', template: 'https://metaso.cn/?q={query}', homeUrl: 'https://metaso.cn/' }
  ]
}

export type SearchAction =
  | { type: 'noop' }
  | { type: 'local-blocked'; message: string }
  | { type: 'navigate'; url: string }
  | { type: 'copy-and-open'; url: string; text: string; providerName: string }

const LOCAL_PATH_PATTERN = /^(?:[a-z]:[\\/]|\\\\|file:\/\/)/i
const PROTOCOL_PATTERN = /^[a-z][a-z\d+.-]*:\/\//i
const IPV4_PATTERN = /^(25[0-5]|2[0-4]\d|[01]?\d\d?)(\.(25[0-5]|2[0-4]\d|[01]?\d\d?)){3}(:\d+)?(\/\S*)?$/
const IPV6_BRACKET_PATTERN = /^\[[0-9a-fA-F:]+\](:\d+)?(\/\S*)?$/
const IPV6_BARE_PATTERN = /^[0-9a-fA-F:]+$/
const DOMAIN_PATTERN = /^(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}(?::\d+)?(?:\/\S*)?$/
const LOCALHOST_PATTERN = /^localhost(?::\d+)?(?:\/\S*)?$/i

const allProviders = Object.values(SEARCH_PROVIDERS).flat()

function isBareIpv6(input: string): boolean {
  if (!input.includes(':') || !IPV6_BARE_PATTERN.test(input)) return false
  try {
    new URL(`http://[${input}]`)
    return true
  } catch {
    return false
  }
}

function isNavigableUrl(input: string): boolean {
  return PROTOCOL_PATTERN.test(input)
    || /^www\./i.test(input)
    || IPV4_PATTERN.test(input)
    || IPV6_BRACKET_PATTERN.test(input)
    || isBareIpv6(input)
    || DOMAIN_PATTERN.test(input)
    || LOCALHOST_PATTERN.test(input)
}

function matchesProviderExact(provider: SearchProvider, token: string): boolean {
  const normalized = token.toLocaleLowerCase()
  return [provider.key, ...provider.aliases]
    .some(value => value.toLocaleLowerCase() === normalized)
}

function matchesProviderPrefix(provider: SearchProvider, token: string): boolean {
  const normalized = token.toLocaleLowerCase()
  return [provider.key, provider.name, ...provider.aliases]
    .some(value => value.toLocaleLowerCase().startsWith(normalized))
}

export function findTriggerProvider(rawInput: string): SearchProvider | undefined {
  const input = rawInput.trim()
  if (!input || /\s/.test(input) || LOCAL_PATH_PATTERN.test(input) || isNavigableUrl(input)) return undefined

  return allProviders.find(provider => matchesProviderExact(provider, input))
    ?? (input.length >= 2 ? allProviders.find(provider => matchesProviderPrefix(provider, input)) : undefined)
}

function getSearchEngine(id: string): SearchProvider {
  return SEARCH_PROVIDERS.searchEngine.find(provider => provider.key === id) ?? SEARCH_PROVIDERS.searchEngine[0]
}

function resolveProviderAction(provider: SearchProvider, query: string): SearchAction {
  if (!query) return { type: 'navigate', url: provider.homeUrl }
  if (provider.mode === 'copy-open') {
    return { type: 'copy-and-open', url: provider.homeUrl, text: query, providerName: provider.name }
  }
  return { type: 'navigate', url: provider.template!.replace('{query}', encodeURIComponent(query)) }
}

export function resolveSearchAction(
  rawQuery: string,
  activeProvider?: SearchProvider | null,
  defaultEngineId = 'bi'
): SearchAction {
  const input = rawQuery.trim()
  if (LOCAL_PATH_PATTERN.test(input)) {
    return {
      type: 'local-blocked',
      message: '浏览器限制网页打开本地路径，请用系统文件管理器打开。'
    }
  }

  if (activeProvider) return resolveProviderAction(activeProvider, input)
  if (!input) return { type: 'noop' }

  const [firstToken, ...rest] = input.split(/\s+/)
  const inlineProvider = allProviders.find(provider => matchesProviderExact(provider, firstToken))
  if (inlineProvider) return resolveProviderAction(inlineProvider, rest.join(' '))

  if (!/\s/.test(input) && isNavigableUrl(input)) {
    if (PROTOCOL_PATTERN.test(input)) return { type: 'navigate', url: input }
    if (IPV6_BARE_PATTERN.test(input) && isBareIpv6(input)) return { type: 'navigate', url: `https://[${input}]` }
    return { type: 'navigate', url: `https://${input}` }
  }

  const engine = getSearchEngine(defaultEngineId)
  return { type: 'navigate', url: engine.template!.replace('{query}', encodeURIComponent(input)) }
}
