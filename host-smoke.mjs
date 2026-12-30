import assert from 'node:assert/strict'
import {
  DECISION_SOURCE,
  HANDOFF_SOURCE,
  MARK_SOURCE,
  apply,
  projectionDefinition,
} from './index.js'

const commands = new Map()
const fakeState = new Map()
const agents = new Map()
const injected = []
const appended = []
const retentionTurns = new Map()
let compactionSupportsPolicy = true
let compactResult = { shadowedSeqs: [1, 2], shadowedTokenCount: 42 }
let inspectRetentionResult = 'compactable'
const compactionService = {
  async compactNow(agent) {
    compactCalls++
    assert.equal(agent.id, 'main-1')
    return compactResult
  },
  getRetentionTurns(sessionId) {
    return retentionTurns.get(sessionId)
  },
  setRetentionTurns(sessionId, turns) {
    retentionTurns.set(sessionId, turns)
    return turns
  },
  inspectManualRetention() {
    return inspectRetentionResult
  },
}
const plainCompactionService = {
  async compactNow(agent) {
    compactCalls++
    assert.equal(agent.id, 'main-1')
    return compactResult
  },
}
let forkRequest
let renameRequests = []
let createRequest
let compactCalls = 0
let switchedDirectory
let archivedSessionIds = []

function makeAgent(id, header, events, messages) {
  const agent = {
    id,
    session: {
      id,
      header: { ...header, id },
      events,
      snapshotEvents: () => events,
      deriveMessages: () => messages,
      append(type, data, options) {
        const seq = events.reduce((max, event) => Math.max(max, event.seq ?? 0), 0) + 1
        const event = { type, seq, time: seq * 1000, data, ...(options ?? {}) }
        events.push(event)
        appended.push({ agentId: id, event })
        return event
      },
    },
    inject(message) {
      injected.push({ id, message })
    },
    status: 'idle',
  }
  agents.set(id, agent)
  return agent
}

const sourceEvents = [
  {
    type: 'user/message',
    seq: 1,
    time: 1,
    data: {
      id: 'message-user',
      role: 'user',
      content: [{
        type: 'text',
        text: 'Please keep the user-message architecture and note every constraint clearly for future turns.',
      }],
      source: { kind: 'user' },
    },
  },
  {
    type: 'assistant/message',
    seq: 2,
    time: 2,
    data: {
      message: {
        id: 'message-assistant',
        role: 'assistant',
        content: [{ type: 'text', text: 'Use SQLite for storage.' }],
        source: { kind: 'model' },
      },
    },
  },
  {
    type: 'user/message',
    seq: 3,
    time: 3,
    data: {
      id: 'message-user-2',
      role: 'user',
      content: [{
        type: 'text',
        text: 'A second user message that is deliberately long enough to require an excerpt so the marker stays short while the ledger keeps the complete text.',
      }],
      source: { kind: 'user' },
    },
  },
  {
    type: 'assistant/message',
    seq: 4,
    time: 4,
    data: {
      message: {
        id: 'message-assistant-2',
        role: 'assistant',
        content: [{ type: 'text', text: 'Use a durable marker for local decisions.' }],
        source: { kind: 'model' },
      },
    },
  },
]
const source = makeAgent('main-1', { cwd: 'D:/workspace', agentPreset: 'standard' }, sourceEvents, [
  { role: 'user', content: [{ type: 'text', text: 'Please keep this architecture.' }], source: { kind: 'user' } },
  { role: 'assistant', content: [{ type: 'text', text: 'Understood.' }], source: { kind: 'model' } },
])
fakeState.set(source.session, {
  view: {
    decisions: [{
      id: 'd-1',
      text: 'Use SQLite.',
      seq: 1,
      time: 1,
      pending: false,
      note: 'Keep migrations simple.',
    }],
    handoffs: [],
  },
  queueIds: { 'next-turn': [], 'next-step': [] },
})

