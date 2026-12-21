<template>
  <div class="search-shell">
    <form @submit.prevent="handleSubmit" class="search_bar">
      <button
        ref="providerChip"
        class="provider-chip"
        type="button"
        :aria-expanded="panelOpen"
        aria-haspopup="listbox"
        @click="togglePanel"
      >
        <img
          class="provider-icon"
          :class="{ 'invert-dark': currentProvider.invertDark }"
          :src="currentProvider.icon"
          alt=""
          width="16"
          height="16"
          aria-hidden="true"
        >
        <span class="provider-name">{{ currentProvider.name }}</span>
        <svg class="provider-chevron" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
          <path d="m2.5 4.5 3.5 3 3.5-3" />
        </svg>
      </button>

      <span class="search-field">
        <label class="sr-only" for="search_input">搜索内容或网址</label>
        <input
          ref="searchInput"
          v-model="query"
          class="search"
          id="search_input"
          maxlength="2048"
          type="search"
          autocomplete="off"
          autofocus
          enterkeyhint="go"
          spellcheck="false"
          :placeholder="searchPlaceholder"
          @keydown="handleInputKeydown"
        >
        <span v-if="triggerProvider && !activeProvider" class="search-hint" aria-live="polite">
          Tab {{ triggerProvider.group === 'ai' ? '问' : '搜' }} {{ triggerProvider.name }}
        </span>
        <button
          v-show="query"
          class="search-clear-button"
          type="button"
          aria-label="清除搜索内容"
          title="清除搜索内容"
          @click="clearSearch"
        >
          <svg
            class="clear-icon"
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
      </span>
      <button type="submit" id="search_submit" aria-label="搜索">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
             stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false">
          <circle cx="10.5" cy="10.5" r="7" />
          <path d="m16 16 5 5" />
        </svg>
      </button>
    </form>

    <div
      v-if="panelOpen"
      ref="providerPanel"
      class="provider-panel"
      role="listbox"
      aria-label="选择搜索方式"
      @keydown="handlePanelKeydown"
    >
      <input
        ref="panelFilterInput"
        v-model="panelQuery"
        class="provider-filter"
        type="search"
        placeholder="输入名称或别名筛选"
        aria-label="筛选搜索方式"
      >
      <div v-for="group in filteredGroups" :key="group.key" class="provider-group">
        <p class="provider-group-title">{{ group.label }}</p>
        <button
          v-for="provider in group.providers"
          :key="provider.key"
          class="provider-option"
          :class="{ highlighted: highlightedProvider?.key === provider.key }"
          type="button"
          role="option"
          :aria-selected="highlightedProvider?.key === provider.key"
          @mouseenter="highlightedIndex = flatFilteredProviders.findIndex(item => item.key === provider.key)"
          @click="selectProvider(provider)"
        >
          <img
            class="provider-icon option-icon"
            :class="{ 'invert-dark': provider.invertDark }"
            :src="provider.icon"
            alt=""
            width="18"
            height="18"
            loading="lazy"
            aria-hidden="true"
          >
          <span class="provider-option-name">{{ provider.name }}</span>
          <small>{{ provider.key }}</small>
        </button>
      </div>
      <p v-if="flatFilteredProviders.length === 0" class="provider-empty">没有匹配的搜索方式</p>
    </div>

    <p v-if="notice" class="search-notice" role="status">{{ notice }}</p>
  </div>
</template>

<script lang="ts" setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import {
  findTriggerProvider,
  resolveSearchAction,
  SEARCH_PROVIDERS,
  type SearchProvider,
  type SearchProviderGroup
} from '@/composables/useSearch'

const STORAGE_KEY = 'websites-search-engine'
const defaultEngine = ref(readStoredEngine())
const activeProvider = ref<SearchProvider | null>(null)
const query = ref('')
const panelQuery = ref('')
const panelOpen = ref(false)
const highlightedIndex = ref(0)
const notice = ref('')
const searchInput = ref<HTMLInputElement | null>(null)
const panelFilterInput = ref<HTMLInputElement | null>(null)
const providerPanel = ref<HTMLElement | null>(null)
const providerChip = ref<HTMLButtonElement | null>(null)
let lastTabAt = 0
let noticeTimer: ReturnType<typeof setTimeout> | undefined

const providerGroups: Array<{ key: SearchProviderGroup; label: string; providers: SearchProvider[] }> = [
  { key: 'searchEngine', label: '搜索引擎', providers: SEARCH_PROVIDERS.searchEngine },
  { key: 'site', label: '站内搜索', providers: SEARCH_PROVIDERS.site },
  { key: 'ai', label: 'AI', providers: SEARCH_PROVIDERS.ai }
]

