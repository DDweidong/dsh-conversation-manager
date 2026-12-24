import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

let loaded
const window = {
  __ModuleLoader__: {
    load(config) {
      loaded = config
    },
  },
}
const clientSource = readFileSync(new URL('./client.js', import.meta.url), 'utf8')
vm.runInNewContext(clientSource, { window })
assert.ok(loaded, 'client module did not register')
assert.equal(loaded.id, '@ddweidong/dsh-conversation-manager')

const React = {
  createElement() {},
  useRef() {},
  useEffect() {},
  useId() {
    return 'id'
  },
  useState() {},
  useMemo() {},
  Fragment: Symbol('fragment'),
}
const plugin = loaded.factory(name => {
  assert.equal(name, 'react')
  return React
})
assert.equal(typeof plugin.apply, 'function')
assert.ok(Array.isArray(plugin.inject))
assert.ok(plugin.inject.includes('layout'))

const registrations = []
const commands = []
const archiveCalls = []
const selectedPanels = []
let dictionaries
const ctx = {
  effect(callback) {
    const dispose = callback()
    return dispose
  },
  locale: {
    register(namespace, value) {
      assert.equal(namespace, 'conversationManager')
      assert.ok(value.en && value.zh)
      dictionaries = value
      return () => {}
    },
    bind() {
      return key => `t:${key}`
    },
  },
  slots: {
    inject(key, callback) {
      const dispose = callback()
      return dispose ?? (() => {})
    },
    register(options, component) {
      registrations.push({ name: options.name, options, component })
      return () => {}
    },
  },
  sessions: {
    refresh: async () => {},
    refreshProjections: async () => {},
  },
  uiWorkspace: {
    openSession() {},
    async archiveSession(sessionId) {
      archiveCalls.push(['archive', sessionId])
    },
    async unarchiveSession(sessionId) {
      archiveCalls.push(['unarchive', sessionId])
    },
  },
  layout: {
    selectPanel(panelId) {
      selectedPanels.push(panelId)
    },
  },
  remote: {
    commands: {
      async execute(sessionId, line) {
        commands.push({ sessionId, line })
        let text = 'session-new'
        if (line === '/cm-compaction-policy') {
          if (sessionId === 'session-bad') text = 'not-json'
          else if (sessionId === 'session-unsupported') text = JSON.stringify({ supported: false, turns: null })
          else text = JSON.stringify({ supported: true, turns: 6 })
        }
        return { ok: true, value: { result: { kind: 'success', text } } }
      },
    },
  },
}

plugin.apply(ctx)
assert.ok(dictionaries, 'locale dictionaries were not registered')
assert.deepEqual(Object.keys(dictionaries.zh).sort(), Object.keys(dictionaries.en).sort())
for (const match of clientSource.matchAll(/\bt\(['"]([^'"]+)['"]\)/g)) {
  const key = match[1]
  assert.ok(Object.hasOwn(dictionaries.en, key), `missing English translation for ${key}`)
  assert.ok(Object.hasOwn(dictionaries.zh, key), `missing Chinese translation for ${key}`)
}
const names = registrations.map(item => `${item.name}:${item.options.key ?? item.options.id}`)
assert.ok(names.includes('main:conversation-manager'))
assert.ok(names.includes('sidebar.panellist:conversation-manager'))
assert.ok(names.includes('conversation.chat.user-actions:conversation-manager-branch'))
assert.ok(names.includes('conversation.chat.assistant-actions:conversation-manager-branch'))
assert.ok(names.includes('conversation.chat.assistant-actions:conversation-manager-decision'))
assert.ok(names.includes('conversation.session.header.actions:conversation-manager-actions'))
assert.ok(names.includes('conversation.input.dock:conversation-manager-reminder'))

const sidebar = registrations.find(item => item.name === 'sidebar.panellist')
assert.equal(sidebar.options.label(), 't:panel')

const main = registrations.find(item => item.name === 'main')
const injected = main.options.inject?.() ?? {}
assert.ok(typeof injected.cm?.runCommand === 'function')
assert.ok(typeof injected.cm?.addDecisionFromMessage === 'function')
assert.ok(typeof injected.cm?.useWorkspaceArchiveFilter === 'function')
assert.ok(typeof injected.cm?.getCompactionPolicy === 'function')
assert.ok(typeof injected.cm?.archiveSideSession === 'function')
assert.ok(typeof injected.cm?.unarchiveSideSession === 'function')
assert.ok(Object.keys(main.options).includes('locale'))
const commandResult = await injected.cm.runCommand('session-1', 'cm-test', { value: 1 })
assert.equal(commandResult, 'session-new')
assert.deepEqual(commands.at(-1), { sessionId: 'session-1', line: '/cm-test {"value":1}' })
const loadedPolicy = await injected.cm.getCompactionPolicy('session-1')
assert.equal(loadedPolicy.supported, true)
assert.equal(loadedPolicy.turns, 6)
assert.equal(commands.at(-1).line, '/cm-compaction-policy')
const unsupportedPolicy = await injected.cm.getCompactionPolicy('session-unsupported')
assert.equal(unsupportedPolicy.supported, false)
assert.equal(unsupportedPolicy.turns, null)
await assert.rejects(injected.cm.getCompactionPolicy('session-bad'), /valid JSON/)
assert.equal(await injected.cm.compact('session-1', 5), 'session-new')
assert.equal(commands.at(-1).line, '/cm-compact {"turns":5}')
assert.equal(await injected.cm.compact('session-1'), 'session-new')
assert.equal(commands.at(-1).line, '/cm-compact')
await injected.cm.archiveSideSession('side-1')
await injected.cm.unarchiveSideSession('side-1')
assert.deepEqual(archiveCalls, [['archive', 'side-1'], ['unarchive', 'side-1']])
assert.deepEqual(selectedPanels, ['conversation-manager', 'conversation-manager'])

assert.equal(await injected.cm.branchFromMessage('session-1', 'message-1', '性能优化'), 'session-new')
const branchCommand = commands.at(-1)
assert.equal(branchCommand.sessionId, 'session-1')
const branchPayload = JSON.parse(branchCommand.line.slice('/cm-branch '.length))
assert.equal(branchPayload.messageId, 'message-1')
assert.match(branchPayload.title, /^性能优化 · \d{4}-\d{2}-\d{2} \d{2}:\d{2}$/)

assert.equal(await injected.cm.branchFromMessage('session-1', 'message-2', '汉'.repeat(20)), 'session-new')
const maxBranchPayload = JSON.parse(commands.at(-1).line.slice('/cm-branch '.length))
assert.equal(new TextEncoder().encode(maxBranchPayload.title).length, 80)
const branchCommandsBeforeLong = commands.length
await assert.rejects(
  injected.cm.branchFromMessage('session-1', 'message-3', '汉'.repeat(21)),
  /branchDirectionTooLong/,
)
assert.equal(commands.length, branchCommandsBeforeLong)

console.log('conversation-manager client smoke checks passed')