const side = makeAgent('side-1', { cwd: 'D:/workspace', parentSession: 'main-1', origin: 'side' }, [], [])
const newAgent = makeAgent('new-1', { cwd: 'D:/workspace' }, [], [])
agents.set('main-1', source)

const ctx = {
  effect(callback) {
    callback()
  },
  commands: {
    register(definition) {
      commands.set(definition.name, definition)
      return () => commands.delete(definition.name)
    },
  },
  sessionProjections: {
    async register(definition) {
      assert.equal(definition.key, projectionDefinition.key)
      return {
        stateOf(session) {
          return fakeState.get(session) ?? definition.init()
        },
      }
    },
  },
  get(key) {
    if (key === 'agents') return agents
    if (key === 'sessionController') return sessionController
    if (key === 'agentPresets') {
      return {
        presetForSession(session) {
          return session.header.agentPreset ?? null
        },
        serviceFor(agent, name) {
          if (name === 'compaction' && agent.id === 'main-1') {
            return compactionSupportsPolicy ? compactionService : plainCompactionService
          }
          return undefined
        },
      }
    }
    if (key === 'workspaceRegistry') {
      return {
        list: () => [{ id: 'workspace-1', defaultEnvironmentId: 'env-1', sessionIds: ['main-1'] }],
        get archivedSessionIds() {
          return archivedSessionIds
        },
        resolveByPath: async path => path === 'D:/workspace'
          ? { id: 'workspace-1', defaultEnvironmentId: 'env-1', sessionIds: ['main-1'] }
          : undefined,
        environments: {
          mainDirectory(id) {
            assert.equal(id, 'env-1')
            return 'D:/workspace'
          },
        },
      }
    }
    if (key === 'workingDirectory') {
      return {
        get: () => 'D:/worktree',
        host: () => undefined,
        set: async (agent, path) => {
          switchedDirectory = { id: agent.id, path }
          return path
        },
      }
    }
    return undefined
  },
}

const sessionController = {
  async forkSession(sessionId, plan) {
    forkRequest = { sessionId, plan }
    return { sessionId: 'branch-1' }
  },
  async rename(request) {
    renameRequests.push(request)
    return { title: request.title, seq: 1 }
  },
  async create(request) {
    createRequest = request
    return { sessionId: 'new-1', agentPreset: 'standard' }
  },
  async resolveAgent(sessionId) {
    const agent = agents.get(sessionId)
    return agent ? { agent } : { error: { code: 'session/not-found', message: 'missing' } }
  },
}

await apply(ctx)
assert.deepEqual([...commands.keys()].sort(), [
  'cm-adopt',
  'cm-branch',
  'cm-compact',
  'cm-compaction-policy',
  'cm-decide',
  'cm-decide-message',
  'cm-decide-user-message',
  'cm-handoff',
  'cm-mark-message',
])

async function invoke(name, invocation) {
  return commands.get(name).handler(invocation)
}

const base = { commandId: 'command-1', signal: new AbortController().signal }

let result = await invoke('cm-branch', {
  ...base,
  agent: source,
  rawInput: ` ${JSON.stringify({ messageId: 'message-assistant', title: 'Investigate compatibility' })}`,
})
assert.equal(result.kind, 'success')
assert.equal(result.text, 'branch-1')
assert.equal(forkRequest.sessionId, 'main-1')
assert.equal(typeof forkRequest.plan, 'function')
const forkPlan = await forkRequest.plan({})
assert.deepEqual(forkPlan.cut, { kind: 'exact', seq: 2 })
assert.deepEqual(forkPlan.meta, { origin: 'side', parentSession: 'main-1' })
assert.deepEqual(renameRequests.at(-1), { sessionId: 'branch-1', title: 'Investigate compatibility' })

result = await invoke('cm-branch', { ...base, agent: source, rawInput: ' {}' })
assert.equal(result.kind, 'error')
assert.match(result.text, /messageId is required/)