const currentProvider = computed(() => activeProvider.value ?? defaultEngine.value)
const searchPlaceholder = computed(() => {
  if (!activeProvider.value) return '请输入内容或网址'
  return `${activeProvider.value.group === 'ai' ? '问' : '搜'} ${activeProvider.value.name}`
})
const triggerProvider = computed(() => findTriggerProvider(query.value))
const filteredGroups = computed(() => {
  const filter = panelQuery.value.trim().toLocaleLowerCase()
  return providerGroups
    .map(group => ({
      ...group,
      providers: group.providers.filter(provider => {
        if (!filter) return true
        return [provider.key, provider.name, ...provider.aliases]
          .some(value => value.toLocaleLowerCase().includes(filter))
      })
    }))
    .filter(group => group.providers.length > 0)
})
const flatFilteredProviders = computed(() => filteredGroups.value.flatMap(group => group.providers))
const highlightedProvider = computed(() => flatFilteredProviders.value[highlightedIndex.value])

watch(panelQuery, () => {
  highlightedIndex.value = 0
})

function readStoredEngine(): SearchProvider {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return SEARCH_PROVIDERS.searchEngine.find(provider => provider.key === stored) ?? SEARCH_PROVIDERS.searchEngine[0]
  } catch {
    return SEARCH_PROVIDERS.searchEngine[0]
  }
}

function persistEngine(provider: SearchProvider) {
  try {
    localStorage.setItem(STORAGE_KEY, provider.key)
  } catch {
    return
  }
}

function focusSearch() {
  nextTick(() => searchInput.value?.focus())
}

function openPanel() {
  panelOpen.value = true
  panelQuery.value = ''
  highlightedIndex.value = 0
  nextTick(() => panelFilterInput.value?.focus())
}

function closePanel() {
  panelOpen.value = false
  panelQuery.value = ''
}

function togglePanel() {
  if (panelOpen.value) {
    closePanel()
    focusSearch()
  } else {
    openPanel()
  }
}

function selectProvider(provider: SearchProvider) {
  if (provider.group === 'searchEngine') {
    defaultEngine.value = provider
    persistEngine(provider)
    activeProvider.value = null
  } else {
    activeProvider.value = provider
  }
  query.value = ''
  closePanel()
  focusSearch()
}

function lockTriggerProvider() {
  if (!triggerProvider.value) return
  selectProvider(triggerProvider.value)
}

function handleInputKeydown(event: KeyboardEvent) {
  if (event.key === 'Tab' && !event.shiftKey) {
    const now = Date.now()
    if (triggerProvider.value && !activeProvider.value) {
      event.preventDefault()
      lockTriggerProvider()
      lastTabAt = 0
    } else if (!query.value) {
      event.preventDefault()
      if (now - lastTabAt <= 700) {
        openPanel()
        lastTabAt = 0
      } else {
        lastTabAt = now
      }
    } else {
      lastTabAt = now
    }
    return
  }

  if (event.key === 'Escape') {
    event.preventDefault()
    if (panelOpen.value) {
      closePanel()
      focusSearch()
    } else if (query.value) {
      clearSearch()
    }
    return
  }

  if (event.key === 'Backspace' && !query.value && activeProvider.value) {
    event.preventDefault()
    activeProvider.value = null
  }
}

function handlePanelKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault()
    closePanel()
    focusSearch()
    return
  }

  if (event.target !== panelFilterInput.value) return

  if (['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
    event.preventDefault()
    const count = flatFilteredProviders.value.length
    if (count === 0) return
    const columns = window.matchMedia('(max-width: 560px)').matches ? 3 : 4
    const offset = event.key === 'ArrowUp'
      ? -columns
      : event.key === 'ArrowDown'
        ? columns
        : event.key === 'ArrowLeft'
          ? -1
          : 1
    highlightedIndex.value = (highlightedIndex.value + offset + count * 2) % count
    return
  }

  if (event.key === 'Enter' && highlightedProvider.value) {
    event.preventDefault()
    selectProvider(highlightedProvider.value)
  }
}

function showNotice(message: string) {
  notice.value = message
  if (noticeTimer) clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => {
    notice.value = ''
  }, 2200)
}

async function handleSubmit() {
  const action = resolveSearchAction(query.value, activeProvider.value, defaultEngine.value.key)
  if (action.type === 'noop') return
  if (action.type === 'local-blocked') {
    window.alert(action.message)
    return
  }
  if (action.type === 'copy-and-open') {
    let copied = true
    try {
      await navigator.clipboard.writeText(action.text)
    } catch {
      copied = false
    }
    window.open(action.url, '_blank', 'noopener,noreferrer')
    showNotice(copied ? `已复制问题，正在打开 ${action.providerName}` : `已打开 ${action.providerName}，请手动输入问题`)
    query.value = ''
    activeProvider.value = null
    focusSearch()
    return
  }

  query.value = ''
  window.location.href = action.url
}

function clearSearch() {
  query.value = ''
  focusSearch()
}

