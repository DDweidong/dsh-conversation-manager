import assert from 'node:assert/strict'
import {
  DECISION_SOURCE,
  HANDOFF_SOURCE,
  apply,
  projectionDefinition,
} from './index.js'

const commands = new Map()
const fakeState = new Map()
const agents = new Map()
const injected = []
const compactionService = {
  async compactNow(agent) {
    compactCalls++
    assert.equal(agent.id, 'main-1')
    return { shadowedSeqs: [1, 2], shadowedTokenCount: 42 }
  },
}
let forkRequest
let renameRequests = []
let createRequest
let compactCalls = 0
let switchedDirectory

function makeAgent(id, header, events, messages) {
  const agent = {
    id,
    session: {
      header,
      events,
      snapshotEvents: () => events,
      deriveMessages: () => messages,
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
  { type: 'user/message', seq: 1, time: 1, data: { id: 'message-user' } },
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
          return name === 'compaction' && agent.id === 'main-1' ? compactionService : undefined
        },
      }
    }
    if (key === 'workspaceRegistry') {
      return {
        list: () => [{ id: 'workspace-1', path: 'D:/workspace', sessionIds: ['main-1'] }],
        resolveByPath: async path => path === 'D:/workspace'
          ? { id: 'workspace-1', path: 'D:/workspace', sessionIds: ['main-1'] }
          : undefined,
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
  async fork(request) {
    forkRequest = request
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
assert.deepEqual([...commands.keys()].sort(), ['cm-adopt', 'cm-branch', 'cm-compact', 'cm-decide', 'cm-decide-message', 'cm-handoff'])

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
assert.equal(forkRequest.atSeq, 2)
assert.equal(forkRequest.origin, 'side')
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

result = await invoke('cm-compact', { ...base, agent: source, rawInput: '' })
assert.equal(result.kind, 'success')
assert.equal(compactCalls, 1)
assert.deepEqual(JSON.parse(result.text), { status: 'compacted', items: 2, tokens: 42 })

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