result = await invoke('cm-decide', { ...base, agent: source, rawInput: ' {"text":"Keep SQLite","note":"Simplify the stack"}' })
assert.equal(result.kind, 'success')
assert.equal(injected.at(-1).id, 'main-1')
assert.equal(injected.at(-1).message.source.kind, DECISION_SOURCE)
assert.equal(injected.at(-1).message.source.note, 'Simplify the stack')
assert.match(injected.at(-1).message.content[0].text, /Keep SQLite/)
assert.match(injected.at(-1).message.content[0].text, /Simplify the stack/)

result = await invoke('cm-decide-message', {
  ...base,
  agent: source,
  rawInput: ` ${JSON.stringify({ messageId: 'message-assistant', note: 'Avoid ORM' })}`,
})
assert.equal(result.kind, 'success')
assert.equal(injected.at(-1).id, 'main-1')
assert.equal(injected.at(-1).message.source.kind, DECISION_SOURCE)
assert.equal(injected.at(-1).message.source.note, 'Avoid ORM')
assert.equal(injected.at(-1).message.source.originMessageId, 'message-assistant')
assert.match(injected.at(-1).message.content[0].text, /Use SQLite for storage\./)
assert.match(injected.at(-1).message.content[0].text, /Avoid ORM/)

fakeState.get(source.session).view.decisions.push({
  id: 'recorded-answer',
  text: 'Use SQLite for storage.',
  seq: 3,
  time: 3,
  pending: false,
  note: 'Avoid ORM',
  originMessageId: 'message-assistant',
})
const beforeDuplicate = injected.length
result = await invoke('cm-decide-message', {
  ...base,
  agent: source,
  rawInput: ' {"messageId":"message-assistant","note":"Another note"}',
})
assert.equal(result.kind, 'success')
assert.match(result.text, /already recorded/)
assert.equal(injected.length, beforeDuplicate)

