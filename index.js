/**
 * Conversation Manager — Host half.
 *
 * The Host owns the durable operations: creating side branches, creating
 * memory-carrying sessions, recording user-confirmed decisions, adopting a
 * side-branch decision into its main conversation, and manual compaction.
 * All client actions reach these operations through the existing human
 * command bridge (`ctx.remote.commands.execute` -> `ctx.commands`), so the
 * bundle adds no transport of its own.
 */

import { randomUUID } from 'node:crypto'

export const name = 'conversation-manager'
export const inject = ['commands', 'sessionProjections']

/** Message sources owned by this plugin. */
export const DECISION_SOURCE = 'conversation-manager-decision'
export const HANDOFF_SOURCE = 'conversation-manager-handoff'
export const MARK_SOURCE = 'conversation-manager-mark'

/** Session projection key carrying the decision ledger and handoff markers. */
export const PROJECTION_KEY = 'conversationManager'

/** Maximum number of recent messages carried into a handoff. */
export const MAX_HANDOFF_MESSAGES = 24

/** Agent preset that loads the tunable compaction backend from this package. */
const TUNABLE_COMPACTION_PRESET_ID = 'standard-compaction'
const TUNABLE_COMPACTION_PRESET_NAME = '标准模式（可调压缩）'

/** Longest text kept for one message or decision inside a generated handoff. */
const HANDOFF_ENTRY_LIMIT = 2000

function isEntry(value) {
  return value !== null
    && typeof value === 'object'
    && typeof value.id === 'string'
    && typeof value.text === 'string'
    && typeof value.seq === 'number'
    && typeof value.time === 'number'
    && typeof value.pending === 'boolean'
    && (value.note === undefined || typeof value.note === 'string')
    && (value.originMessageId === undefined || typeof value.originMessageId === 'string')
    && (value.decisionType === undefined || value.decisionType === 'action' || value.decisionType === 'mark')
    && (value.originRole === undefined || value.originRole === 'user' || value.originRole === 'assistant')
}

function isProjectionView(value) {
  return value !== null
    && typeof value === 'object'
    && Array.isArray(value.decisions)
    && Array.isArray(value.handoffs)
    && value.decisions.every(isEntry)
    && value.handoffs.every(isEntry)
}

function isQueueIds(value) {
  return value !== null
    && typeof value === 'object'
    && Array.isArray(value['next-turn'])
    && Array.isArray(value['next-step'])
    && value['next-turn'].every(id => typeof id === 'string')
    && value['next-step'].every(id => typeof id === 'string')
}

function isProjectionState(value) {
  return value !== null
    && typeof value === 'object'
    && isProjectionView(value.view)
    && isQueueIds(value.queueIds)
}

/**
 * Minimal Zod-compatible parser. The projection contract calls only
 * `parse(value)`, and this keeps the bundle dependency-free.
 */
const projectionStateSchema = {
  parse(value) {
    if (!isProjectionState(value)) {
      throw new TypeError('conversationManager projection value is malformed')
    }
    return value
  },
}

const projectionViewSchema = {
  parse(value) {
    if (!isProjectionView(value)) {
      throw new TypeError('conversationManager projection view is malformed')
    }
    return value
  },
}

/** Text blocks of one message, joined with newlines. */
export function messageText(message) {
  if (message === null || typeof message !== 'object' || !Array.isArray(message.content)) return ''
  const parts = []
  for (const block of message.content) {
    if (block !== null && typeof block === 'object' && block.type === 'text'
      && typeof block.text === 'string' && block.text.trim() !== '') {
      parts.push(block.text.trim())
    }
  }
  return parts.join('\n').trim()
}

/** Remove the display prefix carried by this plugin's decision messages. */
export function stripDecisionPrefix(text) {
  return text.replace(/^\[Confirmed decision[^\]]*\]\s*/u, '').trim()
}

function addOrUpdateMessage(list, entry) {
  const index = list.findIndex(item => item.id === entry.id)
  if (index < 0) return [...list, entry]
  const current = list[index]
  if (current.seq === entry.seq && current.pending === entry.pending && current.time === entry.time) {
    return list
  }
  const next = list.slice()
  next[index] = { ...current, ...entry }
  return next
}

