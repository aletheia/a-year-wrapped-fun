import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const source = readFileSync(new URL('../src/service-worker.js', import.meta.url), 'utf8')
const url = 'https://example.org/#2026/agenti'
const current = 'wrapped-offline-v2-new'

function worker(previous, fail = false) {
  const events = {}
  const stored = new Set([previous, 'unrelated'])
  const calls = []
  const self = {
    addEventListener(type, handler) { events[type] = handler },
    skipWaiting() { calls.push('skipWaiting') },
    clients: {
      claim() { calls.push('claim') },
      matchAll() {
        return [url, 'https://example.org/other'].map(url => ({
          url, async navigate(target) { calls.push(target) },
        }))
      },
    },
  }
  const caches = {
    keys: () => [...stored],
    delete: key => stored.delete(key),
    open(key) {
      stored.add(key)
      return {
        async addAll(requests) {
          if (fail) throw new Error('incomplete download')
          assert.equal(requests[0].cache, 'reload')
          await Promise.resolve()
          calls.push('downloaded')
        },
      }
    },
  }
  runInNewContext(source, { self, caches, URL, Request, version: 'new', assets: [url] })
  function dispatch(type) {
    return new Promise(resolve => events[type]({ waitUntil: resolve }))
  }
  return { dispatch, calls, stored }
}

test('updates take over after download and migrate legacy tabs on the same slide', async () => {
  const { dispatch, calls, stored } = worker('wrapped-offline-old')
  await dispatch('install')
  await dispatch('activate')
  assert.deepEqual(calls, ['downloaded', 'skipWaiting', 'claim', url])
  assert.deepEqual(stored, new Set(['unrelated', current]))
})

test('modern tabs handle controllerchange without a second navigation from the worker', async () => {
  const { dispatch, calls, stored } = worker('wrapped-offline-v2-old')
  await dispatch('install')
  await dispatch('activate')
  assert.deepEqual(calls, ['downloaded', 'skipWaiting', 'claim'])
  assert.deepEqual(stored, new Set(['unrelated', current]))
})

test('a failed download keeps the last working cache and never takes control', async () => {
  const previous = 'wrapped-offline-v2-old'
  const { dispatch, calls, stored } = worker(previous, true)
  await assert.rejects(dispatch('install'), /incomplete download/)
  assert.deepEqual(calls, [])
  assert.deepEqual(stored, new Set(['unrelated', previous]))
})
