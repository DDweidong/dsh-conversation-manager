import assert from 'node:assert/strict'
import {
  DECISION_SOURCE,
  HANDOFF_SOURCE,
  MARK_SOURCE,
  buildHandoffText,
  findMessageSeq,
  recentTextMessages,
  projectionDefinition,
} from './index.js'

function event(type, data, seq) {
  return { type, data, seq, time: seq * 1000 }
}

const decision = {
  id: 'm-1',
  role: 'user',
  content: [{ type: 'text', text: '[Confirmed decision]\nKeep SQLite' }],
  source: { kind: DECISION_SOURCE },
}

let state = projectionDefinition.init()
state = projectionDefinition.apply(state, event('agent/inbox/spliced', {
  target: 'next-step',
  start: 0,
  inserted: [decision],
}, 1))
assert.equal(state.view.decisions.length, 1)
assert.equal(state.view.decisions[0].pending, true)
assert.equal(state.view.decisions[0].text, 'Keep SQLite')

state = projectionDefinition.apply(state, event('agent/inbox/spliced', {
  target: 'next-step',
  start: 0,
  removedCount: 1,
}, 2))
assert.equal(state.view.decisions.length, 0, 'a claimed message stops being pending')
state = projectionDefinition.apply(state, event('user/message', decision, 3))
assert.equal(state.view.decisions.length, 1)
assert.equal(state.view.decisions[0].pending, false)
assert.equal(state.view.decisions[0].seq, 3)
const same = projectionDefinition.apply(state, event('turn/start', { turn: 1 }, 4))
assert.equal(same, state, 'unrelated events must preserve the state reference')
projectionDefinition.stateSchema.parse(state)

const sentinel = {
  id: 'm-2',
  role: 'user',
  content: [{ type: 'text', text: '[Confirmed decision]\nNo duplicate' }],
  source: { kind: 'other-source' },
}
state = projectionDefinition.apply(state, event('agent/inbox/spliced', {
  target: 'next-step',
  start: 0,
  inserted: [sentinel],
}, 5))
assert.equal(state.view.decisions.length, 1, 'foreign sources must not join the ledger')

const handoff = {
  id: 'm-3',
  role: 'user',
  content: [{ type: 'text', text: 'Earlier handoff text' }],
  source: { kind: HANDOFF_SOURCE },
}
state = projectionDefinition.apply(state, event('agent/inbox/spliced', {
  target: 'next-step',
  start: 0,
  inserted: [handoff],
}, 6))
assert.equal(state.view.handoffs.length, 1)
assert.equal(state.view.handoffs[0].text, 'Earlier handoff text')
state = projectionDefinition.apply(state, event('agent/inbox/spliced', {
  target: 'next-step',
  start: 0,
  removedCount: 1,
  outcome: 'canceled',
  inserted: [],
}, 7))
assert.equal(state.view.handoffs.length, 0, 'a canceled handoff stops being pending')
state = projectionDefinition.apply(state, event('agent/inbox/spliced', {
  target: 'next-step',
  start: 0,
  inserted: [handoff],
}, 8))

const notedDecision = {
  id: 'm-note',
  role: 'user',
  content: [{ type: 'text', text: '[Confirmed decision]\nUse Postgres\n\n[User note]\nPrefer managed' }],
  source: { kind: DECISION_SOURCE, note: 'Prefer managed', originMessageId: 'answer-1' },
}
let notedState = projectionDefinition.init()
notedState = projectionDefinition.apply(notedState, event('user/message', notedDecision, 9))
assert.equal(notedState.view.decisions.length, 1)
assert.equal(notedState.view.decisions[0].text, 'Use Postgres')
assert.equal(notedState.view.decisions[0].note, 'Prefer managed')
assert.equal(notedState.view.decisions[0].originMessageId, 'answer-1')
projectionDefinition.stateSchema.parse(notedState)