function addPendingIfAbsent(list, entry) {
  if (list.some(item => item.id === entry.id)) return list
  return [...list, entry]
}

function ownEntryFor(message, event, pending) {
  if (message === null || typeof message !== 'object') return undefined
  const source = message.source && typeof message.source === 'object' ? message.source : undefined
  const kind = source ? source.kind : undefined
  if (kind === MARK_SOURCE) {
    const decisionText = source && typeof source.decisionText === 'string' ? source.decisionText.trim() : ''
    if (decisionText === '') return undefined
    const note = typeof source.note === 'string' ? source.note.trim() : ''
    const originMessageId = typeof source.originMessageId === 'string' ? source.originMessageId.trim() : ''
    const originRole = source.originRole === 'user' || source.originRole === 'assistant'
      ? source.originRole
      : undefined
    const entry = {
      id: String(message.id),
      text: decisionText,
      seq: event.seq,
      time: event.time,
      pending: false,
      decisionType: 'mark',
    }
    if (note !== '') entry.note = note
    if (originMessageId !== '') entry.originMessageId = originMessageId
    if (originRole !== undefined) entry.originRole = originRole
    return { kind, field: 'decisions', entry }
  }
  if (kind !== DECISION_SOURCE && kind !== HANDOFF_SOURCE) return undefined
  const rawText = messageText(message)
  let text = kind === DECISION_SOURCE ? stripDecisionPrefix(rawText) : rawText
  const note = kind === DECISION_SOURCE && source && typeof source.note === 'string'
    ? source.note.trim()
    : ''
  const originMessageId = kind === DECISION_SOURCE && source && typeof source.originMessageId === 'string'
    ? source.originMessageId.trim()
    : ''
  const originRole = kind === DECISION_SOURCE && source
    && (source.originRole === 'user' || source.originRole === 'assistant')
    ? source.originRole
    : undefined
  if (kind === DECISION_SOURCE && note !== '') {
    const suffix = `\n\n[User note]\n${note}`
    if (text.endsWith(suffix)) text = text.slice(0, -suffix.length).trimEnd()
  }
  if (text === '') return undefined
  const entry = {
    id: String(message.id),
    text,
    seq: event.seq,
    time: event.time,
    pending,
  }
  if (kind === DECISION_SOURCE) entry.decisionType = 'action'
  if (note !== '') entry.note = note
  if (originMessageId !== '') entry.originMessageId = originMessageId
  if (originRole !== undefined) entry.originRole = originRole
  return {
    kind,
    field: kind === DECISION_SOURCE ? 'decisions' : 'handoffs',
    entry,
  }
}

/**
 * Durable, per-session fold of the plugin's own messages. The inbox insertion
 * makes a queued decision visible before its turn starts; the later
 * `user/message` settles the same id instead of duplicating it.
 */
export const projectionDefinition = {
  key: PROJECTION_KEY,
  stateVersion: 4,
  stateSchema: projectionStateSchema,
  init: () => ({
    view: { decisions: [], handoffs: [] },
    queueIds: { 'next-turn': [], 'next-step': [] },
  }),
  apply(state, event) {
    if (event.type === 'agent/inbox/spliced') {
      const splice = event.data
      if (!splice || typeof splice !== 'object') return state
      const target = splice.target
      if (target !== 'next-turn' && target !== 'next-step') return state
      const queue = state.queueIds[target]
      if (!Array.isArray(queue)) return state
      const start = splice.start
      const removedCount = splice.removedCount === undefined ? 0 : splice.removedCount
      if (!Number.isSafeInteger(start) || start < 0 || !Number.isSafeInteger(removedCount)
        || removedCount < 0 || start + removedCount > queue.length) return state
      const inserted = Array.isArray(splice.inserted) ? splice.inserted : []
      const removedIds = new Set(queue.slice(start, start + removedCount))
      const nextQueue = queue.slice()
      nextQueue.splice(
        start,
        removedCount,
        ...inserted.map(message => message && typeof message.id === 'string' ? message.id : ''),
      )
      let view = state.view
      if (removedIds.size > 0) {
        const decisions = view.decisions.filter(entry => !(entry.pending && removedIds.has(entry.id)))
        const handoffs = view.handoffs.filter(entry => !(entry.pending && removedIds.has(entry.id)))
        if (decisions.length !== view.decisions.length || handoffs.length !== view.handoffs.length) {
          view = { decisions, handoffs }
        }
      }
      for (const message of inserted) {
        const own = ownEntryFor(message, event, true)
        if (own === undefined) continue
        const list = addPendingIfAbsent(view[own.field], own.entry)
        if (list !== view[own.field]) view = { ...view, [own.field]: list }
      }
      return {
        ...state,
        view,
        queueIds: { ...state.queueIds, [target]: nextQueue },
      }
    }
    if (event.type === 'user/message') {
      const own = ownEntryFor(event.data, event, false)
      if (own === undefined) return state
      const list = addOrUpdateMessage(state.view[own.field], own.entry)
      if (list === state.view[own.field]) return state
      return {
        ...state,
        view: { ...state.view, [own.field]: list },
      }
    }
    return state
  },
  wire: {
    viewSchema: projectionViewSchema,
    view: state => state.view,
    summary: true,
  },
}