const userMessageText = 'Please keep the user-message architecture and note every constraint clearly for future turns.'
result = await invoke('cm-decide-user-message', {
  ...base,
  agent: source,
  rawInput: ` ${JSON.stringify({ messageId: 'message-user', note: 'From the user source' })}`,
})
assert.equal(result.kind, 'success')
assert.equal(injected.at(-1).id, 'main-1')
assert.equal(injected.at(-1).message.source.kind, DECISION_SOURCE)
assert.equal(injected.at(-1).message.source.originMessageId, 'message-user')
assert.equal(injected.at(-1).message.source.originRole, 'user')
assert.equal(injected.at(-1).message.source.note, 'From the user source')
assert.match(injected.at(-1).message.content[0].text, new RegExp(userMessageText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
assert.match(injected.at(-1).message.content[0].text, /From the user source/)

const appendedBeforeBlockedMark = appended.length
result = await invoke('cm-mark-message', {
  ...base,
  agent: source,
  rawInput: ` ${JSON.stringify({ messageId: 'message-assistant', note: 'Record as a mark' })}`,
})
assert.equal(result.kind, 'success')
assert.match(result.text, /already recorded/)
assert.equal(appended.length, appendedBeforeBlockedMark)

const injectedBeforeMark = injected.length
result = await invoke('cm-mark-message', {
  ...base,
  agent: source,
  rawInput: ` ${JSON.stringify({ messageId: 'message-assistant-2', note: 'Record as a mark' })}`,
})
assert.equal(result.kind, 'success')
assert.equal(result.text, 'Decision marked.')
assert.equal(injected.length, injectedBeforeMark)
let markEvent = appended.at(-1).event
assert.equal(markEvent.type, 'user/message')
assert.equal(markEvent.surfaceOp, 'append')
assert.equal(markEvent.data.role, 'user')
assert.equal(markEvent.data.source.kind, MARK_SOURCE)
assert.equal(markEvent.data.source.originMessageId, 'message-assistant-2')
assert.equal(markEvent.data.source.originRole, 'assistant')
assert.equal(markEvent.data.source.decisionText, 'Use a durable marker for local decisions.')
assert.equal(markEvent.data.source.note, 'Record as a mark')
assert.match(markEvent.data.content[0].text, /\[Decision marked\]/)
assert.match(markEvent.data.content[0].text, /Source excerpt: Use a durable marker for local decisions\./)
assert.match(markEvent.data.content[0].text, /Record as a mark/)

result = await invoke('cm-mark-message', {
  ...base,
  agent: source,
  rawInput: ' {"messageId":"message-user-2"}',
})
assert.equal(result.kind, 'success')
assert.equal(result.text, 'Decision marked.')
markEvent = appended.at(-1).event
const secondUserMessageText = 'A second user message that is deliberately long enough to require an excerpt so the marker stays short while the ledger keeps the complete text.'
assert.equal(markEvent.data.source.originMessageId, 'message-user-2')
assert.equal(markEvent.data.source.originRole, 'user')
assert.equal(markEvent.data.source.decisionText, secondUserMessageText)
assert.equal(markEvent.data.source.note, undefined)
assert.match(markEvent.data.content[0].text, /The user marked a user message as a confirmed decision\./)
assert.ok(!markEvent.data.content[0].text.includes(secondUserMessageText), 'the model marker must carry only an excerpt, not the full text')

const appendedBeforeDuplicateMark = appended.length
result = await invoke('cm-mark-message', {
  ...base,
  agent: source,
  rawInput: ' {"messageId":"message-assistant-2"}',
})
assert.equal(result.kind, 'success')
assert.match(result.text, /already recorded/)
assert.equal(appended.length, appendedBeforeDuplicateMark)

const injectedBeforeMarkedAction = injected.length
result = await invoke('cm-decide-message', {
  ...base,
  agent: source,
  rawInput: ' {"messageId":"message-assistant-2"}',
})
assert.equal(result.kind, 'success')
assert.match(result.text, /already recorded/)
assert.equal(injected.length, injectedBeforeMarkedAction)

result = await invoke('cm-mark-message', {
  ...base,
  agent: source,
  rawInput: ` ${JSON.stringify({ messageId: markEvent.data.id })}`,
})
assert.equal(result.kind, 'error')
assert.match(result.text, /could not be found/)

result = await invoke('cm-adopt', { ...base, agent: side, rawInput: ' {"text":"Use SQLite","note":"From the side branch"}' })
assert.equal(result.kind, 'success')
assert.equal(injected.at(-1).id, 'main-1')
assert.equal(injected.at(-1).message.source.kind, DECISION_SOURCE)
assert.equal(injected.at(-1).message.source.note, 'From the side branch')
assert.match(injected.at(-1).message.content[0].text, /adopted/)
assert.match(injected.at(-1).message.content[0].text, /From the side branch/)

const beforeSeedAdopt = injected.length
result = await invoke('cm-adopt', { ...base, agent: side, rawInput: ' {"text":"Use SQLite.","note":"Keep migrations simple."}' })
assert.equal(result.kind, 'success')
assert.match(result.text, /already present/)
assert.equal(injected.length, beforeSeedAdopt)
result = await invoke('cm-adopt', { ...base, agent: side, rawInput: ' {"text":"Use SQLite.","note":"Different note"}' })
assert.equal(result.kind, 'success')
assert.equal(injected.length, beforeSeedAdopt + 1)

archivedSessionIds = ['main-1']
const beforeArchivedAdopt = injected.length
result = await invoke('cm-adopt', { ...base, agent: side, rawInput: ' {"text":"Use Postgres","note":""}' })
assert.equal(result.kind, 'error')
assert.match(result.text, /archived/)
assert.equal(injected.length, beforeArchivedAdopt)
archivedSessionIds = []

result = await invoke('cm-compact', { ...base, agent: source, rawInput: '' })
assert.equal(result.kind, 'success')
assert.equal(compactCalls, 1)
assert.deepEqual(JSON.parse(result.text), { status: 'compacted', items: 2, tokens: 42 })

result = await invoke('cm-compaction-policy', { ...base, agent: source })
assert.equal(result.kind, 'success')
assert.deepEqual(JSON.parse(result.text), { supported: true, turns: null })

result = await invoke('cm-compact', { ...base, agent: source, rawInput: ' {"turns":6}' })
assert.equal(result.kind, 'success')
assert.equal(compactCalls, 2)
assert.equal(retentionTurns.get('main-1'), 6)
result = await invoke('cm-compaction-policy', { ...base, agent: source })
assert.equal(result.kind, 'success')
assert.deepEqual(JSON.parse(result.text), { supported: true, turns: 6 })

result = await invoke('cm-compact', { ...base, agent: source, rawInput: ' {"turns":0}' })
assert.equal(result.kind, 'error')
assert.match(result.text, /positive integer/)
assert.equal(compactCalls, 2)

compactionSupportsPolicy = false
result = await invoke('cm-compaction-policy', { ...base, agent: source })
assert.equal(result.kind, 'success')
assert.deepEqual(JSON.parse(result.text), { supported: false, turns: null })
result = await invoke('cm-compact', { ...base, agent: source, rawInput: ' {"turns":4}' })
assert.equal(result.kind, 'error')
assert.match(result.text, /Retained-turn compaction is unavailable/)
assert.equal(compactCalls, 2)
result = await invoke('cm-compact', { ...base, agent: source, rawInput: '' })
assert.equal(result.kind, 'success')
assert.equal(compactCalls, 3)
compactionSupportsPolicy = true

compactResult = null
inspectRetentionResult = 'retained-only'
result = await invoke('cm-compact', { ...base, agent: source, rawInput: ' {"turns":3}' })
assert.equal(result.kind, 'success')
assert.deepEqual(JSON.parse(result.text), { status: 'retained-only' })
assert.equal(compactCalls, 4)
assert.equal(retentionTurns.get('main-1'), 3)

inspectRetentionResult = 'empty'
result = await invoke('cm-compact', { ...base, agent: source, rawInput: ' {"turns":2}' })
assert.equal(result.kind, 'success')
assert.deepEqual(JSON.parse(result.text), { status: 'empty' })
assert.equal(compactCalls, 5)
compactResult = { shadowedSeqs: [1, 2], shadowedTokenCount: 42 }
inspectRetentionResult = 'compactable'

const injectedBefore = injected.length
result = await invoke('cm-handoff', {
  ...base,
  agent: source,
  rawInput: ' {"recentMessages":4,"includeDecisions":true,"title":"Continue with memory"}',
})
assert.equal(result.kind, 'success')
assert.equal(result.text, 'new-1')
assert.deepEqual(createRequest, { workspaceId: 'workspace-1', agentPreset: 'standard' })
assert.equal(renameRequests.at(-1).sessionId, 'new-1')
assert.equal(renameRequests.at(-1).title, 'Continue with memory')
assert.equal(injected.length, injectedBefore + 1)
assert.equal(injected.at(-1).id, 'new-1')
assert.equal(injected.at(-1).message.source.kind, HANDOFF_SOURCE)
assert.deepEqual(switchedDirectory, { id: 'new-1', path: 'D:/worktree' })
assert.match(injected.at(-1).message.content[0].text, /Use SQLite/)
assert.match(injected.at(-1).message.content[0].text, /Note: Keep migrations simple\./)
assert.match(injected.at(-1).message.content[0].text, /Please keep this architecture/)
assert.match(injected.at(-1).message.content[0].text, /new session with its memory/)
assert.match(injected.at(-1).message.content[0].text, /Working directory: D:\/worktree/)

console.log('conversation-manager host smoke checks passed')