const markDecision = {
  id: 'm-mark',
  role: 'user',
  content: [{
    type: 'text',
    text: '[Decision marked]\nThe user marked a user message as a confirmed decision.\n\nSource excerpt: Keep SQLite',
  }],
  source: {
    kind: MARK_SOURCE,
    decisionText: 'Keep SQLite for the storage layer.',
    originMessageId: 'user-message-1',
    originRole: 'user',
    note: 'Do not copy the full message into the model context.',
  },
}
let markedState = projectionDefinition.init()
markedState = projectionDefinition.apply(markedState, event('user/message', markDecision, 10))
assert.equal(markedState.view.decisions.length, 1)
assert.equal(markedState.view.decisions[0].text, 'Keep SQLite for the storage layer.')
assert.equal(markedState.view.decisions[0].note, 'Do not copy the full message into the model context.')
assert.equal(markedState.view.decisions[0].originMessageId, 'user-message-1')
assert.equal(markedState.view.decisions[0].originRole, 'user')
assert.equal(markedState.view.decisions[0].decisionType, 'mark')
assert.equal(markedState.view.decisions[0].pending, false)
assert.equal(state.view.decisions[0].decisionType, 'action')
projectionDefinition.stateSchema.parse(markedState)

const messages = [
  { role: 'system', content: [{ type: 'text', text: 'system' }], source: { kind: 'system-prompt' } },
  { role: 'user', content: [{ type: 'text', text: 'first user message' }], source: { kind: 'user' } },
  { role: 'assistant', content: [{ type: 'text', text: 'first answer' }], source: { kind: 'model' } },
  { role: 'user', content: [{ type: 'text', text: 'compacted summary' }], source: { kind: 'compact-checkpoint' } },
  { role: 'user', content: [{ type: 'text', text: 'earlier handoff' }], source: { kind: HANDOFF_SOURCE } },
  { role: 'user', content: [{ type: 'text', text: 'decision text' }], source: { kind: DECISION_SOURCE } },
  { role: 'user', content: [{ type: 'text', text: 'last user message' }], source: { kind: 'user' } },
]
const recent = recentTextMessages(messages, 4)
assert.deepEqual(recent.map(item => item.speaker), ['Assistant', 'Compacted summary', 'Earlier handoff', 'User'])
assert.equal(recent.at(-1).text, 'last user message')
assert.deepEqual(recentTextMessages(messages, 0), [])

const text = buildHandoffText({
  sourceSessionId: 'session-1',
  cwd: 'D:/workspace',
  messages,
  decisions: state.view.decisions,
  includeDecisions: true,
  recentMessages: 2,
})
assert.match(text, /Source session: session-1/)
assert.match(text, /Working directory: D:\/workspace/)
assert.match(text, /Keep SQLite/)
assert.match(text, /User: last user message/)
assert.ok(text.includes('not a new user instruction'))
assert.ok(!text.includes('foreign sources'))
const notedText = buildHandoffText({
  sourceSessionId: 'session-1',
  cwd: 'D:/workspace',
  messages,
  decisions: notedState.view.decisions,
  includeDecisions: true,
  recentMessages: 0,
})
assert.match(notedText, /Use Postgres/)
assert.match(notedText, /Note: Prefer managed/)
const markedText = buildHandoffText({
  sourceSessionId: 'session-1',
  cwd: 'D:/workspace',
  messages,
  decisions: markedState.view.decisions,
  includeDecisions: true,
  recentMessages: 0,
})
assert.match(markedText, /Keep SQLite for the storage layer\./)
assert.match(markedText, /Note: Do not copy the full message into the model context\./)
const markerMessage = {
  role: 'user',
  content: [{ type: 'text', text: '[Decision marked] Keep SQLite' }],
  source: { kind: MARK_SOURCE },
}
assert.deepEqual(
  recentTextMessages([...messages, markerMessage], 1).map(item => item.speaker),
  ['User'],
  'mark markers must not appear as recent conversation messages',
)

const events = [
  event('user/message', { id: 'message-1' }, 4),
  event('assistant/message', { message: { id: 'message-2' } }, 5),
]
assert.equal(findMessageSeq(events, 'message-1'), 4)
assert.equal(findMessageSeq(events, 'message-2'), 5)
assert.equal(findMessageSeq(events, 'missing'), undefined)

assert.throws(() => projectionDefinition.stateSchema.parse({ decisions: [] }))
console.log('conversation-manager host checks passed')