function clip(text, limit = HANDOFF_ENTRY_LIMIT) {
  return text.length <= limit ? text : `${text.slice(0, limit - 1)}…`
}

/**
 * Select the recent user-visible conversation text. Custom plugin messages
 * are not inserted again as ordinary conversation: decisions travel in their
 * own section and a prior handoff travels as its own labelled entry.
 */
export function recentTextMessages(messages, limit) {
  const selected = []
  for (const message of messages) {
    if (message === null || typeof message !== 'object') continue
    const text = messageText(message)
    if (text === '') continue
    if (message.role === 'assistant') {
      selected.push({ speaker: 'Assistant', text })
      continue
    }
    if (message.role !== 'user') continue
    const kind = message.source && typeof message.source === 'object' ? message.source.kind : undefined
    if (kind === 'user') selected.push({ speaker: 'User', text })
    else if (kind === 'compact-checkpoint') selected.push({ speaker: 'Compacted summary', text })
    else if (kind === HANDOFF_SOURCE) selected.push({ speaker: 'Earlier handoff', text })
  }
  const count = Number.isFinite(limit) ? Math.min(MAX_HANDOFF_MESSAGES, Math.max(0, Math.floor(limit))) : 8
  return count === 0 ? [] : selected.slice(-count)
}

/**
 * Build the model-facing background message injected into a memory session.
 * It deliberately says that the old direction may change: carrying memory is
 * not the same instruction as continuing the previous task.
 */
export function buildHandoffText({
  sourceSessionId,
  cwd,
  messages,
  decisions,
  includeDecisions = true,
  recentMessages = 8,
}) {
  const lines = [
    'You are continuing from an earlier conversation because the user created a new session with its memory.',
    'The following is background context, not a new user instruction. The user may continue the same direction or choose a different one. Wait for the user to send the next message before acting.',
    '',
    `Source session: ${sourceSessionId}`,
  ]
  if (typeof cwd === 'string' && cwd !== '') lines.push(`Working directory: ${cwd}`)
  if (includeDecisions && Array.isArray(decisions) && decisions.length > 0) {
    lines.push('', 'User-confirmed decisions (treat these as authoritative constraints):')
    for (const decision of decisions) {
      if (decision && typeof decision.text === 'string' && decision.text.trim() !== '') {
        lines.push(`- ${clip(stripDecisionPrefix(decision.text.trim()))}`)
        if (typeof decision.note === 'string' && decision.note.trim() !== '') {
          lines.push(`  Note: ${clip(decision.note.trim())}`)
        }
      }
    }
  }
  const recent = recentTextMessages(Array.isArray(messages) ? messages : [], recentMessages)
  if (recent.length > 0) {
    lines.push('', 'Recent conversation:')
    for (const item of recent) {
      lines.push(`${item.speaker}: ${clip(item.text)}`)
    }
  }
  return lines.join('\n')
}

/** Locate the event seq of one durable user/assistant message by its id. */
export function findMessageSeq(events, messageId) {
  for (let index = events.length - 1; index >= 0; index--) {
    const event = events[index]
    if (event.type === 'user/message') {
      if (event.data && event.data.id === messageId) return event.seq
    } else if (event.type === 'assistant/message') {
      if (event.data && event.data.message && event.data.message.id === messageId) return event.seq
    }
  }
  return undefined
}

