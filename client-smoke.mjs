import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

let loaded
const window = {
  __DSH_CONVERSATION_MANAGER_TEST__: true,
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
assert.ok(plugin.__test && typeof plugin.__test.markdownPlainText === 'function')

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
assert.ok(names.includes('conversation.chat.user-actions:conversation-manager-user-decision'))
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
assert.ok(typeof injected.cm?.addDecisionFromUserMessage === 'function')
assert.ok(typeof injected.cm?.markDecisionFromMessage === 'function')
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
assert.equal(await injected.cm.addDecisionFromMessage('session-1', 'message-1', 'why'), 'session-new')
assert.equal(commands.at(-1).line, '/cm-decide-message {"messageId":"message-1","note":"why"}')
assert.equal(await injected.cm.addDecisionFromUserMessage('session-1', 'message-2', 'from user'), 'session-new')
assert.equal(commands.at(-1).line, '/cm-decide-user-message {"messageId":"message-2","note":"from user"}')
assert.equal(await injected.cm.markDecisionFromMessage('session-1', 'message-3'), 'session-new')
assert.equal(commands.at(-1).line, '/cm-mark-message {"messageId":"message-3"}')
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

const markdown = plugin.__test
assert.equal(
  markdown.markdownPlainText('**粗体** 和 `code` 以及 [链接](https://example.com)'),
  '粗体 和 code 以及 链接',
)
const markdownSample = [
  '# 标题',
  '',
  '- 一',
  '  - 子项',
  '- 二',
  '',
  '| 列 | 值 |',
  '| --- | ---: |',
  '| A | **1** |',
  '',
  '```js',
  'const x = 1',
  '```',
].join('\n')
const markdownBlocks = markdown.parseMarkdownBlocks(markdownSample)
assert.equal(Array.from(markdownBlocks).map(block => block.type).join(','), 'heading,list,table,code')
assert.equal(markdownBlocks[0].depth, 1)
assert.equal(markdownBlocks[1].items.length, 2)
assert.ok(markdownBlocks[1].items[0].some(block => block.type === 'list'))
assert.equal(markdownBlocks[2].align[0], undefined)
assert.equal(markdownBlocks[2].align[1], 'right')
assert.equal(markdownBlocks[3].lang, 'js')
assert.equal(markdownBlocks[3].value, 'const x = 1')
assert.equal(markdown.parseMarkdownBlocks('| A | B |\n| - | -: |\n| 1 | 2 |')[0].type, 'table')
assert.ok(markdownSample && markdown.markdownPlainText(markdownSample).includes('子项'))
assert.equal(markdown.markdownPlainText('`**literal**`'), '**literal**')
assert.equal(markdown.markdownPlainText('snake_case'), 'snake_case')
assert.equal(markdown.markdownPlainText('这是_斜体_内容'), '这是斜体内容')
assert.equal(markdown.markdownPlainText('**粗体 *斜体* 结束**'), '粗体 斜体 结束')
assert.equal(markdown.markdownPlainText('~~删除~~'), '删除')
assert.equal(markdown.markdownPlainText('> 引用 **重点**'), '引用 重点')
assert.equal(markdown.markdownPlainText('第一行  \n第二行'), '第一行\n第二行')
assert.equal(markdown.markdownPlainText('![图示](https://example.com/a.png)'), '图示')
const inlineNodes = markdown.parseInlineMarkdown('这是**重点**内容')
assert.ok(inlineNodes.some(node => node.type === 'strong'))
const summaryWithNote = markdown.decisionSummary({
  text: '不应显示的正文',
  note: `**${'注'.repeat(80)}**`,
})
assert.equal(summaryWithNote.hasNote, true)
assert.equal(summaryWithNote.text, '注'.repeat(80))
const summaryWithoutNote = markdown.decisionSummary({
  text: `**${'字'.repeat(60)}**`,
})
assert.equal(summaryWithoutNote.hasNote, false)
assert.equal(summaryWithoutNote.text, `${'字'.repeat(50)}…`)
assert.equal(markdown.decisionSummary({ text: '**短内容**' }).text, '短内容')
assert.equal(
  markdown.decisionSummary({
    text: '正文',
    note: '1. 第一步\n2. 第二步\n\n- 无编号项\n\n见 [文档](https://example.com/docs)',
  }).text,
  '1. 第一步\n2. 第二步\n\n• 无编号项\n\n见 文档 (https://example.com/docs)',
)
assert.equal(markdown.decisionSummary({ text: '正文', note: '看 [这里](javascript:alert(1))' }).text, '看 这里')
assert.equal(markdown.decisionSummary({ text: '正文', note: '<https://example.com>' }).text, 'https://example.com')
assert.equal(
  markdown.decisionSummary({ text: '正文', note: '![图](https://example.com/a.png)' }).text,
  '图 (https://example.com/a.png)',
)
assert.equal(
  markdown.decisionSummary({ text: '见 [文档](https://example.com/docs)' }).text,
  '见 文档',
)
const familyEmoji = '👨‍👩‍👧‍👦'
assert.equal(markdown.decisionSummary({ text: familyEmoji.repeat(20) }).text, familyEmoji.repeat(20))
assert.equal(markdown.decisionSummary({ text: familyEmoji.repeat(51) }).text, `${familyEmoji.repeat(50)}…`)
assert.equal(markdown.safeMarkdownUrl('https://example.com'), 'https://example.com')
assert.equal(markdown.safeMarkdownUrl('mailto:person@example.com'), 'mailto:person@example.com')
assert.equal(markdown.safeMarkdownUrl('javascript:alert(1)'), '')
assert.equal(markdown.safeMarkdownUrl('data:text/html,<script>alert(1)</script>'), '')
let decisionTypes = markdown.decisionTypesForMessage({
  decisions: [
    { id: 'a', decisionType: 'action', originMessageId: 'm1' },
    { id: 'b', decisionType: 'mark', originMessageId: 'm1' },
    { id: 'c', decisionType: 'mark', originMessageId: 'm2' },
  ],
}, 'm1')
assert.equal(decisionTypes.action, true)
assert.equal(decisionTypes.mark, true)
decisionTypes = markdown.decisionTypesForMessage({
  decisions: [{ id: 'a', originMessageId: 'm1' }],
}, 'm1')
assert.equal(decisionTypes.action, true)
assert.equal(decisionTypes.mark, false)
decisionTypes = markdown.decisionTypesForMessage(undefined, 'm1')
assert.equal(decisionTypes.action, false)
assert.equal(decisionTypes.mark, false)
const labelFor = key => `label:${key}`
assert.equal(markdown.decisionAddedLabel({ action: true, mark: false }, labelFor), 'label:decisionAddedAction')
assert.equal(markdown.decisionAddedLabel({ action: false, mark: true }, labelFor), 'label:decisionAddedMark')
assert.equal(markdown.decisionAddedLabel({ action: true, mark: true }, labelFor), 'label:decisionAdded')
assert.equal(markdown.decisionAddedLabel({ action: false, mark: false }, labelFor), '')
assert.equal(markdown.userMessageText({
  nodes: {
    values: () => [{
      kind: 'user',
      data: {
        kind: 'user',
        messageId: 'user-1',
        content: [{ type: 'text', text: '  A user message  ' }],
      },
    }],
  },
}, 'user-1'), 'A user message')
assert.equal(markdown.userMessageText({ nodes: { values: () => [] } }, 'missing'), '')
assert.equal(markdown.userMessageText({
  legacy: {
    nodes: [{
      kind: 'user',
      messageId: 'legacy-1',
      content: [{ type: 'text', text: 'Removed legacy snapshot' }],
    }],
  },
}, 'legacy-1'), '', 'ChatSnapshot.legacy is no longer supported')
assert.equal(markdown.assistantAnswerText({
  nodes: {
    values: () => [{
      kind: 'assistant',
      data: {
        finalNode: {
          messageId: 'answer-1',
          blocks: [{ kind: 'text', text: '  Assistant answer  ' }],
        },
      },
    }],
  },
}, 'answer-1'), 'Assistant answer')
assert.equal(markdown.assistantAnswerText({
  legacy: {
    nodes: [{
      kind: 'assistant',
      messageId: 'legacy-answer',
      blocks: [{ kind: 'text', text: 'Removed legacy snapshot' }],
    }],
  },
}, 'legacy-answer'), '', 'assistant previews no longer read ChatSnapshot.legacy')

console.log('conversation-manager client smoke checks passed')
