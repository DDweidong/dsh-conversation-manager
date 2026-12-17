window.__ModuleLoader__.load({
  id: '@ddweidong/dsh-conversation-manager',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'conversationManager'
    const PANEL_ID = 'conversation-manager'
    const REMINDER_RATIO = 0.65
    const EMPTY_VIEW = Object.freeze({ decisions: [], handoffs: [] })

    const zh = {
      panel: '对话管理',
      subtitle: '分支、带记忆新建与决策记录',
      refresh: '刷新',
      refreshing: '刷新中…',
      loading: '加载中…',
      empty: '还没有可管理的会话。',
      main: '主线',
      side: '旁支',
      open: '打开',
      details: '详情',
      hideDetails: '收起',
      memoryBadge: '带记忆',
      decisions: '决策',
      noDecisions: '还没有记录决策。',
      decisionPlaceholder: '记录一条你确认过的决策…',
      addDecision: '记录决策',
      decisionFromAnswer: '添加为决策',
      decisionFromAnswerTitle: '把这条回答添加为决策',
      decisionFromAnswerHelp: '这条 AI 回答会作为决策正文记录下来，不需要重新输入。',
      decisionFromAnswerNotice: '确认后会先作为待处理上下文，在下一次模型步骤带入。',
      answerPreviewLabel: '回答内容',
      decisionNoteOptional: '备注（可选）',
      decisionNotePlaceholder: '补充理由、范围或注意点（会随决策一起带入模型）',
      decisionNoteLabel: '备注：',
      decisionAdded: '已添加',
      saving: '保存中…',
      decisionPending: '待模型下一步读取',
      adopt: '采用到主线',
      adopting: '正在采用…',
      adopted: '已采用',
      adoptedIntoMain: '已采用到主线：',
      adoptHint: '把这条旁支决策带回它的主线会话。',
      branchShort: '开旁支',
      branchTitle: '从这条消息开旁支',
      branchSuffix: ' · 旁支',
      branching: '正在开旁支…',
      branches: '分支',
      branchesTitle: '切换对话分支',
      current: '当前',
      memoryNew: '带记忆新建',
      memoryNewTitle: '带记忆新建会话',
      memoryIntro: '创建一个独立的新会话，当前会话保持不变。新会话会把所选背景上下文作为待处理的模型上下文带入。',
      memoryBlankTargetNote: '注意：新会话在第一条消息之前仍属于 DSH 的空白会话，可能被后续的空白会话操作复用。',
      includeDecisions: '包含已确认的决策',
      recentMessages: '最近消息',
      recentNone: '不带',
      recent4: '最近 4 条',
      recent8: '最近 8 条',
      recent16: '最近 16 条',
      memoryTitleSuffix: ' · 带记忆',
      sessionTitle: '新会话标题',
      sessionTitlePlaceholder: '可选',
      createSession: '创建会话',
      creatingSession: '正在创建…',
      cancel: '取消',
      close: '关闭',
      compact: '压缩',
      compactTitle: '压缩当前会话',
      compactIntro: '在当前会话内把较早的历史压成摘要。会话状态保留，原始事件仍在日志中。需要会话空闲。',
      compactConfirm: '立即压缩',
      compactConfirming: '正在压缩…',
      compactResult: '压缩结果',
      compactNothing: '没有可压缩的历史。',
      compactedItems: '已压缩历史条目：',
      compactedTokens: '被压缩历史约 tokens：',
      compactBusy: '需要会话空闲后才能压缩。',
      projectionFailed: '无法读取该会话的决策记录。',
      reminderTitle: '上下文快满了',
      reminderBody: '可以考虑压缩，或把重要上下文带到新会话。',
      memoryBannerTitle: '记忆已带入',
      memoryBannerBody: '来自之前会话的背景上下文会在下一次模型步骤中带入；发送第一条消息后，这个新会话才会成为普通会话。',
      view: '查看',
      memoryContent: '带入的记忆',
      modelContextNote: '以下内容会作为模型可见的背景上下文带入，不是普通用户消息：',
      memoryBlankHint: '这个会话还没有开始对话，交接内容可能只有决策或为空。',
      dismiss: '稍后',
      actionFailed: '操作失败',
      running: '运行中',
      managerHelp: '在任意消息上点“开旁支”创建侧旁支。在 AI 回答的操作栏点“添加为决策”，可附备注；也可在会话的“决策”区域手动记录，或把旁支决策“采用到主线”。标题栏提供带记忆新建和手动压缩；旁支不能再次开旁支。',
      titleFallback: '未命名对话',
    }

    const en = {
      panel: 'Conversation manager',
      subtitle: 'Branch, carry memory, and record decisions.',
      refresh: 'Refresh',
      refreshing: 'Refreshing…',
      loading: 'Loading…',
      empty: 'No conversations to manage yet.',
      main: 'Main',
      side: 'Side branch',
      open: 'Open',
      details: 'Details',
      hideDetails: 'Hide',
      memoryBadge: 'Memory',
      decisions: 'Decisions',
      noDecisions: 'No decisions recorded.',
      decisionPlaceholder: 'Record a user-confirmed decision…',
      addDecision: 'Record decision',
      decisionFromAnswer: 'Add as decision',
      decisionFromAnswerTitle: 'Add this answer as a decision',
      decisionFromAnswerHelp: 'This assistant answer will be recorded as the decision text; you do not need to retype it.',
      decisionFromAnswerNotice: 'After confirmation it is queued as pending context for the next model step.',
      answerPreviewLabel: 'Assistant answer',
      decisionNoteOptional: 'Note (optional)',
      decisionNotePlaceholder: 'Optional reason, scope, or caveat (carried with the decision)',
      decisionNoteLabel: 'Note: ',
      decisionAdded: 'Added',
      saving: 'Saving…',
      decisionPending: 'Pending until the next model step',
      adopt: 'Adopt into main',
      adopting: 'Adopting…',
      adopted: 'Adopted',
      adoptedIntoMain: 'Adopted into main: ',
      adoptHint: 'Add this side-branch decision to its main conversation.',
      branchShort: 'Side branch',
      branchTitle: 'Open a side branch from this message',
      branchSuffix: ' · branch',
      branching: 'Branching…',
      branches: 'Branches',
      branchesTitle: 'Switch conversation branch',
      current: 'Current',
      memoryNew: 'New with memory',
      memoryNewTitle: 'New session with memory',
      memoryIntro: 'Creates a new independent session. The current session is not changed. The new session starts with the selected background context as pending model context.',
      memoryBlankTargetNote: 'Note: the new session stays a DSH blank session until its first message and may be reused by a later blank-session action.',
      includeDecisions: 'Include confirmed decisions',
      recentMessages: 'Recent messages',
      recentNone: 'None',
      recent4: 'Last 4',
      recent8: 'Last 8',
      recent16: 'Last 16',
      memoryTitleSuffix: ' · memory',
      sessionTitle: 'New session title',
      sessionTitlePlaceholder: 'Optional',
      createSession: 'Create session',
      creatingSession: 'Creating…',
      cancel: 'Cancel',
      close: 'Close',
      compact: 'Compact',
      compactTitle: 'Compact this conversation',
      compactIntro: 'Compress older history into a summary inside this session. Live session state is kept and the original events stay in the log. The session must be idle.',
      compactConfirm: 'Compact now',
      compactConfirming: 'Compacting…',
      compactResult: 'Compaction result',
      compactNothing: 'No compactable history.',
      compactedItems: 'Compacted history items: ',
      compactedTokens: 'Approx. tokens in compacted history: ',
      compactBusy: 'Wait until the agent is idle to compact.',
      projectionFailed: 'Could not load this conversation’s decision ledger.',
      reminderTitle: 'Context is getting full',
      reminderBody: 'Consider compacting or carrying important context into a new session.',
      memoryBannerTitle: 'Memory is ready',
      memoryBannerBody: 'Background context from an earlier conversation will be included on the next model step. This new session becomes a normal session after you send its first message.',
      view: 'View',
      memoryContent: 'Carried memory',
      modelContextNote: 'The following is model-facing background context, not a normal user message:',
      memoryBlankHint: 'This conversation has no turns yet, so the handoff may contain only decisions or no context.',
      dismiss: 'Later',
      actionFailed: 'Action failed',
      running: 'Running',
      managerHelp: 'Use “Side branch” on any message to create a side branch. On an assistant answer, use “Add as decision” to record it with an optional note. You can also record decisions manually or adopt a side-branch decision into main. The header offers New with memory and manual compaction; a side branch cannot have its own side branch.',
      titleFallback: 'Untitled conversation',
    }

    const buttonBase = {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '6px',
      fontFamily: 'inherit',
      fontSize: '12px',
      lineHeight: '1.3',
      padding: '5px 10px',
      borderRadius: '8px',
      border: '1px solid var(--dsw-alias-border-l2)',
      background: 'transparent',
      color: 'var(--dsw-alias-label-primary)',
      cursor: 'pointer',
      whiteSpace: 'nowrap',
    }
    const primaryButtonStyle = {
      ...buttonBase,
      borderColor: 'var(--dsw-alias-state-business-primary)',
      color: 'var(--dsw-alias-state-business-primary)',
    }
    const mutedButtonStyle = {
      ...buttonBase,
      color: 'var(--dsw-alias-label-secondary)',
    }
    const tinyButtonStyle = {
      ...buttonBase,
      padding: '2px 7px',
      fontSize: '11px',
      borderRadius: '6px',
      color: 'var(--dsw-alias-label-secondary)',
    }
    const messageActionStyle = {
      ...buttonBase,
      padding: '2px 4px',
      border: 'none',
      fontSize: '11px',
      color: 'var(--dsw-alias-label-secondary)',
    }
    const ghostButtonStyle = {
      ...buttonBase,
      padding: '4px 6px',
      border: 'none',
      color: 'var(--dsw-alias-label-secondary)',
    }
    const headerIconButtonStyle = {
      ...ghostButtonStyle,
      width: '28px',
      height: '28px',
      padding: '0',
      borderRadius: '8px',
    }
    const inputStyle = {
      width: '100%',
      boxSizing: 'border-box',
      fontFamily: 'inherit',
      fontSize: '13px',
      lineHeight: '1.45',
      color: 'var(--dsw-alias-label-primary)',
      background: 'var(--dsw-alias-bg-base)',
      border: '1px solid var(--dsw-alias-border-l2)',
      borderRadius: '8px',
      padding: '7px 9px',
    }
    const textareaStyle = {
      ...inputStyle,
      resize: 'vertical',
      minHeight: '54px',
    }
    const labelStyle = {
      display: 'block',
      marginBottom: '6px',
      color: 'var(--dsw-alias-label-secondary)',
      fontSize: '12px',
    }
    const errorStyle = {
      color: 'var(--dsw-alias-state-error-primary)',
      fontSize: '12px',
      lineHeight: '1.45',
      whiteSpace: 'pre-wrap',
    }
    const dialogStyle = {
      padding: '0',
      border: '1px solid var(--dsw-alias-border-l2)',
      borderRadius: '12px',
      background: 'var(--dsw-alias-bg-base)',
      color: 'var(--dsw-alias-label-primary)',
      width: 'min(560px, calc(100vw - 32px))',
      maxHeight: '80vh',
      overflow: 'hidden',
      fontFamily: 'inherit',
      boxShadow: 'none',
    }
    const dialogInnerStyle = {
      display: 'flex',
      flexDirection: 'column',
      maxHeight: '80vh',
    }
    const dialogHeaderStyle = {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '12px',
      padding: '14px 16px 10px',
      borderBottom: '1px solid var(--dsw-alias-border-l2)',
    }
    const dialogTitleStyle = {
      fontSize: '15px',
      fontWeight: 600,
      lineHeight: '1.4',
    }
    const dialogBodyStyle = {
      padding: '14px 16px 16px',
      overflow: 'auto',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
    }
    const rowStyle = {
      border: '1px solid var(--dsw-alias-border-l2)',
      borderRadius: '12px',
      background: 'var(--dsw-alias-card-fill)',
      padding: '12px',
      marginBottom: '10px',
    }
    const sideRowStyle = {
      ...rowStyle,
      marginLeft: '20px',
      borderLeft: '3px solid var(--dsw-alias-state-business-primary)',
    }
    const badgeStyle = {
      display: 'inline-flex',
      alignItems: 'center',
      padding: '1px 7px',
      borderRadius: '999px',
      border: '1px solid var(--dsw-alias-border-l2)',
      color: 'var(--dsw-alias-label-secondary)',
      fontSize: '11px',
      lineHeight: '1.5',
    }
    const metaStyle = {
      color: 'var(--dsw-alias-label-tertiary)',
      fontSize: '11px',
      lineHeight: '1.5',
    }

    function Button({ children, onClick, style, disabled = false, title, ariaLabel, type = 'button', dataActionOngoing = false }) {
      return h('button', {
        type,
        onClick,
        disabled,
        title,
        'aria-label': ariaLabel ?? (typeof children === 'string' ? children : undefined),
        'data-action-ongoing': dataActionOngoing ? '' : undefined,
        style: { ...(style ?? buttonBase), opacity: disabled ? 0.55 : 1, cursor: disabled ? 'default' : 'pointer' },
      }, children)
    }

    function Dialog({ title, onClose, t, children, busy = false }) {
      const ref = React.useRef(null)
      const titleId = React.useId()
      const canClose = !busy
      React.useEffect(() => {
        const element = ref.current
        if (element && !element.open) {
          try {
            element.showModal()
          } catch {
            element.setAttribute('open', '')
          }
        }
        return () => {
          if (element && element.open) element.close()
        }
      }, [])
      return h('dialog', {
        ref,
        'aria-labelledby': titleId,
        'aria-busy': busy ? 'true' : undefined,
        onCancel: (event) => {
          event.preventDefault()
          if (canClose) onClose()
        },
        style: dialogStyle,
      },
      h('div', { style: dialogInnerStyle },
        h('div', { style: dialogHeaderStyle },
          h('div', { id: titleId, style: dialogTitleStyle }, title),
          h('button', {
            type: 'button',
            onClick: () => {
              if (canClose) onClose()
            },
            disabled: busy,
            'aria-label': t('close'),
            title: t('close'),
            style: {
              ...ghostButtonStyle,
              fontSize: '18px',
              padding: '0 4px',
              lineHeight: '1',
              opacity: busy ? 0.4 : 1,
              cursor: busy ? 'default' : 'pointer',
            },
          }, '×'),
        ),
        h('div', { style: dialogBodyStyle }, children),
      ))
    }

    function ErrorDialog({ message, t, onClose }) {
      return h(Dialog, { title: t('actionFailed'), t, onClose },
        h('div', { style: errorStyle }, message),
        h('div', { style: { display: 'flex', justifyContent: 'flex-end' } },
          h(Button, { onClick: onClose }, t('close')),
        ),
      )
    }

    function PanelIcon({ size = 20 }) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      },
      h('circle', { cx: 6, cy: 12, r: 2.2 }),
      h('circle', { cx: 18, cy: 6, r: 2.2 }),
      h('circle', { cx: 18, cy: 18, r: 2.2 }),
      h('path', { d: 'M8.2 11.2 15.8 6.8' }),
      h('path', { d: 'M8.2 12.8 15.8 17.2' }))
    }

    function MemoryIcon({ size = 16 }) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
        focusable: 'false',
      },
      h('path', { d: 'M12 5v14' }),
      h('path', { d: 'M5 12h14' }))
    }

    function CompactIcon({ size = 16 }) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
        focusable: 'false',
      },
      h('path', { d: 'M8 4 4 8l4 4' }),
      h('path', { d: 'M4 8h11' }),
      h('path', { d: 'M16 20l4-4-4-4' }),
      h('path', { d: 'M20 16H9' }))
    }

    function isView(value) {
      return value !== null && typeof value === 'object'
        && Array.isArray(value.decisions) && Array.isArray(value.handoffs)
    }

    function viewFor(state, row) {
      const explicit = state && state.projectionsBySession && state.projectionsBySession[row.id]
      const direct = explicit && explicit.values ? explicit.values.conversationManager : undefined
      if (isView(direct)) return direct
      const summary = row.projectionValues ? row.projectionValues.conversationManager : undefined
      return isView(summary) ? summary : EMPTY_VIEW
    }

    function groupSessions(state, archivedIds) {
      if (!state || !Array.isArray(state.ids)) return []
      const archived = archivedIds instanceof Set ? archivedIds : new Set(Array.isArray(archivedIds) ? archivedIds : [])
      const rows = []
      for (const id of state.ids) {
        const row = state.byId ? state.byId[id] : undefined
        if (!row || row.origin === 'subagent' || archived.has(row.id)) continue
        rows.push(row)
      }
      const byId = new Map(rows.map(row => [row.id, row]))
      const children = new Map()
      const roots = []
      for (const row of rows) {
        if (row.origin === 'side' && typeof row.parentId === 'string' && byId.has(row.parentId)) {
          const list = children.get(row.parentId) ?? []
          list.push(row)
          children.set(row.parentId, list)
        } else {
          roots.push(row)
        }
      }
      roots.sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0))
      return roots.map(root => ({
        root,
        rootIsSide: root.origin === 'side',
        children: (children.get(root.id) ?? []).slice().sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0)),
      }))
    }

    function rootOf(state, sessionId) {
      if (!state || !state.byId) return undefined
      let current = state.byId[sessionId]
      const seen = new Set()
      while (current && current.origin === 'side' && typeof current.parentId === 'string'
        && state.byId[current.parentId] && !seen.has(current.id)) {
        seen.add(current.id)
        current = state.byId[current.parentId]
      }
      return current
    }

    function branchRowsOf(state, root, archivedIds) {
      if (!state || !root) return []
      const archived = archivedIds instanceof Set ? archivedIds : new Set(Array.isArray(archivedIds) ? archivedIds : [])
      const rows = [root]
      if (Array.isArray(state.ids)) {
        for (const id of state.ids) {
          const row = state.byId ? state.byId[id] : undefined
          if (row && row.origin === 'side' && row.parentId === root.id && !archived.has(row.id)) rows.push(row)
        }
      }
      return rows
    }

    function titleOf(row, t) {
      return row.title || row.displayTitle || row.id || t('titleFallback')
    }

    function answerTextFromBlocks(blocks) {
      if (!Array.isArray(blocks)) return ''
      const parts = []
      for (const block of blocks) {
        if (block && block.kind === 'text' && typeof block.text === 'string' && block.text.trim() !== '') {
          parts.push(block.text.trim())
        }
      }
      return parts.join('\n')
    }

    function assistantAnswerText(snapshot, messageId) {
      if (!snapshot || typeof messageId !== 'string' || messageId === '') return ''
      try {
        if (snapshot.nodes && typeof snapshot.nodes.values === 'function') {
          for (const node of snapshot.nodes.values()) {
            const finalNode = node && node.data ? node.data.finalNode : undefined
            if (finalNode && finalNode.messageId === messageId) {
              const text = answerTextFromBlocks(finalNode.blocks)
              if (text !== '') return text
            }
          }
        }
      } catch {
        // The preview is optional; the Host reads the durable answer on submit.
      }
      if (snapshot.legacy && Array.isArray(snapshot.legacy.nodes)) {
        for (const node of snapshot.legacy.nodes) {
          if (node && node.kind === 'assistant' && node.messageId === messageId) {
            const text = answerTextFromBlocks(node.blocks)
            if (text !== '') return text
          }
        }
      }
      return ''
    }

    function SessionDetails({ row, view, isSide, parentId, parentTitle, projection, cm, t }) {
      const [draft, setDraft] = React.useState('')
      const [busy, setBusy] = React.useState(false)
      const [error, setError] = React.useState('')
      const [adoptingId, setAdoptingId] = React.useState(null)
      const [adoptedIds, setAdoptedIds] = React.useState({})
      const [adoptNotice, setAdoptNotice] = React.useState('')

      async function addDecision() {
        const text = draft.trim()
        if (text === '' || busy) return
        setBusy(true)
        setError('')
        try {
          await cm.addDecision(row.id, text)
          setDraft('')
          setBusy(false)
        } catch (failure) {
          setError(failure instanceof Error ? failure.message : String(failure))
          setBusy(false)
        }
      }

      async function adoptDecision(decision) {
        if (!parentId || adoptingId !== null || adoptedIds[decision.id] === true) return
        setAdoptingId(decision.id)
        setError('')
        try {
          await cm.adoptDecision(row.id, parentId, decision.text, decision.note ?? '')
          setAdoptedIds(current => ({ ...current, [decision.id]: true }))
          setAdoptNotice(`${t('adoptedIntoMain')}${parentTitle ?? ''}`)
          setAdoptingId(null)
        } catch (failure) {
          setError(failure instanceof Error ? failure.message : String(failure))
          setAdoptingId(null)
        }
      }

      const decisions = view.decisions
      const projectionState = projection ? projection.state : undefined
      const projectionError = projection && projection.error && projection.error.message
        ? projection.error.message
        : t('projectionFailed')
      const decisionsView = projectionState === 'error'
        ? h('div', { style: errorStyle }, projectionError)
        : (projectionState === 'loading' && decisions.length === 0)
          ? h('div', { style: metaStyle }, t('loading'))
          : decisions.length === 0
            ? h('div', { style: metaStyle }, t('noDecisions'))
            : decisions.map(decision => h('div', {
              key: decision.id,
              style: { border: '1px solid var(--dsw-alias-border-l1)', borderRadius: '8px', padding: '8px 9px', marginBottom: '8px', background: 'var(--dsw-alias-bg-base)' },
            },
            h('div', { style: { fontSize: '12px', lineHeight: '1.5', whiteSpace: 'pre-wrap', wordBreak: 'break-word' } }, decision.text),
            decision.note
              ? h('div', {
                style: {
                  marginTop: '4px',
                  paddingLeft: '8px',
                  borderLeft: '2px solid var(--dsw-alias-border-l2)',
                  color: 'var(--dsw-alias-label-secondary)',
                  fontSize: '11px',
                  lineHeight: '1.5',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                },
              }, h('strong', { style: { fontWeight: 600 } }, t('decisionNoteLabel')), decision.note)
              : null,
            h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginTop: '6px', flexWrap: 'wrap' } },
              h('span', { style: metaStyle }, decision.pending ? t('decisionPending') : ''),
              isSide && parentId
                ? adoptedIds[decision.id] === true
                  ? h('span', { style: badgeStyle }, t('adopted'))
                  : h(Button, {
                    onClick: () => adoptDecision(decision),
                    disabled: adoptingId !== null,
                    title: parentTitle ? `${t('adoptHint')} (${parentTitle})` : t('adoptHint'),
                    style: tinyButtonStyle,
                  }, adoptingId === decision.id ? t('adopting') : t('adopt'))
                : null,
            )))
      return h('div', { style: { marginTop: '10px', paddingTop: '10px', borderTop: '1px solid var(--dsw-alias-border-l2)' } },
        h('div', { style: { fontSize: '12px', color: 'var(--dsw-alias-label-secondary)', marginBottom: '8px' } }, t('decisions')),
        decisionsView,
        adoptNotice ? h('div', { style: { ...metaStyle, color: 'var(--dsw-alias-state-business-primary)', marginBottom: '8px' } }, adoptNotice) : null,
        h('form', {
          onSubmit: (event) => {
            event.preventDefault()
            void addDecision()
          },
          style: { display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' },
        },
        h('textarea', {
          value: draft,
          onChange: (event) => setDraft(event.target.value),
          placeholder: t('decisionPlaceholder'),
          'aria-label': t('decisionPlaceholder'),
          rows: 2,
          disabled: busy,
          style: textareaStyle,
        }),
        h('div', { style: { display: 'flex', justifyContent: 'flex-end' } },
          h(Button, {
            type: 'submit',
            disabled: busy || draft.trim() === '',
            title: t('addDecision'),
          }, busy ? t('saving') : t('addDecision')),
        )),
        error ? h('div', { style: { ...errorStyle, marginTop: '8px' } }, error) : null,
      )
    }

    function SessionRow({ row, view, isSide, parentId, parentTitle, projection, expanded, onToggle, cm, t }) {
      const running = row.running === true
      return h('div', { style: isSide ? sideRowStyle : rowStyle },
        h('div', { style: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' } },
          h('div', { style: { minWidth: 0, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px' } },
            h('span', { style: { fontSize: '13px', fontWeight: 600, lineHeight: '1.45', overflowWrap: 'anywhere' } }, titleOf(row, t)),
            h('span', { style: badgeStyle }, isSide ? t('side') : t('main')),
            running ? h('span', { style: { ...badgeStyle, color: 'var(--dsw-alias-state-business-primary)' }, title: t('running') }, t('running')) : null,
            view.handoffs.length > 0 ? h('span', { style: badgeStyle }, t('memoryBadge')) : null,
            view.decisions.length > 0 ? h('span', { style: badgeStyle }, `${view.decisions.length} · ${t('decisions')}`) : null,
          ),
          h('div', { style: { display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 } },
            h(Button, {
              onClick: () => cm.openSession(row.id),
              title: t('open'),
              style: tinyButtonStyle,
            }, t('open')),
            h(Button, {
              onClick: onToggle,
              title: expanded ? t('hideDetails') : t('decisions'),
              style: tinyButtonStyle,
            }, expanded ? t('hideDetails') : t('decisions')),
          ),
        ),
        expanded ? h(SessionDetails, { row, view, isSide, parentId, parentTitle, projection, cm, t }) : null,
      )
    }

    function ManagerPage(props) {
      const t = props.t
      const cm = props.cm
      const state = props.useSessions(snapshot => snapshot)
      const workspaces = props.useWorkspaces(snapshot => snapshot)
      const [expanded, setExpanded] = React.useState({})
      const [refreshing, setRefreshing] = React.useState(false)
      const [error, setError] = React.useState('')
      const archivedSet = React.useMemo(
        () => new Set(workspaces && Array.isArray(workspaces.archivedSessionIds) ? workspaces.archivedSessionIds : []),
        [workspaces],
      )
      const groups = React.useMemo(() => groupSessions(state, archivedSet), [state, archivedSet])

      function toggle(id) {
        const next = !expanded[id]
        setExpanded(current => ({ ...current, [id]: next }))
        if (next) {
          void cm.refreshProjections(id).catch((failure) => {
            setError(failure instanceof Error ? failure.message : String(failure))
          })
        }
      }

      async function refresh() {
        if (refreshing) return
        setRefreshing(true)
        setError('')
        try {
          await cm.refresh()
        } catch (failure) {
          setError(failure instanceof Error ? failure.message : String(failure))
        } finally {
          setRefreshing(false)
        }
      }

      return h('div', {
        style: {
          height: '100%',
          width: '100%',
          overflow: 'auto',
          background: 'var(--dsw-alias-bg-base)',
          color: 'var(--dsw-alias-label-primary)',
          boxSizing: 'border-box',
        },
      },
      h('div', { style: { maxWidth: '940px', margin: '0 auto', padding: '28px 24px 48px', boxSizing: 'border-box' } },
        h('div', { style: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', marginBottom: '12px' } },
          h('div', { style: { minWidth: 0 } },
            h('h1', { style: { margin: 0, fontSize: '22px', fontWeight: 600, lineHeight: '1.3' } }, t('panel')),
            h('p', { style: { margin: '6px 0 0', color: 'var(--dsw-alias-label-secondary)', fontSize: '13px', lineHeight: '1.5' } }, t('subtitle')),
          ),
          h(Button, {
            onClick: () => void refresh(),
            disabled: refreshing,
            title: t('refresh'),
            style: mutedButtonStyle,
          }, refreshing ? t('refreshing') : t('refresh')),
        ),
        h('p', { style: { margin: '0 0 18px', color: 'var(--dsw-alias-label-tertiary)', fontSize: '12px', lineHeight: '1.5' } }, t('managerHelp')),
        error ? h('div', { style: { ...errorStyle, marginBottom: '12px' } }, error) : null,
        groups.length === 0
          ? h('div', { style: { border: '1px solid var(--dsw-alias-border-l2)', borderRadius: '12px', padding: '18px', color: 'var(--dsw-alias-label-secondary)', fontSize: '13px' } },
            state.phase === 'ready' ? t('empty') : t('loading'))
          : groups.map(group => h('section', { key: group.root.id },
            h(SessionRow, {
              row: group.root,
              view: viewFor(state, group.root),
              isSide: group.rootIsSide,
              parentId: undefined,
              parentTitle: undefined,
              projection: state.projectionsBySession ? state.projectionsBySession[group.root.id] : undefined,
              expanded: expanded[group.root.id] === true,
              onToggle: () => toggle(group.root.id),
              cm,
              t,
            }),
            group.children.map((child) => {
              const parent = state.byId ? state.byId[child.parentId] : undefined
              return h(SessionRow, {
                key: child.id,
                row: child,
                view: viewFor(state, child),
                isSide: true,
                parentId: child.parentId,
                parentTitle: parent ? titleOf(parent, t) : undefined,
                projection: state.projectionsBySession ? state.projectionsBySession[child.id] : undefined,
                expanded: expanded[child.id] === true,
                onToggle: () => toggle(child.id),
                cm,
                t,
              })
            }),
          )),
      ))
    }

    function HandoffDialog({ sessionId, sourceRow, cm, t, onClose }) {
      const [title, setTitle] = React.useState(
        sourceRow && typeof sourceRow.title === 'string' && sourceRow.title !== ''
          ? `${sourceRow.title}${t('memoryTitleSuffix')}`
          : '',
      )
      const [includeDecisions, setIncludeDecisions] = React.useState(true)
      const [recentMessages, setRecentMessages] = React.useState(8)
      const [busy, setBusy] = React.useState(false)
      const [error, setError] = React.useState('')

      async function create() {
        if (busy) return
        setBusy(true)
        setError('')
        try {
          const childId = await cm.createHandoff(sessionId, {
            includeDecisions,
            recentMessages,
            title: title.trim(),
          })
          onClose()
          cm.openSession(childId)
        } catch (failure) {
          setBusy(false)
          setError(failure instanceof Error ? failure.message : String(failure))
        }
      }

      const options = [0, 4, 8, 16]
      return h(Dialog, { title: t('memoryNewTitle'), t, onClose, busy },
        h('div', { style: { fontSize: '13px', lineHeight: '1.55', color: 'var(--dsw-alias-label-secondary)' } }, t('memoryIntro')),
        h('div', { style: { ...metaStyle, color: 'var(--dsw-alias-state-warn-label)' } }, t('memoryBlankTargetNote')),
        sourceRow && sourceRow.blank ? h('div', { style: { ...metaStyle, color: 'var(--dsw-alias-state-warn-label)' } }, t('memoryBlankHint')) : null,
        h('form', {
          onSubmit: (event) => {
            event.preventDefault()
            void create()
          },
          style: { display: 'flex', flexDirection: 'column', gap: '12px' },
        },
        h('label', { style: labelStyle },
          t('sessionTitle'),
          h('input', {
            type: 'text',
            value: title,
            onChange: (event) => setTitle(event.target.value),
            placeholder: t('sessionTitlePlaceholder'),
            style: { ...inputStyle, marginTop: '6px' },
            disabled: busy,
          }),
        ),
        h('label', { style: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--dsw-alias-label-primary)' } },
          h('input', {
            type: 'checkbox',
            checked: includeDecisions,
            onChange: (event) => setIncludeDecisions(event.target.checked),
            disabled: busy,
            style: { accentColor: 'var(--dsw-alias-state-business-primary)' },
          }),
          t('includeDecisions'),
        ),
        h('label', { style: labelStyle },
          t('recentMessages'),
          h('select', {
            value: String(recentMessages),
            onChange: (event) => setRecentMessages(Number(event.target.value)),
            style: { ...inputStyle, marginTop: '6px' },
            disabled: busy,
          }, options.map(value => h('option', { key: value, value: String(value) },
            value === 0 ? t('recentNone') : t(`recent${value}`),
          ))),
        ),
        error ? h('div', { style: errorStyle }, error) : null,
        h('div', { style: { display: 'flex', justifyContent: 'flex-end', gap: '8px' } },
          h(Button, { onClick: onClose, disabled: busy }, t('cancel')),
          h(Button, { type: 'submit', disabled: busy, style: primaryButtonStyle },
            busy ? t('creatingSession') : t('createSession'),
          ),
        )),
      )
    }

    function CompactDialog({ sessionId, cm, t, onClose }) {
      const [busy, setBusy] = React.useState(false)
      const [result, setResult] = React.useState(null)
      const [error, setError] = React.useState('')

      async function compact() {
        if (busy) return
        setBusy(true)
        setError('')
        try {
          const text = await cm.compact(sessionId)
          setBusy(false)
          let parsed
          try {
            parsed = JSON.parse(text)
          } catch {
            parsed = undefined
          }
          setResult(parsed && typeof parsed === 'object' ? parsed : { status: 'unknown', text })
        } catch (failure) {
          setBusy(false)
          setError(failure instanceof Error ? failure.message : String(failure))
        }
      }

      const resultView = result === null
        ? null
        : result.status === 'empty'
          ? h('div', { style: { fontSize: '13px', lineHeight: '1.55' } }, t('compactNothing'))
          : result.status === 'compacted'
            ? h(React.Fragment, null,
              h('div', { style: { fontSize: '13px', lineHeight: '1.65' } }, `${t('compactedItems')}${result.items ?? 0}`),
              h('div', { style: { fontSize: '13px', lineHeight: '1.65' } }, `${t('compactedTokens')}${result.tokens ?? 0}`),
            )
            : h('div', { style: { fontSize: '13px', lineHeight: '1.55', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' } }, result.text ?? '')
      return h(Dialog, { title: t('compactTitle'), t, onClose, busy },
        result !== null
          ? h(React.Fragment, null,
            h('div', { style: metaStyle }, t('compactResult')),
            resultView,
            h('div', { style: { display: 'flex', justifyContent: 'flex-end' } },
              h(Button, { onClick: onClose }, t('close')),
            ),
          )
          : h(React.Fragment, null,
            h('div', { style: { fontSize: '13px', lineHeight: '1.55', color: 'var(--dsw-alias-label-secondary)' } }, t('compactIntro')),
            error ? h('div', { style: errorStyle }, error) : null,
            h('div', { style: { display: 'flex', justifyContent: 'flex-end', gap: '8px' } },
              h(Button, { onClick: onClose, disabled: busy }, t('cancel')),
              h(Button, { onClick: () => void compact(), disabled: busy, style: primaryButtonStyle },
                busy ? t('compactConfirming') : t('compactConfirm'),
              ),
            ),
          ),
      )
    }

    function MemoryButton({ sessionId, sourceRow, cm, t, style, icon }) {
      const [open, setOpen] = React.useState(false)
      return h(React.Fragment, null,
        h(Button, {
          onClick: () => setOpen(true),
          title: t('memoryNewTitle'),
          ariaLabel: icon ? t('memoryNewTitle') : undefined,
          style,
        }, icon ?? t('memoryNew')),
        open ? h(HandoffDialog, {
          sessionId,
          sourceRow,
          cm,
          t,
          onClose: () => setOpen(false),
        }) : null,
      )
    }

    function CompactButton({ sessionId, cm, t, style, icon, running = false }) {
      const [open, setOpen] = React.useState(false)
      return h(React.Fragment, null,
        h(Button, {
          onClick: () => setOpen(true),
          title: running ? t('compactBusy') : t('compactTitle'),
          ariaLabel: icon ? t('compactTitle') : undefined,
          disabled: running,
          style,
        }, icon ?? t('compact')),
        open ? h(CompactDialog, {
          sessionId,
          cm,
          t,
          onClose: () => setOpen(false),
        }) : null,
      )
    }

    function SessionHeaderActions(props) {
      const t = props.t
      const state = props.useSessions(snapshot => snapshot)
      const workspaces = props.useWorkspaces(snapshot => snapshot)
      const row = state.byId[props.sessionId]
      const root = rootOf(state, props.sessionId)
      const archivedSet = React.useMemo(
        () => new Set(workspaces && Array.isArray(workspaces.archivedSessionIds) ? workspaces.archivedSessionIds : []),
        [workspaces],
      )
      const branches = root ? branchRowsOf(state, root, archivedSet) : []
      const [switcherOpen, setSwitcherOpen] = React.useState(false)
      if (row && row.origin === 'subagent') return null
      return h('div', { style: { display: 'flex', alignItems: 'center', gap: '2px' } },
        root && branches.length > 1 ? h(Button, {
          onClick: () => setSwitcherOpen(true),
          title: t('branchesTitle'),
          ariaLabel: t('branchesTitle'),
          style: headerIconButtonStyle,
        }, h(PanelIcon, { size: 16 })) : null,
        h(MemoryButton, {
          sessionId: props.sessionId,
          sourceRow: row,
          cm: props.cm,
          t,
          style: headerIconButtonStyle,
          icon: h(MemoryIcon, { size: 16 }),
        }),
        h(CompactButton, {
          sessionId: props.sessionId,
          cm: props.cm,
          t,
          style: headerIconButtonStyle,
          icon: h(CompactIcon, { size: 16 }),
          running: row ? row.running === true : false,
        }),
        switcherOpen && root ? h(Dialog, {
          title: t('branchesTitle'),
          t,
          onClose: () => setSwitcherOpen(false),
        },
        branchRowsOf(state, root, archivedSet).map(entry => h('div', {
          key: entry.id,
          style: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            padding: '8px 0',
            borderBottom: '1px solid var(--dsw-alias-border-l1)',
          },
        },
        h('div', { style: { minWidth: 0, display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' } },
          h('span', { style: { fontSize: '13px', overflowWrap: 'anywhere' } }, titleOf(entry, t)),
          h('span', { style: badgeStyle }, entry.origin === 'side' ? t('side') : t('main')),
          entry.id === props.sessionId ? h('span', { style: badgeStyle }, t('current')) : null,
        ),
        h(Button, {
          onClick: () => {
            props.cm.openSession(entry.id)
            setSwitcherOpen(false)
          },
          disabled: entry.id === props.sessionId,
          title: t('open'),
          style: tinyButtonStyle,
        }, t('open')),
        ))) : null,
      )
    }

    function ContextReminder(props) {
      const t = props.t
      const pressure = props.useProjection('contextPressure')
      const row = props.useSessions(state => state.byId[props.sessionId])
      const [dismissed, setDismissed] = React.useState(false)
      if (row && row.origin === 'subagent') return null
      const windowSize = pressure && typeof pressure.contextWindow === 'number' ? pressure.contextWindow : undefined
      const used = pressure
        ? (typeof pressure.projectedTokens === 'number' ? pressure.projectedTokens : pressure.pressureTokens)
        : undefined
      if (dismissed || typeof windowSize !== 'number' || windowSize <= 0
        || typeof used !== 'number' || !Number.isFinite(used)) return null
      const ratio = used / windowSize
      if (ratio < REMINDER_RATIO) return null
      const percent = Math.min(999, Math.round(ratio * 100))
      return h('div', {
        style: {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          flexWrap: 'wrap',
          boxSizing: 'border-box',
          width: '100%',
          padding: '8px 12px',
          marginBottom: '8px',
          border: '1px solid var(--dsw-alias-border-l2)',
          borderRadius: '10px',
          background: 'var(--dsw-alias-card-fill)',
          color: 'var(--dsw-alias-label-primary)',
          fontSize: '12px',
          lineHeight: '1.45',
        },
      },
      h('div', { style: { minWidth: '180px', flex: '1 1 240px' } },
        h('strong', { style: { fontWeight: 600 } }, t('reminderTitle')),
        ' ',
        t('reminderBody'),
        ' ',
        h('span', { style: metaStyle }, `${percent}%`),
      ),
      h('div', { style: { display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' } },
        h(MemoryButton, {
          sessionId: props.sessionId,
          sourceRow: row,
          cm: props.cm,
          t,
          style: tinyButtonStyle,
        }),
        h(CompactButton, {
          sessionId: props.sessionId,
          cm: props.cm,
          t,
          style: tinyButtonStyle,
          running: row ? row.running === true : false,
        }),
        h(Button, { onClick: () => setDismissed(true), title: t('dismiss'), style: ghostButtonStyle }, t('dismiss')),
      ))
    }

    function MemoryBanner(props) {
      const t = props.t
      const view = props.useProjection('conversationManager')
      const row = props.useSessions(state => state.byId[props.sessionId])
      const [open, setOpen] = React.useState(false)
      const [dismissed, setDismissed] = React.useState(false)
      if (row && row.origin === 'subagent') return null
      const pending = view && Array.isArray(view.handoffs)
        ? view.handoffs.filter(handoff => handoff.pending === true)
        : []
      if (dismissed || pending.length === 0) return null
      const latest = pending[pending.length - 1]
      return h(React.Fragment, null,
        h('div', {
          style: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            flexWrap: 'wrap',
            boxSizing: 'border-box',
            width: '100%',
            padding: '8px 12px',
            marginBottom: '8px',
            border: '1px solid var(--dsw-alias-border-l2)',
            borderRadius: '10px',
            background: 'var(--dsw-alias-card-fill)',
            color: 'var(--dsw-alias-label-primary)',
            fontSize: '12px',
            lineHeight: '1.45',
          },
        },
        h('div', { style: { minWidth: '180px', flex: '1 1 240px' } },
          h('strong', { style: { fontWeight: 600 } }, t('memoryBannerTitle')),
          ' ',
          t('memoryBannerBody'),
        ),
        h('div', { style: { display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' } },
          h(Button, { onClick: () => setOpen(true), title: t('memoryContent'), style: tinyButtonStyle }, t('view')),
          h(Button, { onClick: () => setDismissed(true), title: t('dismiss'), style: ghostButtonStyle }, t('dismiss')),
        )),
        open ? h(Dialog, {
          title: t('memoryContent'),
          t,
          onClose: () => setOpen(false),
        },
        h('div', { style: { ...metaStyle, fontSize: '12px' } }, t('modelContextNote')),
        h('div', {
          style: { fontSize: '12px', lineHeight: '1.55', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' },
        }, latest.text),
        h('div', { style: { display: 'flex', justifyContent: 'flex-end' } },
          h(Button, { onClick: () => setOpen(false) }, t('close')),
        )) : null,
      )
    }

    function BranchAction(props) {
      const t = props.t
      const row = props.useSessions(state => state.byId[props.sessionId])
      const [busy, setBusy] = React.useState(false)
      const [error, setError] = React.useState('')
      const messageId = props.messageId

      if (typeof messageId !== 'string' || messageId === '') return null
      if (row && (row.origin === 'side' || row.origin === 'subagent')) return null

      async function branch() {
        if (busy) return
        setBusy(true)
        setError('')
        try {
          const title = row && row.title ? `${row.title}${t('branchSuffix')}` : ''
          await props.cm.branchFromMessage(props.sessionId, messageId, title)
        } catch (failure) {
          setBusy(false)
          setError(failure instanceof Error ? failure.message : String(failure))
        }
      }

      return h(React.Fragment, null,
        h(Button, {
          onClick: (event) => {
            event.stopPropagation()
            void branch()
          },
          disabled: busy,
          dataActionOngoing: busy,
          title: t('branchTitle'),
          style: messageActionStyle,
        }, busy ? t('branching') : t('branchShort')),
        error !== '' ? h(ErrorDialog, { message: error, t, onClose: () => setError('') }) : null,
      )
    }

    function AssistantDecisionDialog(props) {
      const t = props.t
      const answerText = props.useChat(snapshot => assistantAnswerText(snapshot, props.messageId))
      const [note, setNote] = React.useState('')
      const [busy, setBusy] = React.useState(false)
      const [error, setError] = React.useState('')

      async function record() {
        if (busy) return
        setBusy(true)
        setError('')
        try {
          await props.cm.addDecisionFromMessage(props.sessionId, props.messageId, note.trim())
          setBusy(false)
          props.onAdded()
          props.onClose()
        } catch (failure) {
          setBusy(false)
          setError(failure instanceof Error ? failure.message : String(failure))
        }
      }

      return h(Dialog, { title: t('decisionFromAnswerTitle'), t, busy, onClose: props.onClose },
        h('div', { style: { fontSize: '13px', lineHeight: '1.55', color: 'var(--dsw-alias-label-secondary)' } }, t('decisionFromAnswerHelp')),
        answerText !== '' ? h('div', { style: { marginTop: '10px' } },
          h('div', { style: labelStyle }, t('answerPreviewLabel')),
          h('div', {
            style: {
              ...metaStyle,
              border: '1px solid var(--dsw-alias-border-l2)',
              borderRadius: '8px',
              padding: '8px 9px',
              maxHeight: '220px',
              overflowY: 'auto',
              whiteSpace: 'pre-wrap',
              overflowWrap: 'anywhere',
              color: 'var(--dsw-alias-label-primary)',
              fontSize: '12px',
              lineHeight: '1.55',
            },
          }, answerText),
        ) : null,
        h('div', { style: { marginTop: '10px' } },
          h('div', { style: labelStyle }, t('decisionNoteOptional')),
          h('textarea', {
            value: note,
            onChange: (event) => setNote(event.target.value),
            placeholder: t('decisionNotePlaceholder'),
            'aria-label': t('decisionNoteOptional'),
            rows: 3,
            disabled: busy,
            style: textareaStyle,
          }),
        ),
        h('div', { style: { ...metaStyle, marginTop: '8px' } }, t('decisionFromAnswerNotice')),
        error !== '' ? h('div', { style: { ...errorStyle, marginTop: '8px' } }, error) : null,
        h('div', { style: { display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '14px' } },
          h(Button, { onClick: props.onClose, disabled: busy, style: mutedButtonStyle }, t('cancel')),
          h(Button, { onClick: () => void record(), disabled: busy, style: primaryButtonStyle },
            busy ? t('saving') : t('decisionFromAnswer')),
        ),
      )
    }

    function AssistantDecisionAction(props) {
      const t = props.t
      const row = props.useSessions(state => state.byId[props.sessionId])
      const [open, setOpen] = React.useState(false)
      const [added, setAdded] = React.useState(false)
      const messageId = props.messageId

      if (typeof messageId !== 'string' || messageId === '') return null
      if (row && row.origin === 'subagent') return null

      return h(React.Fragment, null,
        h(Button, {
          onClick: (event) => {
            event.stopPropagation()
            if (!added) setOpen(true)
          },
          disabled: added,
          title: added ? t('decisionAdded') : t('decisionFromAnswerTitle'),
          style: messageActionStyle,
        }, added ? t('decisionAdded') : t('decisionFromAnswer')),
        open ? h('div', {
          style: { display: 'contents' },
          onClick: (event) => event.stopPropagation(),
          onMouseDown: (event) => event.stopPropagation(),
        }, h(AssistantDecisionDialog, {
          sessionId: props.sessionId,
          messageId,
          cm: props.cm,
          t,
          useChat: props.useChat,
          onAdded: () => setAdded(true),
          onClose: () => setOpen(false),
        })) : null,
      )
    }

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'conversation-manager: dictionaries')
      const t = ctx.locale.bind(NS)

      async function refreshList() {
        if (ctx.sessions && typeof ctx.sessions.refresh === 'function') {
          await ctx.sessions.refresh()
        }
      }

      async function refreshProjections(sessionId) {
        if (ctx.sessions && typeof ctx.sessions.refreshProjections === 'function') {
          await ctx.sessions.refreshProjections(sessionId)
        }
      }

      async function runCommand(sessionId, command, payload) {
        const line = payload === undefined ? `/${command}` : `/${command} ${JSON.stringify(payload)}`
        const remoteResult = await ctx.remote.commands.execute(sessionId, line, [])
        if (!remoteResult.ok) {
          throw new Error(`${remoteResult.error.code}: ${remoteResult.error.message}`)
        }
        if (remoteResult.value === undefined) {
          throw new Error(`Command is unavailable: ${command}`)
        }
        const result = remoteResult.value.result
        if (!result || result.kind !== 'success') {
          throw new Error(result && typeof result.text === 'string' ? result.text : 'Command failed.')
        }
        return typeof result.text === 'string' ? result.text : ''
      }

      async function openSession(sessionId) {
        ctx.uiWorkspace.openSession(sessionId)
      }

      const cm = {
        runCommand,
        openSession,
        refresh: refreshList,
        refreshProjections,
        async branchFromMessage(sessionId, messageId, title) {
          const childId = (await runCommand(sessionId, 'cm-branch', { messageId, title })).trim()
          if (childId === '') throw new Error('Host returned no side-branch session id.')
          await Promise.allSettled([refreshList(), refreshProjections(childId)])
          openSession(childId)
          return childId
        },
        async createHandoff(sessionId, options) {
          const childId = (await runCommand(sessionId, 'cm-handoff', options)).trim()
          if (childId === '') throw new Error('Host returned no new session id.')
          await Promise.allSettled([refreshList(), refreshProjections(childId)])
          return childId
        },
        async compact(sessionId) {
          return runCommand(sessionId, 'cm-compact')
        },
        async addDecision(sessionId, text) {
          const result = await runCommand(sessionId, 'cm-decide', { text })
          await Promise.allSettled([refreshProjections(sessionId), refreshList()])
          return result
        },
        async addDecisionFromMessage(sessionId, messageId, note) {
          const payload = { messageId }
          if (typeof note === 'string' && note !== '') payload.note = note
          const result = await runCommand(sessionId, 'cm-decide-message', payload)
          await Promise.allSettled([refreshProjections(sessionId), refreshList()])
          return result
        },
        async adoptDecision(sessionId, parentId, text, note) {
          const payload = { text }
          if (typeof note === 'string' && note !== '') payload.note = note
          const result = await runCommand(sessionId, 'cm-adopt', payload)
          const pending = [refreshProjections(sessionId), refreshList()]
          if (parentId) pending.push(refreshProjections(parentId))
          await Promise.allSettled(pending)
          return result
        },
      }

      function mount(key, options, component) {
        ctx.effect(() => ctx.slots.inject(key, () => ctx.slots.register({
          name: key,
          ...options,
          locale: NS,
          inject: () => ({ cm }),
        }, component)), `conversation-manager: ${key}`)
      }

      mount('main', { key: PANEL_ID }, ManagerPage)
      mount('conversation.chat.user-actions', { id: 'conversation-manager-branch', order: 50 }, BranchAction)
      mount('conversation.chat.assistant-actions', { id: 'conversation-manager-branch', order: 50 }, BranchAction)
      mount('conversation.chat.assistant-actions', { id: 'conversation-manager-decision', order: 60 }, AssistantDecisionAction)
      mount('conversation.session.header.actions', { id: 'conversation-manager-actions', order: 50 }, SessionHeaderActions)
      mount('conversation.input.dock', { id: 'conversation-manager-memory', order: 30 }, MemoryBanner)
      mount('conversation.input.dock', { id: 'conversation-manager-reminder', order: 50 }, ContextReminder)
      ctx.effect(() => ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
        name: 'sidebar.panellist',
        id: PANEL_ID,
        order: 20,
        locale: NS,
        label: () => t('panel'),
      }, PanelIcon)), 'conversation-manager: sidebar panel')
    }

    return {
      inject: ['slots', 'sessions', 'uiWorkspace', 'remote', 'remote.commands', 'locale'],
      apply,
    }
  },
})
