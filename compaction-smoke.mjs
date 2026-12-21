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

  assert.deepEqual(selectCompactableRangeByTurns(session, measurement, 1, turnStarts), { start: 3, end: 7 })
  assert.deepEqual(selectCompactableRangeByTurns(session, measurement, 2, turnStarts), { start: 3, end: 4 })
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
  assert.deepEqual(selectCompactableRangeByTurns(checkpointSession, makeMeasurement(checkpointSession), 1, turnStarts), { start: 20, end: 7 })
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
  ), { start: 3, end: 3 })

  assert.equal(writeRetentionTurns('session-a', 5), 5)
  assert.equal(readRetentionTurns('session-a'), 5)
  assert.equal(writeRetentionTurns('session-a', 7), 7)
  assert.equal(readRetentionTurns('session-a'), 7)
  assert.equal(readRetentionTurns('session-missing'), undefined)
  assert.throws(() => writeRetentionTurns('session-a', 0), /positive integer/)

  const { Service } = await import('@deepseek-ai/cordis')
  const definitions = new Map()
  const fakeContext = {
    reflect: {
      provide() {},
    },
    sessionProjections: {
      register(definition) {
        definitions.set(definition.key, definition)
        return Promise.resolve({
          stateOf() {
            return definition.key === 'conversationManagerCompactionTurns' ? turnStarts : []
          },
        })
      },
    },
    tokenMeter: {
      measure(target) {
        return makeMeasurement(target)
      },
    },
    on() {},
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

function makeMeasurement(session) {
  return {
    nodes: session.surface.nodes.map(seq => ({ seq, tokens: 10 })),
  }
}