/** Read the finalized assistant message with this durable identity. */
function findAssistantMessage(events, messageId) {
  for (let index = events.length - 1; index >= 0; index--) {
    const event = events[index]
    if (event && event.type === 'assistant/message' && event.data && event.data.message
      && event.data.message.id === messageId) return event.data.message
  }
  return undefined
}

/** Read a durable human user message, excluding plugin-authored messages. */
function findUserMessage(events, messageId) {
  for (let index = events.length - 1; index >= 0; index--) {
    const event = events[index]
    if (event && event.type === 'user/message' && event.data && event.data.id === messageId
      && event.data.source && event.data.source.kind === 'user') return event.data
  }
  return undefined
}

function decisionRecorded(agent, projection, messageId) {
  try {
    const state = projection.stateOf(agent.session)
    if (state && state.view && Array.isArray(state.view.decisions)
      && state.view.decisions.some(decision => decision.originMessageId === messageId)) return true
  } catch {
    // Fall through to the durable log check.
  }
  try {
    return agent.session.snapshotEvents().some(event => event && event.type === 'user/message'
      && event.data && event.data.source
      && (event.data.source.kind === DECISION_SOURCE || event.data.source.kind === MARK_SOURCE)
      && event.data.source.originMessageId === messageId)
  } catch {
    return false
  }
}

function service(ctx, key) {
  return typeof ctx.get === 'function' ? ctx.get(key) : undefined
}

function errorText(error) {
  if (error instanceof Error && error.message) return error.message
  return String(error)
}

function parseInput(rawInput) {
  const trimmed = typeof rawInput === 'string' ? rawInput.trim() : ''
  if (trimmed === '') return {}
  let value
  try {
    value = JSON.parse(trimmed)
  } catch {
    throw new Error('Conversation Manager command input must be JSON')
  }
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Conversation Manager command input must be a JSON object')
  }
  return value
}

const MARK_EXCERPT_LIMIT = 80

function decisionExcerpt(text) {
  const normalized = text.replace(/\s+/g, ' ').trim()
  const characters = Array.from(normalized)
  return characters.length <= MARK_EXCERPT_LIMIT
    ? normalized
    : `${characters.slice(0, MARK_EXCERPT_LIMIT).join('')}…`
}

function makeMessage(kind, text, note, originMessageId, originRole) {
  const source = { kind }
  if (typeof note === 'string' && note.trim() !== '') source.note = note.trim()
  if (typeof originMessageId === 'string' && originMessageId.trim() !== '') {
    source.originMessageId = originMessageId.trim()
  }
  if (originRole === 'user' || originRole === 'assistant') source.originRole = originRole
  return {
    id: `cm-${randomUUID()}`,
    role: 'user',
    content: [{ type: 'text', text }],
    source,
  }
}

function makeDecisionMessage(text, note, adopted = false, originMessageId, originRole) {
  const bodyText = text.trim()
  const cleanNote = typeof note === 'string' ? note.trim() : ''
  const prefix = adopted
    ? '[Confirmed decision — adopted from a side conversation]'
    : '[Confirmed decision]'
  const content = `${prefix}\n${bodyText}${cleanNote === '' ? '' : `\n\n[User note]\n${cleanNote}`}`
  return makeMessage(DECISION_SOURCE, content, cleanNote, originMessageId, originRole)
}

/**
 * A mark-only decision is a real, durable user-message annotation. Its content
 * is short enough for the model context; the full source text stays in the
 * event source for the manager, memory handoff, and later adoption.
 */
function makeMarkMessage(text, originRole, note, originMessageId) {
  const decisionText = text.trim()
  const excerpt = decisionExcerpt(decisionText)
  const sourceLabel = originRole === 'user' ? 'a user message' : 'an assistant answer'
  const content = [
    '[Decision marked]',
    `The user marked ${sourceLabel} as a confirmed decision. This is a record marker, not a new task.`,
    '',
    `Source excerpt: ${excerpt}`,
  ]
  if (note !== '') content.push('', '[User note]', note)
  const source = {
    kind: MARK_SOURCE,
    originMessageId,
    originRole,
    decisionText,
  }
  if (note !== '') source.note = note
  return {
    id: `cm-mark-${randomUUID()}`,
    role: 'user',
    content: [{ type: 'text', text: content.join('\n') }],
    source,
  }
}

