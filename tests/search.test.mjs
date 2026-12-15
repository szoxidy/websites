import test from 'node:test'
import assert from 'node:assert/strict'
import { resolveSearchAction } from '../src/composables/useSearch.ts'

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
