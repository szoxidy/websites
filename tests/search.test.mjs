import test from 'node:test'
import assert from 'node:assert/strict'
import { findTriggerProvider, resolveSearchAction, SEARCH_PROVIDERS } from '../src/composables/useSearch.ts'

test('含斜杠或空格的普通搜索词走 Bing 搜索而不误判为网址', () => {
  for (const input of ['C/C++', 'vue/react 区别', 'a/b test', '2026/12/15 天气', 'how to use vue.com']) {
    assert.deepEqual(resolveSearchAction(input), {
      type: 'navigate',
      url: `https://www.bing.com/search?q=${encodeURIComponent(input)}`,
    })
  }
})

test('显式 http:// 保留原协议，IPv4/IPv6 与域名正确跳转，本地路径被拦截', () => {
  assert.deepEqual(resolveSearchAction('http://192.168.1.1:8080/login'), {
    type: 'navigate',
    url: 'http://192.168.1.1:8080/login',
  })
  assert.deepEqual(resolveSearchAction('https://www.szoxidy.com/websites/'), {
    type: 'navigate',
    url: 'https://www.szoxidy.com/websites/',
  })
  assert.deepEqual(resolveSearchAction('192.168.1.1:8080'), {
    type: 'navigate',
    url: 'https://192.168.1.1:8080',
  })
  assert.deepEqual(resolveSearchAction('2001:db8::1'), {
    type: 'navigate',
    url: 'https://[2001:db8::1]',
  })
  assert.deepEqual(resolveSearchAction('docs.vuejs.org/guide/'), {
    type: 'navigate',
    url: 'https://docs.vuejs.org/guide/',
  })
  assert.equal(resolveSearchAction('C:\\Users\\test\\a.txt').type, 'local-blocked')
  assert.equal(resolveSearchAction('file:///C:/test.html').type, 'local-blocked')
  assert.deepEqual(resolveSearchAction('   '), { type: 'noop' })
})

test('触发词支持短码、名称前缀，并跳过网址与本地路径', () => {
  assert.equal(findTriggerProvider('gg')?.key, 'gg')
  assert.equal(findTriggerProvider('goog')?.key, 'gg')
  assert.equal(findTriggerProvider('gith')?.key, 'gh')
  assert.equal(findTriggerProvider('bili')?.key, 'bb')
  assert.equal(findTriggerProvider('xiao')?.key, 'xhs')
  assert.equal(findTriggerProvider('https://google.com'), undefined)
  assert.equal(findTriggerProvider('C:\\Users\\test'), undefined)
  assert.equal(findTriggerProvider('g'), findTriggerProvider('gg'))
})

test('行内直搜只接受首词精确触发，普通英文短语继续使用默认引擎', () => {
  assert.deepEqual(resolveSearchAction('gh vue 3'), {
    type: 'navigate',
    url: 'https://github.com/search?q=vue%203'
  })
  assert.deepEqual(resolveSearchAction('gg vite'), {
    type: 'navigate',
    url: 'https://www.google.com/search?q=vite'
  })
  assert.deepEqual(resolveSearchAction('ds 解释快排'), {
    type: 'copy-and-open',
    url: 'https://chat.deepseek.com/',
    text: '解释快排',
    providerName: 'DeepSeek'
  })
  assert.deepEqual(resolveSearchAction('how to use vue'), {
    type: 'navigate',
    url: 'https://www.bing.com/search?q=how%20to%20use%20vue'
  })
})

test('锁定站内或 AI 胶囊后按对应模式执行，空输入打开首页', () => {
  const deepSeek = SEARCH_PROVIDERS.ai.find(provider => provider.key === 'ds')
  const gemini = SEARCH_PROVIDERS.ai.find(provider => provider.key === 'gm')
  const github = SEARCH_PROVIDERS.site.find(provider => provider.key === 'gh')
  assert.ok(deepSeek && gemini && github)
  assert.deepEqual(resolveSearchAction('解释快排', deepSeek), {
    type: 'copy-and-open',
    url: 'https://chat.deepseek.com/',
    text: '解释快排',
    providerName: 'DeepSeek'
  })
  assert.deepEqual(resolveSearchAction('', gemini), {
    type: 'navigate',
    url: 'https://gemini.google.com/app'
  })
  assert.deepEqual(resolveSearchAction('vue 3', github), {
    type: 'navigate',
    url: 'https://github.com/search?q=vue%203'
  })
})

test('默认搜索引擎可切换，非法 id 回退 Bing', () => {
  assert.deepEqual(resolveSearchAction('vite', null, 'ddg'), {
    type: 'navigate',
    url: 'https://duckduckgo.com/?q=vite'
  })
  assert.deepEqual(resolveSearchAction('vite', null, 'unknown'), {
    type: 'navigate',
    url: 'https://www.bing.com/search?q=vite'
  })
})