function resolveAgent(ctx, sessionId) {
  const agents = service(ctx, 'agents')
  const live = agents && typeof agents.get === 'function' ? agents.get(sessionId) : undefined
  if (live !== undefined) return Promise.resolve(live)
  const controller = service(ctx, 'sessionController')
  if (controller && typeof controller.resolveAgent === 'function') {
    return controller.resolveAgent(sessionId).then((result) => {
      if (result && result.agent) return result.agent
      const reason = result && result.error && result.error.message ? result.error.message : 'agent is unavailable'
      throw new Error(reason)
    })
  }
  return Promise.reject(new Error('the session agent is unavailable'))
}

function currentWorkspace(ctx, agent) {
  const registry = service(ctx, 'workspaceRegistry')
  if (!registry || typeof registry.list !== 'function') return undefined
  try {
    return registry.list().find(workspace => Array.isArray(workspace.sessionIds) && workspace.sessionIds.includes(agent.id))
  } catch {
    return undefined
  }
}

function workspaceMainDirectory(registry, workspace) {
  if (!registry || !workspace || typeof workspace.defaultEnvironmentId !== 'string') return undefined
  const environments = registry.environments
  if (!environments || typeof environments.mainDirectory !== 'function') return undefined
  try {
    const directory = environments.mainDirectory(workspace.defaultEnvironmentId)
    return typeof directory === 'string' && directory !== '' ? directory : undefined
  } catch {
    return undefined
  }
}

function sessionIsArchived(ctx, sessionId) {
  const registry = service(ctx, 'workspaceRegistry')
  if (!registry) return false
  try {
    return Array.isArray(registry.archivedSessionIds) && registry.archivedSessionIds.includes(sessionId)
  } catch {
    return false
  }
}

function currentWorkingDirectory(ctx, agent) {
  const workingDirectory = service(ctx, 'workingDirectory')
  if (workingDirectory && typeof workingDirectory.get === 'function') {
    try {
      const directory = workingDirectory.get(agent.session)
      if (typeof directory === 'string' && directory !== '') return directory
    } catch {
      // Fall through to the immutable creation directory.
    }
  }
  return agent.session.header.cwd
}

function agentService(ctx, agent, name) {
  const presets = service(ctx, 'agentPresets')
  if (presets && typeof presets.serviceFor === 'function') {
    try {
      const scoped = presets.serviceFor(agent, name)
      if (scoped !== undefined) return scoped
    } catch {
      // Fall through to a host-level service when no preset realm owns it.
    }
  }
  return service(ctx, name)
}

/** A workspace-attach failure can happen after the Session already exists. */
function sessionIdAfterAttachFailure(error) {
  if (!error || typeof error !== 'object' || error.code !== 'session/workspace-attach-failed') return undefined
  const id = error.details && typeof error.details === 'object' ? error.details.sessionId : undefined
  return typeof id === 'string' ? id : undefined
}

function success(text) {
  return { kind: 'success', text }
}

function failure(text) {
  return { kind: 'error', text }
}

function commandHandler(operation) {
  return async (invocation) => {
    try {
      return await operation(invocation)
    } catch (error) {
      if (invocation && invocation.signal && invocation.signal.aborted) {
        return failure('Conversation Manager command cancelled.')
      }
      return failure(errorText(error))
    }
  }
}

/**
 * Register the Host commands and the session projection.
 * @param ctx - plugin Context carrying `commands` and `sessionProjections`.
 */
