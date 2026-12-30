import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const home = mkdtempSync(join(tmpdir(), 'dsh-conversation-manager-compaction-'))
process.env.DSH_HOME = home

let mod
try {
  mod = await import('./compaction.js')
  await run()
} finally {
  rmSync(home, { recursive: true, force: true })
}

async function run() {
  const { TurnCompactionEngine, readRetentionTurns, selectCompactableRangeByTurns, writeRetentionTurns } = mod
  assert.equal(typeof TurnCompactionEngine, 'function')
  assert.equal(typeof TurnCompactionEngine.prototype.getRetentionTurns, 'function')
  assert.equal(typeof TurnCompactionEngine.prototype.setRetentionTurns, 'function')

  const events = [
    { seq: 1, type: 'system/message', data: { turn: 0, step: 0 } },
    { seq: 2, type: 'turn/start', data: { turn: 1 } },
    { seq: 3, type: 'user/message', data: { content: [], source: { kind: 'user' } } },
    { seq: 4, type: 'assistant/message', data: { turn: 1, step: 1, message: { content: [] } } },
    { seq: 5, type: 'turn/start', data: { turn: 2 } },
    { seq: 6, type: 'user/message', data: { content: [], source: { kind: 'user' } } },
    { seq: 7, type: 'assistant/message', data: { turn: 2, step: 1, message: { content: [] } } },
    { seq: 8, type: 'turn/start', data: { turn: 3 } },
    { seq: 9, type: 'user/message', data: { content: [], source: { kind: 'user' } } },
    { seq: 10, type: 'assistant/message', data: { turn: 3, step: 1, message: { content: [] } } },
  ]
  const turnStarts = [
    { turn: 1, seq: 2 },
    { turn: 2, seq: 5 },
    { turn: 3, seq: 8 },
  ]
  const session = makeSession(events)
  const measurement = makeMeasurement(session)

  assert.deepEqual(selectCompactableRangeByTurns(session, measurement, 1, turnStarts), { start: 3, end: 7, tokens: 40 })
  assert.deepEqual(selectCompactableRangeByTurns(session, measurement, 2, turnStarts), { start: 3, end: 4, tokens: 20 })
  assert.equal(selectCompactableRangeByTurns(session, measurement, 3, turnStarts), null)
  assert.equal(selectCompactableRangeByTurns(session, measurement, 0, turnStarts), null)

  const checkpointSession = makeSession([
    events[0],
    { seq: 20, type: 'user/message', data: { content: [], source: { kind: 'compact-checkpoint' } } },
    events[5],
    events[6],
    events[8],
    events[9],
  ])
  assert.deepEqual(selectCompactableRangeByTurns(checkpointSession, makeMeasurement(checkpointSession), 1, turnStarts), { start: 20, end: 7, tokens: 30 })
  const onlyRecentSession = makeSession([
    events[0],
    { seq: 20, type: 'user/message', data: { content: [], source: { kind: 'compact-checkpoint' } } },
    events[8],
    events[9],
  ])
  assert.equal(selectCompactableRangeByTurns(onlyRecentSession, makeMeasurement(onlyRecentSession), 1, turnStarts), null)

  const pairSession = makeSession([
    events[0],
    events[1],
    { seq: 3, type: 'user/message', data: { content: [], source: { kind: 'user' } } },
    {
      seq: 4,
      type: 'assistant/message',
      data: {
        turn: 1,
        step: 1,
        message: { content: [{ type: 'tool-call', id: 'call-1', name: 'tool', arguments: {} }] },
      },
    },
    { seq: 5, type: 'turn/start', data: { turn: 2 } },
    { seq: 6, type: 'tool/result', data: { turn: 2, step: 1, message: { content: [] } } },
  ])
  assert.deepEqual(selectCompactableRangeByTurns(
    pairSession,
    makeMeasurement(pairSession),
    1,
    [{ turn: 1, seq: 2 }, { turn: 2, seq: 5 }],
  ), { start: 3, end: 3, tokens: 10 })

  assert.equal(writeRetentionTurns('session-a', 5), 5)
  assert.equal(readRetentionTurns('session-a'), 5)
  assert.equal(writeRetentionTurns('session-a', 7), 7)
  assert.equal(readRetentionTurns('session-a'), 7)
  assert.equal(readRetentionTurns('session-missing'), undefined)
  assert.throws(() => writeRetentionTurns('session-a', 0), /positive integer/)

  const { Service } = await import('@deepseek-ai/cordis')
  const definitions = new Map()
  const registeredEvents = []
  const fakeContext = {
    reflect: {
      provide() {},
    },
    sessionProjections: {
      register(definition) {
        definitions.set(definition.key, definition)
        return Promise.resolve({
          stateOf(target) {
            if (definition.key !== 'conversationManagerCompactionTurns') return []
            return target && Array.isArray(target.turnStarts) ? target.turnStarts : turnStarts
          },
        })
      },
    },
    tokenMeter: {
      measure(target) {
        return makeMeasurement(target)
      },
    },
    on(name) {
      registeredEvents.push(name)
    },
    get() {
      return undefined
    },
    logger: {
      debug() {},
      info() {},
      warn() {},
      error() {},
    },
  }
  const engine = new TurnCompactionEngine(fakeContext, {})
  await engine[Service.init]()
  assert.ok(registeredEvents.includes('agent/request-finish'))
  assert.ok(!registeredEvents.includes('agent/request-error'))
  assert.deepEqual([...definitions.keys()].sort(), [
    'compactionAnsweredRoute',
    'conversationManagerCompactionTurns',
  ])
  const turns = definitions.get('conversationManagerCompactionTurns')
  const starts = turns.apply(turns.init({}, 0), { type: 'turn/start', seq: 2, data: { turn: 1 } })
  const again = turns.apply(starts, { type: 'turn/start', seq: 3, data: { turn: 2 } })
  assert.deepEqual(again, [{ turn: 1, seq: 2 }, { turn: 2, seq: 3 }])
  turns.stateSchema.parse(again)
  assert.equal(engine.getRetentionTurns('session-a'), 7)
  engine.setRetentionTurns('session-b', 3)
  assert.equal(readRetentionTurns('session-b'), 3)
  assert.equal(engine.inspectManualRetention(session, 3), 'retained-only')
  assert.equal(engine.inspectManualRetention(session, 2), 'compactable')
  assert.equal(engine.inspectManualRetention(onlyRecentSession, 4), 'empty')

  let captured
  engine.compactRange = async (start, end, agent, options, signal) => {
    captured = { start, end, options }
    return { shadowedSeqs: [start], shadowedTokenCount: 1 }
  }
  fakeContext.sessions = {
    async flush() {},
  }

  engine.setRetentionTurns('manual-session', 1)
  const manualSession = makeDenseSession('manual-session')
  const manualResult = await engine.compactNow({
    session: manualSession,
    runMaintenance: async callback => callback(new AbortController().signal),
  }, new AbortController().signal)
  assert.equal(manualResult.shadowedSeqs[0], 2)
  assert.deepEqual({ start: captured.start, end: captured.end }, { start: 2, end: 6 })

  engine.setRetentionTurns('pressure-session', 1)
  const pressureSession = makeDenseSession('pressure-session')
  fakeContext.llm = {
    async resolveModelInfo() {
      return { context: { contextWindow: 1048576 }, defaultMaxTokens: 8192 }
    },
  }
  let pressureMeasureCalls = 0
  fakeContext.tokenMeter.measure = (target) => {
    pressureMeasureCalls += 1
    return makeMeasurement(target, pressureMeasureCalls === 1 ? 150000 : 10)
  }
  const pressureResult = await engine.compactPressure(
    { session: pressureSession },
    { config: { provider: 'test', model: 'model' } },
    new AbortController().signal,
    false,
  )
  assert.equal(pressureResult.shadowedSeqs[0], 2)
  assert.deepEqual({ start: captured.start, end: captured.end }, { start: 2, end: 6 })
  assert.equal(pressureMeasureCalls, 2)
  console.log('conversation-manager compaction checks passed')
}

