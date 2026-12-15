import { ref } from 'vue'

const STORAGE_KEY = 'websites-theme'
const LEGACY_KEY = 'theme'

export const prefersDark = window.matchMedia('(prefers-color-scheme: dark)')

function readStoredTheme(): 'dark' | 'light' | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'dark' || stored === 'light') return stored
    // 兼容历史键（旧版语义反置：'neon' 为深色、'dark' 为浅色），只读不写回旧键
    const legacy = localStorage.getItem(LEGACY_KEY)
    if (legacy === 'neon') return 'dark'
    if (legacy === 'dark') return 'light'
  } catch {
    // 隐私模式或存储受限时回退系统主题
  }
  return null
}

const initialStored = readStoredTheme()
export const hasManual = ref(initialStored !== null)
export const isDark = ref<boolean>(
  initialStored !== null ? initialStored === 'dark' : prefersDark.matches
)

function updateDomClasses() {
  const root = document.documentElement
  root.classList.toggle('dark-mode', isDark.value)
  root.classList.toggle('light-mode', !isDark.value)
}

updateDomClasses()

export function applyTheme(dark: boolean, persist = true) {
  isDark.value = dark
  if (persist) {
    try {
      localStorage.setItem(STORAGE_KEY, dark ? 'dark' : 'light')
    } catch {
      // 忽略存储配额/禁用异常，保持内存态生效
    }
    hasManual.value = true
  }
  updateDomClasses()
}

export function toggleTheme() {
  applyTheme(!isDark.value)
}