function handleDocumentClick(event: MouseEvent) {
  const target = event.target as Node | null
  if (
    panelOpen.value
    && target
    && !providerPanel.value?.contains(target)
    && !providerChip.value?.contains(target)
  ) {
    closePanel()
  }
}

onMounted(() => document.addEventListener('click', handleDocumentClick))
onUnmounted(() => {
  document.removeEventListener('click', handleDocumentClick)
  if (noticeTimer) clearTimeout(noticeTimer)
})
</script>

<style lang="scss" scoped>
.search-shell {
  position: relative;
  width: min(100%, 560px);
  margin-inline: auto;
}

.search-field {
  position: relative;
  display: flex;
  align-items: center;
  min-width: 0;
  flex: 1;
}

.provider-chip,
.provider-option,
.provider-filter {
  font: inherit;
}

.provider-chip,
#search_submit {
  display: inline-flex;
  align-items: center;
  flex: 0 0 auto;
  height: 34px;
  color: inherit;
  border: 1px solid color-mix(in srgb, currentColor 16%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, currentColor 5%, transparent);
  cursor: var(--click);
}

.provider-chip {
  gap: 7px;
  min-width: 92px;
  padding: 0 10px;
}

#search_submit {
  justify-content: center;
  width: 34px;
  transition: background-color .18s ease;

  &:hover,
  &:focus-visible {
    background-color: color-mix(in srgb, currentColor 10%, transparent);
  }

  &:active {
    background-color: color-mix(in srgb, currentColor 16%, transparent);
  }
}

.provider-name {
  overflow: hidden;
  max-width: 86px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.provider-chevron {
  width: 12px;
  height: 12px;
  flex: 0 0 12px;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.5;
  opacity: .65;
}

.provider-icon {
  width: 16px;
  height: 16px;
  flex: 0 0 16px;
  object-fit: contain;
  border-radius: 23%;
  pointer-events: none;

  &.invert-dark {
    filter: var(--icon-invert-filter, invert(0));
  }

  &.option-icon {
    width: 18px;
    height: 18px;
    flex-basis: 18px;
  }
}

#search_input {
  flex: 1;
  min-width: 0;
  height: 46px;
  padding: 0 8px;
  background: transparent;
  border: 0;
  outline: 0;

  &::-webkit-search-cancel-button {
    appearance: none;
    -webkit-appearance: none;
  }
}

.search-hint {
  max-width: 44%;
  overflow: hidden;
  color: currentColor;
  font-size: 12px;
  opacity: .55;
  pointer-events: none;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.search-clear-button {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 40px;
  height: 46px;
  padding: 0;
  color: currentColor;
  border: 0;
  background: transparent;
  opacity: .52;
  cursor: var(--click) !important;
  transition: opacity .18s ease;

  &:hover,
  &:focus-visible {
    opacity: 1;
  }

  &:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: -8px;
    border-radius: 50%;
  }
}

.clear-icon {
  width: 18px;
  height: 18px;
  pointer-events: none;
}

.provider-panel {
  position: absolute;
  z-index: 5;
  top: calc(100% + 8px);
  left: 0;
  width: 100%;
  max-height: min(70vh, 460px);
  padding: 12px;
  overflow: auto;
  scrollbar-width: none;
  color: inherit;
  border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
  border-radius: 18px;
  background: var(--provider-panel-background, rgba(255, 255, 255, .96));
  box-shadow: 0 14px 36px rgba(0, 0, 0, .16);
  -webkit-backdrop-filter: blur(14px);
  backdrop-filter: blur(14px);

  &::-webkit-scrollbar {
    display: none;
  }
}

.provider-filter {
  width: 100%;
  height: 34px;
  padding: 0 11px;
  color: inherit;
  border: 1px solid color-mix(in srgb, currentColor 16%, transparent);
  border-radius: 10px;
  outline: 0;
  background: color-mix(in srgb, currentColor 5%, transparent);
}

.provider-group {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 4px;
  margin-top: 12px;
}

.provider-group-title {
  grid-column: 1 / -1;
  margin: 0 8px 5px;
  color: currentColor;
  font-size: 12px;
  opacity: .58;
  text-align: left;
}

.provider-option {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  min-width: 0;
  min-height: 34px;
  padding: 6px 7px;
  color: inherit;
  font-size: 13.5px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  cursor: var(--click);
  text-align: left;

  .provider-option-name {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &:hover,
  &.highlighted {
    background: color-mix(in srgb, currentColor 10%, transparent);
  }

  small {
    margin-left: auto;
    flex: 0 0 auto;
    font-size: 10.5px;
    opacity: .42;
  }
}

@media (max-width: 560px) {
  .search-hint {
    position: absolute;
    top: calc(100% + 8px);
    left: 8px;
    max-width: calc(100% - 8px);
  }

  .provider-group {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.provider-empty,
.search-notice {
  margin: 9px 0 0;
  color: currentColor;
  font-size: 12px;
  opacity: .65;
}

.search-notice {
  text-align: center;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
</style>