function makeSession(events) {
  const bySeq = new Map(events.map(event => [event.seq, event]))
  return {
    surface: {
      nodes: events.filter(event => event.type !== 'turn/start').map(event => event.seq),
      replaceGeneration: 1,
    },
    eventAt(seq) {
      return bySeq.get(seq)
    },
    deriveMessages() {
      return []
    },
  }
}

function makeMeasurement(session, tokens = 10) {
  const nodes = session.surface.nodes.map(seq => ({ seq, tokens }))
  return {
    nodes,
    totalTokens: nodes.reduce((total, node) => total + node.tokens, 0),
  }
}

function makeDenseSession(id) {
  const events = [
    { seq: 0, type: 'system/message', data: { turn: 0, step: 0 } },
    { seq: 1, type: 'turn/start', data: { turn: 1 } },
    { seq: 2, type: 'user/message', data: { content: [], source: { kind: 'user' } } },
    { seq: 3, type: 'assistant/message', data: { turn: 1, step: 1, message: { content: [] } } },
    { seq: 4, type: 'turn/start', data: { turn: 2 } },
    { seq: 5, type: 'user/message', data: { content: [], source: { kind: 'user' } } },
    { seq: 6, type: 'assistant/message', data: { turn: 2, step: 1, message: { content: [] } } },
    { seq: 7, type: 'turn/start', data: { turn: 3 } },
    { seq: 8, type: 'user/message', data: { content: [], source: { kind: 'user' } } },
    { seq: 9, type: 'assistant/message', data: { turn: 3, step: 1, message: { content: [] } } },
  ]
  const bySeq = new Map(events.map(event => [event.seq, event]))
  const header = { config: { provider: 'test', model: 'model' } }
  return {
    id,
    seq: events.length,
    turnStarts: [
      { turn: 1, seq: 1 },
      { turn: 2, seq: 4 },
      { turn: 3, seq: 7 },
    ],
    surface: {
      nodes: [0, 2, 3, 5, 6, 8, 9],
      replaceGeneration: 1,
    },
    eventAt(seq) {
      return bySeq.get(seq)
    },
    requestHeader() {
      return header
    },
    requestContext() {
      return { contextWindow: 1048576 }
    },
    deriveEventMessage(event) {
      return event.type === 'assistant/message' ? event.data.message : null
    },
    deriveMessages() {
      return []
    },
  }
}