export async function apply(ctx) {
  const projection = await ctx.sessionProjections.register(projectionDefinition)

  const register = (commandName, description, operation) => {
    ctx.effect(() => ctx.commands.register({
      name: commandName,
      description,
      recordInput: false,
      handler: commandHandler(operation),
    }), `conversation-manager: ${commandName}`)
  }

  register('cm-branch', 'Conversation Manager: create a side branch from a message', async ({ agent, rawInput }) => {
    const input = parseInput(rawInput)
    if (typeof input.messageId !== 'string' || input.messageId === '') {
      return failure('messageId is required.')
    }
    const origin = agent.session.header.origin
    if (origin === 'side') {
      return failure('A side conversation cannot be the source of another side conversation.')
    }
    if (origin === 'subagent') {
      return failure('A subagent conversation cannot be the source of a side conversation.')
    }
    const eventSeq = findMessageSeq(agent.session.snapshotEvents(), input.messageId)
    if (eventSeq === undefined) {
      return failure('The selected message was not found in this conversation.')
    }
    const controller = service(ctx, 'sessionController')
    if (!controller || typeof controller.forkSession !== 'function') {
      return failure('Session control is unavailable in this composition.')
    }
    let child
    try {
      child = await controller.forkSession(agent.id, () => ({
        cut: { kind: 'exact', seq: eventSeq },
        meta: { origin: 'side', parentSession: agent.id },
      }))
    } catch (error) {
      const existing = sessionIdAfterAttachFailure(error)
      if (existing !== undefined) return success(existing)
      throw error
    }
    const title = typeof input.title === 'string' ? input.title.trim() : ''
    if (title !== '') {
      try {
        await controller.rename({ sessionId: child.sessionId, title })
      } catch (error) {
        // A title is presentation only; the branch already exists.
        console.warn('conversation manager: could not set side-branch title:', error)
      }
    }
    return success(child.sessionId)
  })

  register('cm-decide', 'Conversation Manager: record a user-confirmed decision', async ({ agent, rawInput }) => {
    const input = parseInput(rawInput)
    const text = typeof input.text === 'string' ? input.text.trim() : ''
    if (text === '') return failure('Decision text is required.')
    const note = typeof input.note === 'string' ? input.note.trim() : ''
    agent.inject(makeDecisionMessage(text, note))
    return success('Decision queued for the next model step.')
  })

  register('cm-decide-message', 'Conversation Manager: record an assistant answer as a decision', async ({ agent, rawInput }) => {
    const input = parseInput(rawInput)
    const messageId = typeof input.messageId === 'string' ? input.messageId.trim() : ''
    if (messageId === '') return failure('A message id is required.')
    if (decisionRecorded(agent, projection, messageId)) {
      return success('This assistant answer is already recorded as a decision.')
    }
    const message = findAssistantMessage(agent.session.snapshotEvents(), messageId)
    if (message === undefined) return failure('The selected assistant answer could not be found.')
    const text = messageText(message)
    if (text === '') return failure('The selected assistant answer has no text to record.')
    const note = typeof input.note === 'string' ? input.note.trim() : ''
    agent.inject(makeDecisionMessage(text, note, false, messageId, 'assistant'))
    return success('Decision queued for the next model step.')
  })

  register('cm-decide-user-message', 'Conversation Manager: record a user message as a pending decision', async ({ agent, rawInput }) => {
    const input = parseInput(rawInput)
    const messageId = typeof input.messageId === 'string' ? input.messageId.trim() : ''
    if (messageId === '') return failure('A message id is required.')
    if (decisionRecorded(agent, projection, messageId)) {
      return success('This user message is already recorded as a decision.')
    }
    const message = findUserMessage(agent.session.snapshotEvents(), messageId)
    if (message === undefined) return failure('The selected user message could not be found.')
    const text = messageText(message)
    if (text === '') return failure('The selected user message has no text to record.')
    const note = typeof input.note === 'string' ? input.note.trim() : ''
    agent.inject(makeDecisionMessage(text, note, false, messageId, 'user'))
    return success('Decision queued for the next model step.')
  })

  register('cm-mark-message', 'Conversation Manager: mark a message as a confirmed decision without copying its full text', async ({ agent, rawInput }) => {
    const input = parseInput(rawInput)
    const messageId = typeof input.messageId === 'string' ? input.messageId.trim() : ''
    if (messageId === '') return failure('A message id is required.')
    const events = agent.session.snapshotEvents()
    const assistant = findAssistantMessage(events, messageId)
    const user = assistant === undefined ? findUserMessage(events, messageId) : undefined
    if (assistant === undefined && user === undefined) {
      return failure('The selected message could not be found.')
    }
    if (decisionRecorded(agent, projection, messageId)) {
      return success('This message is already recorded as a decision.')
    }
    const message = assistant === undefined ? user : assistant
    const text = messageText(message)
    if (text === '') return failure('The selected message has no text to mark.')
    const note = typeof input.note === 'string' ? input.note.trim() : ''
    const marker = makeMarkMessage(text, assistant === undefined ? 'user' : 'assistant', note, messageId)
    if (!agent.session || typeof agent.session.append !== 'function') {
      return failure('This session cannot record a decision mark.')
    }
    // The marker is itself a durable, model-visible annotation. Storing the
    // source excerpt in the content and the full text in the event source lets
    // the manager preserve the decision without duplicating the whole message
    // into the model context.
    agent.session.append('user/message', marker, { surfaceOp: 'append' })
    return success('Decision marked.')
  })

  register('cm-adopt', 'Conversation Manager: adopt a side-branch decision into its main conversation', async ({ agent, rawInput }) => {
    const input = parseInput(rawInput)
    const text = typeof input.text === 'string' ? input.text.trim() : ''
    if (text === '') return failure('Decision text is required.')
    const parentId = agent.session.header.parentSession
    if (agent.session.header.origin !== 'side' || parentId === undefined) {
      return failure('This conversation is not a side branch.')
    }
    const parent = await resolveAgent(ctx, parentId)
    const normalized = stripDecisionPrefix(text)
    if (normalized === '') return failure('Decision text is required.')
    const note = typeof input.note === 'string' ? input.note.trim() : ''
    let alreadyPresent = false
    try {
      const parentState = projection.stateOf(parent.session)
      alreadyPresent = Boolean(parentState && parentState.view && Array.isArray(parentState.view.decisions)
        && parentState.view.decisions.some(decision => decision.text === normalized
          && (decision.note ?? '') === note))
    } catch {
      alreadyPresent = false
    }
    if (alreadyPresent) return success('Decision is already present in the main conversation.')
    if (sessionIsArchived(ctx, parentId)) {
      return failure('The main conversation is archived. Unarchive it before adopting a decision.')
    }
    parent.inject(makeDecisionMessage(normalized, note, true))
    return success('Decision adopted into the main conversation.')
  })

  register('cm-compaction-policy', 'Conversation Manager: read this session’s retained-turn compaction policy', async ({ agent }) => {
    const compaction = agentService(ctx, agent, 'compaction')
    const supported = Boolean(
      compaction
      && typeof compaction.getRetentionTurns === 'function'
      && typeof compaction.setRetentionTurns === 'function',
    )
    let turns = null
    if (supported) {
      try {
        const value = await compaction.getRetentionTurns(agent.session.id)
        if (Number.isSafeInteger(value) && value >= 1) turns = value
      } catch {
        // An unreadable policy behaves as unset.
      }
    }
    return success(JSON.stringify({ supported, turns }))
  })

  register('cm-compact', 'Conversation Manager: compact this conversation now, optionally keeping the latest N turns', async ({ agent, rawInput, signal, commandId }) => {
    const input = parseInput(rawInput)
    let requestedTurns
    if (Object.prototype.hasOwnProperty.call(input, 'turns')) {
      const value = Number(input.turns)
      if (!Number.isSafeInteger(value) || value < 1) {
        return failure('Keep-recent turns must be a positive integer.')
      }
      requestedTurns = value
    }
    const compaction = agentService(ctx, agent, 'compaction')
    if (!compaction || typeof compaction.compactNow !== 'function') {
      return failure('Compaction is unavailable in this composition.')
    }
    if (requestedTurns !== undefined) {
      if (typeof compaction.setRetentionTurns !== 'function') {
        return failure(
          `Retained-turn compaction is unavailable in this session. Start a new session with the “${TUNABLE_COMPACTION_PRESET_NAME}” preset (id: ${TUNABLE_COMPACTION_PRESET_ID}).`,
        )
      }
      await compaction.setRetentionTurns(agent.session.id, requestedTurns)
    }
    try {
      const result = await compaction.compactNow(agent, signal, commandId)
      if (result === null) {
        let status = 'empty'
        if (requestedTurns !== undefined && typeof compaction.inspectManualRetention === 'function') {
          try {
            const inspection = await compaction.inspectManualRetention(agent.session, requestedTurns)
            if (inspection === 'retained-only') status = inspection
          } catch {
            // Keep the generic result when the backend cannot classify.
          }
        }
        return success(JSON.stringify({ status }))
      }
      return success(JSON.stringify({
        status: 'compacted',
        items: result.shadowedSeqs.length,
        tokens: result.shadowedTokenCount,
      }))
    } catch (error) {
      if (signal && signal.aborted) return failure('Compaction cancelled.')
      return failure(`Compaction failed: ${errorText(error)}`)
    }
  })

  register('cm-handoff', 'Conversation Manager: create a new session carrying selected memory', async ({ agent, rawInput }) => {
    const input = parseInput(rawInput)
    const recentMessages = Number.isFinite(input.recentMessages)
      ? Math.min(MAX_HANDOFF_MESSAGES, Math.max(0, Math.floor(input.recentMessages)))
      : 8
    const includeDecisions = input.includeDecisions !== false
    const projectionState = projection.stateOf(agent.session)
    const decisions = includeDecisions && projectionState && projectionState.view
      && Array.isArray(projectionState.view.decisions)
      ? projectionState.view.decisions
      : []
    const cwd = currentWorkingDirectory(ctx, agent)
    const text = buildHandoffText({
      sourceSessionId: agent.id,
      cwd,
      messages: agent.session.deriveMessages(),
      decisions,
      includeDecisions,
      recentMessages,
    })
    const controller = service(ctx, 'sessionController')
    if (!controller) return failure('Session control is unavailable in this composition.')
    const workingDirectory = service(ctx, 'workingDirectory')
    if (workingDirectory && typeof workingDirectory.host === 'function') {
      let executionHost
      try {
        executionHost = workingDirectory.host(agent.session)
      } catch {
        executionHost = undefined
      }
      if (executionHost !== undefined) {
        return failure('Memory sessions cannot yet copy a conversation that runs on another execution host.')
      }
    }
    const sourceModel = agent.model && typeof agent.model.current === 'function'
      ? agent.model.current()
      : undefined
    const registry = service(ctx, 'workspaceRegistry')
    let workspace = currentWorkspace(ctx, agent)
    if (workspace === undefined && typeof cwd === 'string') {
      if (registry && typeof registry.resolveByPath === 'function') {
        try {
          workspace = await registry.resolveByPath(cwd)
        } catch {
          workspace = undefined
        }
      }
    }
    const workspaceDirectory = workspace === undefined ? undefined : workspaceMainDirectory(registry, workspace)
    const needsDirectorySwitch = workspace !== undefined && typeof cwd === 'string'
      && workspaceDirectory !== undefined && workspaceDirectory !== cwd
    const request = {}
    if (workspace !== undefined) request.workspaceId = workspace.id
    else if (typeof cwd === 'string') request.cwd = cwd
    const presets = service(ctx, 'agentPresets')
    const agentPreset = presets && typeof presets.presetForSession === 'function'
      ? presets.presetForSession(agent.session)
      : agent.session.header.agentPreset
    if (typeof agentPreset === 'string') request.agentPreset = agentPreset
    let created
    try {
      created = await controller.create(request)
    } catch (error) {
      const existing = sessionIdAfterAttachFailure(error)
      if (existing === undefined) throw error
      created = { sessionId: existing }
    }
    const title = typeof input.title === 'string' ? input.title.trim() : ''
    if (title !== '') {
      try {
        await controller.rename({ sessionId: created.sessionId, title })
      } catch {
        // Keep the created session even when the optional title is refused.
      }
    }
    const target = await resolveAgent(ctx, created.sessionId)
    if (needsDirectorySwitch && workingDirectory && typeof workingDirectory.set === 'function') {
      try {
        await workingDirectory.set(target, cwd)
      } catch {
        // Workspace membership is preserved even when the effective directory cannot be restored.
      }
    }
    if (sourceModel && target.model && typeof target.model.select === 'function') {
      try {
        target.model.select(sourceModel)
      } catch {
        // Model selection is an optional continuity improvement, not a creation prerequisite.
      }
    }
    target.inject(makeMessage(HANDOFF_SOURCE, text))
    return success(created.sessionId)
  })

}
