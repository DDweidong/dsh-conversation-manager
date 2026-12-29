window.__ModuleLoader__.load({
  id: '@ddweidong/dsh-conversation-manager',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'conversationManager'
    const PANEL_ID = 'conversation-manager'
    const REMINDER_RATIO = 0.65
    // DSH's shipped session-title composition caps titles at 80 UTF-8 bytes.
    const SESSION_TITLE_MAX_BYTES = 80
    const EMPTY_VIEW = Object.freeze({ decisions: [], handoffs: [] })

    const zh = {
      panel: '对话管理',
      subtitle: '按工作区分组的分支、带记忆新建与决策记录',
      refresh: '刷新',
      refreshing: '刷新中…',
      loading: '加载中…',
      empty: '还没有可管理的会话。',
      allWorkspaces: '全部工作区',
      ungrouped: '未分组',
      emptyWorkspace: '这个工作区里没有可管理的会话。',
      emptyArchivedOnly: '没有已归档会话。',
      emptyHiddenArchived: '没有可显示的会话；已归档会话当前被工作区视图隐藏。',
      archivedViewHidden: '已归档：隐藏',
      archivedViewShown: '已归档：显示',
      archivedViewOnly: '仅显示已归档',
      archivedFilterHint: '在侧栏工作区的视图选项中切换归档筛选。',
      archivedBadge: '已归档',
      archivedCannotOpen: '已归档会话不能直接打开；请先取消归档（主会话可在工作区侧栏取消归档）。',
      archiveSide: '归档旁支',
      unarchiveSide: '取消归档',
      archivingSide: '归档中…',
      unarchivingSide: '取消归档中…',
      archiveSideTitle: '归档这条旁支，之后可以取消归档。',
      unarchiveSideTitle: '取消归档这条旁支。',
      archiveSideDone: '已归档旁支：',
      unarchiveSideDone: '已取消归档旁支：',
      archiveSideActive: '这条旁支正在运行，先停止后再归档。',
      archiveSideFailed: '归档旁支失败，请稍后重试。',
      unarchiveSideFailed: '取消归档失败，请稍后重试。',
      undo: '撤销',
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
      decisionFromUserTitle: '把这条用户消息添加为决策',
      decisionFromUserHelp: '这条用户消息会作为决策正文；请选择处理方式。',
      decisionModeLabel: '处理方式',
      decisionModeAction: '作为待办',
      decisionModeMark: '仅标记',
      decisionModeActionHint: '复制原文并排入下一次模型步骤；模型读取后成为正式决策。上下文会多出一份完整副本。',
      decisionModeMarkHint: '直接保存决策记录，并追加一条带原文片段的短标记让模型知道；不复制全文，也不会立即开始新任务。',
      decisionConfirmAction: '添加为待办',
      decisionConfirmMark: '仅标记',
      decisionAddedAction: '已添加：作为待办',
      decisionAddedMark: '已添加：仅标记',
      answerPreviewLabel: '回答内容',
      userMessageLabel: '用户消息',
      decisionNoteOptional: '备注（可选）',
      decisionNotePlaceholder: '补充理由、范围或注意点（会随决策一起带入模型）',
      decisionNoteLabel: '备注',
      decisionEntryLabel: '决策',
      decisionExpand: '展开',
      decisionCollapse: '收起',
      decisionAdded: '已添加',
      saving: '保存中…',
      decisionPending: '待模型下一步读取',
      adopt: '采用到主线',
      adopting: '正在采用…',
      adopted: '已采用',
      adoptedIntoMain: '已采用到主线：',
      adoptHint: '把决策正文和备注复制到父级主线会话，作为待处理上下文；主线下次模型步骤读取，不会自动唤醒主线。',
      adoptParentArchived: '主线已归档，取消归档后才能采用到主线。',
      branchShort: '开旁支',
      branchTitle: '从这条消息开旁支',
      branching: '正在开旁支…',
      branchDirectionLabel: '讨论方向',
      branchDirectionPlaceholder: '例如：性能优化、方案对比',
      branchDirectionRequired: '请填写讨论方向。',
      branchDirectionTooLong: '讨论方向太长，请缩短后再创建。',
      branchNamingHint: '分支标题会显示为“讨论方向 · 创建时间（本地）”，讨论方向最多 60 字节（约 20 个汉字）。',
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
      compactRetainTurns: '保留最近轮数',
      compactRetainTurnsUnit: '轮',
      compactRetainTurnsUnitOne: '轮',
      compactRetainTurnsPlaceholder: '例如 4',
      compactRetainTurnsHint: '这个会话会记住所选轮数；之后的自动压缩会优先按它保留最近轮次，必要时仍会回退到 DSH 默认策略。N 越小，压缩越强。',
      compactRetainTurnsInvalid: '请输入大于 0 的整数。',
      compactRetainedOnly: '没有早于所保留轮数的可压缩历史。请调小保留轮数后再试。',
      compactPolicyLoadFailed: '无法读取这个会话的压缩选项；仍可按当前保存的策略压缩。',
      compactPolicyRetry: '重试',
      compactBackendUnsupported: '当前会话没有使用“标准模式（可调压缩）”预设，不能按轮数保留；这里仍可使用默认压缩。新建会话并选择该预设后即可设置。',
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
      running: '运行中',
      managerHelp: '本页按工作区分组显示所有工作区的会话，并跟随侧栏工作区视图选项中的归档筛选。未开始对话的空白新会话默认不列出（当前正在查看的除外）；带有决策或待处理记忆的会话仍会保留。在任意消息上点“开旁支”，填写讨论方向后创建侧旁支，标题带创建时间；每条旁支行可单独归档或取消归档。在 AI 回答或用户消息的操作栏点“添加为决策”，选择“作为待办”或“仅标记”，可附备注，选项会显示处理说明，悬停可切换查看；也可在会话的“决策”区域手动记录，或把旁支决策“采用到主线”。决策卡片默认收起：有备注时显示完整备注（纯文本，保留列表编号/项目符号和链接地址）；没有备注时显示正文前 50 字（去掉 Markdown 标记的纯文本）；点开后按 Markdown 排版显示，存储的文本不变。标题栏提供带记忆新建和手动压缩；旁支不能再次开旁支。',
      titleFallback: '未命名对话',
    }

    const en = {
      panel: 'Conversation manager',
      subtitle: 'Branch, carry memory, and record decisions by workspace.',
      refresh: 'Refresh',
      refreshing: 'Refreshing…',
      loading: 'Loading…',
      empty: 'No conversations to manage yet.',
      allWorkspaces: 'All workspaces',
      ungrouped: 'Ungrouped',
      emptyWorkspace: 'No conversations to manage in this workspace.',
      emptyArchivedOnly: 'No archived conversations here.',
      emptyHiddenArchived: 'No visible conversations; archived conversations are hidden by the workspace view.',
      archivedViewHidden: 'Archived: hidden',
      archivedViewShown: 'Archived: shown',
      archivedViewOnly: 'Archived only',
      archivedFilterHint: 'Change archived visibility in the workspace view options in the sidebar.',
      archivedBadge: 'Archived',
      archivedCannotOpen: 'An archived conversation cannot be opened directly. Unarchive it first (main conversations can be unarchived in the workspace sidebar).',
      archiveSide: 'Archive branch',
      unarchiveSide: 'Unarchive',
      archivingSide: 'Archiving…',
      unarchivingSide: 'Unarchiving…',
      archiveSideTitle: 'Archive this side branch. You can unarchive it later.',
      unarchiveSideTitle: 'Unarchive this side branch.',
      archiveSideDone: 'Side branch archived: ',
      unarchiveSideDone: 'Side branch unarchived: ',
      archiveSideActive: 'This side branch is running. Stop it before archiving.',
      archiveSideFailed: 'Could not archive the side branch. Try again.',
      unarchiveSideFailed: 'Could not unarchive the side branch. Try again.',
      undo: 'Undo',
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
      decisionFromUserTitle: 'Add this user message as a decision',
      decisionFromUserHelp: 'This user message will be used as the decision text. Choose how to add it.',
      decisionModeLabel: 'Add as',
      decisionModeAction: 'To-do',
      decisionModeMark: 'Mark only',
      decisionModeActionHint: 'Copy the full message, queue it for the next model step, and let the model read it as a confirmed decision. The context gains a full duplicate.',
      decisionModeMarkHint: 'Save the decision directly and append a short excerpt marker so the model knows; the full text is not copied and no new task starts.',
      decisionConfirmAction: 'Add as to-do',
      decisionConfirmMark: 'Mark only',
      decisionAddedAction: 'Added: To-do',
      decisionAddedMark: 'Added: Mark only',
      answerPreviewLabel: 'Assistant answer',
      userMessageLabel: 'User message',
      decisionNoteOptional: 'Note (optional)',
      decisionNotePlaceholder: 'Optional reason, scope, or caveat (carried with the decision)',
      decisionNoteLabel: 'Note',
      decisionEntryLabel: 'Decision',
      decisionExpand: 'Expand',
      decisionCollapse: 'Collapse',
      decisionAdded: 'Added',
      saving: 'Saving…',
      decisionPending: 'Pending until the next model step',
      adopt: 'Adopt into main',
      adopting: 'Adopting…',
      adopted: 'Adopted',
      adoptedIntoMain: 'Adopted into main: ',
      adoptHint: 'Copy the decision text and note to the parent main conversation as pending context; the main conversation reads them at its next model step without being woken automatically.',
      adoptParentArchived: 'The main conversation is archived. Unarchive it before adopting.',
      branchShort: 'Side branch',
      branchTitle: 'Open a side branch from this message',
      branching: 'Branching…',
      branchDirectionLabel: 'Discussion topic',
      branchDirectionPlaceholder: 'e.g. Performance options, compare plans',
      branchDirectionRequired: 'Enter a discussion topic.',
      branchDirectionTooLong: 'The discussion topic is too long. Shorten it and try again.',
      branchNamingHint: 'The branch title will be “discussion topic · local creation time”; the discussion topic can be up to 60 bytes (about 20 Chinese characters).',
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
      compactRetainTurns: 'Recent turns to keep',
      compactRetainTurnsUnit: 'turns',
      compactRetainTurnsUnitOne: 'turn',
      compactRetainTurnsPlaceholder: 'e.g. 4',
      compactRetainTurnsHint: 'This session remembers the selected count. Later automatic compaction tries to retain that many recent turns first, and still falls back to DSH’s default policy when needed. A smaller N compresses more.',
      compactRetainTurnsInvalid: 'Enter a positive integer.',
      compactRetainedOnly: 'Nothing older than the retained turns can be compacted. Try a smaller number.',
      compactPolicyLoadFailed: 'Could not check this session’s compaction options. Compaction still uses any saved policy.',
      compactPolicyRetry: 'Retry',
      compactBackendUnsupported: 'This session is not using the “标准模式（可调压缩）” preset, so retained-turn compaction is unavailable; default compaction still works. Choose that preset for a new session to enable it.',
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
      running: 'Running',
      managerHelp: 'This page groups conversations by workspace and shows all workspaces, following the archived filter in the sidebar workspace view options. A blank new session is omitted unless it is the current session or carries decisions or pending memory. Use “Side branch” on any message, enter a discussion topic, and the branch title will include the creation time; each side-branch row can be archived or unarchived. On an assistant answer or user message, use “Add as decision” to record it as a to-do or mark only, with an optional note; select or hover an option for details. You can also record decisions manually or adopt a side-branch decision into main. Decision cards start collapsed: when present, a note is shown in full as plain text (keeping list markers and link addresses); otherwise, the first 50 characters of the text with Markdown markup stripped are shown. Click a card to expand its Markdown-formatted content; the stored text is unchanged. The header offers New with memory and manual compaction; a side branch cannot have its own side branch.',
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
    const adoptButtonStyle = {
      ...buttonBase,
      boxSizing: 'border-box',
      minHeight: '32px',
      padding: '0 14px',
      fontSize: '13px',
      fontWeight: 600,
      borderRadius: '8px',
      borderColor: 'var(--dsw-alias-button-primary-fill)',
      background: 'var(--dsw-alias-button-primary-fill)',
      color: 'var(--dsw-alias-label-primary-foreground)',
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
    const noticeStyle = {
      marginBottom: '12px',
      padding: '8px 10px',
      border: '1px solid var(--dsw-alias-border-l2)',
      borderRadius: '8px',
      background: 'var(--dsw-alias-card-fill)',
      color: 'var(--dsw-alias-label-secondary)',
      fontSize: '12px',
      lineHeight: '1.5',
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
    const decisionCardStyle = {
      border: '1px solid var(--dsw-alias-border-l2)',
      borderRadius: '12px',
      padding: '14px',
      background: 'var(--dsw-alias-bg-base)',
    }
    const decisionCardHeaderStyle = {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: '8px',
      marginBottom: '10px',
    }
    const decisionCardLabelStyle = {
      fontSize: '11px',
      fontWeight: 600,
      lineHeight: '1.4',
      color: 'var(--dsw-alias-label-secondary)',
    }
    const decisionDividerStyle = {
      height: '1px',
      margin: '12px 0',
      background: 'var(--dsw-alias-border-l2)',
    }
    const decisionSummaryButtonStyle = {
      appearance: 'none',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'stretch',
      gap: '8px',
      boxSizing: 'border-box',
      width: '100%',
      margin: 0,
      padding: 0,
      border: 0,
      background: 'transparent',
      color: 'inherit',
      fontFamily: 'inherit',
      fontSize: 'inherit',
      lineHeight: 'inherit',
      textAlign: 'left',
      cursor: 'pointer',
    }
    const decisionSummaryHeaderStyle = {
      ...decisionCardHeaderStyle,
      marginBottom: 0,
    }
    const decisionSummaryTextStyle = {
      display: 'block',
      color: 'var(--dsw-alias-label-secondary)',
      fontSize: '12px',
      lineHeight: '1.55',
      whiteSpace: 'pre-wrap',
      wordBreak: 'break-word',
    }
    const decisionChevronStyle = {
      color: 'var(--dsw-alias-label-tertiary)',
      fontSize: '12px',
      lineHeight: '1',
    }
    const decisionToggleHintStyle = {
      display: 'inline-flex',
      alignItems: 'center',
      flexShrink: 0,
      gap: '4px',
      color: 'var(--dsw-alias-label-secondary)',
      fontSize: '11px',
      lineHeight: '1.4',
      whiteSpace: 'nowrap',
    }
    const decisionExpandedStyle = {
      marginTop: '10px',
    }
    const markdownBodyStyle = {
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      fontSize: '13px',
      lineHeight: '1.6',
      color: 'var(--dsw-alias-label-primary)',
      whiteSpace: 'normal',
      wordBreak: 'break-word',
    }
    const markdownInlineCodeStyle = {
      padding: '1px 4px',
      borderRadius: '4px',
      border: '1px solid var(--dsw-alias-border-l1)',
      background: 'var(--dsw-alias-card-fill)',
      fontFamily: 'var(--dsw-font-markdown-code-font-family, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace)',
      fontSize: '12px',
      lineHeight: '1.5',
    }
    const markdownBlockCodeStyle = {
      margin: 0,
      padding: '10px 12px',
      overflowX: 'auto',
      whiteSpace: 'pre',
      border: '1px solid var(--dsw-alias-border-l1)',
      borderRadius: '8px',
      background: 'var(--dsw-alias-card-fill)',
      fontFamily: 'var(--dsw-font-markdown-code-font-family, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace)',
      fontSize: '12px',
      lineHeight: '1.55',
    }
    const markdownLinkStyle = {
      color: 'var(--dsw-alias-link)',
      textDecoration: 'underline',
      textUnderlineOffset: '2px',
      wordBreak: 'break-word',
    }
    const markdownHeadingSizes = ['16px', '15px', '14px', '14px', '13px', '13px']

    function Button({ children, onClick, style, disabled = false, ariaDisabled = false, title, ariaLabel, ariaDescription, type = 'button', dataActionOngoing = false }) {
      const inactive = disabled || ariaDisabled
      return h('button', {
        type,
        onClick,
        disabled,
        'aria-disabled': ariaDisabled ? 'true' : undefined,
        'aria-description': ariaDescription,
        title,
        'aria-label': ariaLabel ?? (typeof children === 'string' ? children : undefined),
        'data-action-ongoing': dataActionOngoing ? '' : undefined,
        style: { ...(style ?? buttonBase), opacity: inactive ? 0.55 : 1, cursor: disabled ? 'default' : 'pointer' },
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

    function isListedManagerRow(state, row, currentSessionId) {
      if (!row || row.origin === 'subagent') return false
      if (row.blank !== true) return true
      if (currentSessionId !== undefined && row.id === currentSessionId) return true
      const view = viewFor(state, row)
      return view.decisions.length > 0 || view.handoffs.length > 0
    }

    function retainedMainSession(state) {
      if (!state || !state.byId) return undefined
      let current
      for (const row of Object.values(state.byId)) {
        if (row && row.retainedBy && (row.retainedBy.mainView ?? 0) > 0) {
          current = row
          break
        }
      }
      const seen = new Set()
      while (current && (current.origin === 'side' || current.origin === 'subagent')
        && typeof current.parentId === 'string' && !seen.has(current.id)) {
        seen.add(current.id)
        const parent = state.byId[current.parentId]
        if (!parent) break
        current = parent
      }
      return current
    }

    function hasHiddenArchivedInMembers(state, memberIds, archivedIds, currentSessionId) {
      if (!state || !state.byId || !(memberIds instanceof Set) || !Array.isArray(state.ids)) return false
      const archived = archivedIds instanceof Set ? archivedIds : new Set(Array.isArray(archivedIds) ? archivedIds : [])
      for (const id of state.ids) {
        const row = state.byId[id]
        if (row && isListedManagerRow(state, row, currentSessionId) && memberIds.has(row.id) && archived.has(row.id)) return true
      }
      return false
    }

    function workspaceName(workspace, t) {
      if (!workspace) return t('ungrouped')
      const title = typeof workspace.title === 'string' ? workspace.title.trim() : ''
      if (title !== '') return title
      const path = typeof workspace.path === 'string' ? workspace.path.replace(/[\\/]+$/, '') : ''
      if (path !== '') {
        const tail = path.split(/[\\/]/).pop()
        if (tail) return tail
        return path
      }
      return t('ungrouped')
    }

    function groupSessions(state, archivedIds, memberIds, archivedFilter, currentSessionId) {
      if (!state || !Array.isArray(state.ids)) return []
      const archived = archivedIds instanceof Set ? archivedIds : new Set(Array.isArray(archivedIds) ? archivedIds : [])
      const scoped = memberIds instanceof Set ? memberIds : new Set()
      const filter = archivedFilter === 'show' || archivedFilter === 'only' ? archivedFilter : 'default'
      const rows = []
      for (const id of state.ids) {
        const row = state.byId ? state.byId[id] : undefined
        if (!isListedManagerRow(state, row, currentSessionId) || !scoped.has(row.id)) continue
        if (filter === 'only' && !archived.has(row.id)) continue
        if (filter === 'default' && archived.has(row.id)) continue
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

    function formatLocalDateTime(date) {
      const pad = value => String(value).padStart(2, '0')
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
    }

    function utf8ByteLength(value) {
      let bytes = 0
      for (const character of value) {
        const code = character.codePointAt(0) ?? 0
        bytes += code <= 0x7f ? 1 : code <= 0x7ff ? 2 : code <= 0xffff ? 3 : 4
      }
      return bytes
    }

    function branchTitleFromDirection(direction, fallback, date = new Date()) {
      const topic = typeof direction === 'string' ? direction.trim() : ''
      return `${topic === '' ? fallback : topic} · ${formatLocalDateTime(date)}`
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

    function contentTextFromBlocks(blocks) {
      if (!Array.isArray(blocks)) return ''
      const parts = []
      for (const block of blocks) {
        if (block && block.type === 'text' && typeof block.text === 'string' && block.text.trim() !== '') {
          parts.push(block.text.trim())
        }
      }
      return parts.join('\n')
    }

    function userMessageText(snapshot, messageId) {
      if (!snapshot || typeof messageId !== 'string' || messageId === '') return ''
      const read = (node) => {
        if (!node || typeof node !== 'object') return ''
        const data = node.data && typeof node.data === 'object' ? node.data : node
        if (data.messageId !== messageId) return ''
        return contentTextFromBlocks(data.content)
      }
      try {
        if (snapshot.nodes && typeof snapshot.nodes.values === 'function') {
          for (const node of snapshot.nodes.values()) {
            const text = read(node)
            if (text !== '') return text
          }
        }
      } catch {
        // The preview is optional; the Host reads the durable message on submit.
      }
      if (snapshot.legacy && Array.isArray(snapshot.legacy.nodes)) {
        for (const node of snapshot.legacy.nodes) {
          const text = read(node)
          if (text !== '') return text
        }
      }
      return ''
    }

    function normalizeMarkdownSource(source) {
      return String(source ?? '').replace(/\r\n?/g, '\n')
    }

    function countLeadingColumns(line) {
      let columns = 0
      for (const character of line) {
        if (character === ' ') columns += 1
        else if (character === '\t') columns += 4 - (columns % 4)
        else break
      }
      return columns
    }

    function stripLeadingColumns(line, columns) {
      let removed = 0
      let index = 0
      while (index < line.length && removed < columns) {
        const character = line[index]
        if (character === ' ') {
          removed += 1
          index += 1
        } else if (character === '\t') {
          const width = 4 - (removed % 4)
          if (removed + width > columns) break
          removed += width
          index += 1
        } else {
          break
        }
      }
      return line.slice(index)
    }

    function isMarkdownBlankLine(line) {
      return /^\s*$/.test(line)
    }

    function backtickRunAt(source, index) {
      let end = index
      while (end < source.length && source[end] === '`') end += 1
      return end - index
    }

    function findClosingBackticks(source, start, runLength) {
      let index = start
      while (index < source.length) {
        const found = source.indexOf('`', index)
        if (found < 0) return -1
        const run = backtickRunAt(source, found)
        if (run === runLength) return found
        index = found + run
      }
      return -1
    }

    function isMarkdownEscapableChar(character) {
      return /[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]/.test(character)
    }

    function isMarkdownWordChar(character) {
      return typeof character === 'string' && /[A-Za-z0-9_]/.test(character)
    }

    function markdownFenceStart(line) {
      const match = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line)
      if (!match) return null
      const marker = match[1]
      if (marker[0] === '`' && match[2].includes('`')) return null
      const info = match[2].trim()
      return {
        character: marker[0],
        length: marker.length,
        lang: info === '' ? '' : info.split(/\s+/)[0],
      }
    }

    function markdownFenceIsClosing(line, fence) {
      const pattern = new RegExp('^ {0,3}' + fence.character + '{' + fence.length + ',}[ \\t]*$')
      return pattern.test(line)
    }

    function markdownHeadingMatch(line) {
      const match = /^ {0,3}(#{1,6})(?:[ \t]+(.*))?$/.exec(line)
      if (!match) return null
      return {
        depth: match[1].length,
        text: (match[2] ?? '').replace(/[ \t]+#+[ \t]*$/, ''),
      }
    }

    function isMarkdownHorizontalRule(line) {
      return /^ {0,3}(?:(?:\*[ \t]*){3,}|(?:-[ \t]*){3,}|(?:_[ \t]*){3,})$/.test(line)
    }

    function markdownBlockquoteContent(line) {
      const match = /^ {0,3}> ?(.*)$/.exec(line)
      return match ? match[1] : null
    }

    function markdownListItemMatch(line) {
      const match = /^([ ]{0,3})([*+-]|\d{1,9}[.)])([ \t]+)(.*)$/.exec(line)
      if (!match) return null
      const ordered = /^\d/.test(match[2])
      return {
        indent: match[1].length,
        marker: match[2],
        ordered,
        start: ordered ? Number.parseInt(match[2], 10) : 1,
        content: match[4],
        contentIndent: match[1].length + match[2].length + 1,
      }
    }

    function splitMarkdownTableRow(line) {
      if (!line.includes('|')) return null
      const trimmed = line.trim()
      if (trimmed === '') return null
      const cells = []
      let current = ''
      for (let index = 0; index < trimmed.length; index += 1) {
        const character = trimmed[index]
        if (character === '\\' && trimmed[index + 1] === '|') {
          current += '\\|'
          index += 1
          continue
        }
        if (character === '|') {
          cells.push(current)
          current = ''
          continue
        }
        current += character
      }
      cells.push(current)
      if (trimmed.startsWith('|')) cells.shift()
      let trailingBackslashes = 0
      for (let index = trimmed.length - 2; index >= 0 && trimmed[index] === '\\'; index -= 1) {
        trailingBackslashes += 1
      }
      if (trimmed.endsWith('|') && trailingBackslashes % 2 === 0) cells.pop()
      return cells.map(cell => cell.trim())
    }

    function markdownTableDelimiterCells(line) {
      const cells = splitMarkdownTableRow(line)
      if (!cells || cells.length === 0) return null
      const alignment = []
      for (const cell of cells) {
        if (!/^:?-+:?$/.test(cell)) return null
        if (cell.startsWith(':') && cell.endsWith(':')) alignment.push('center')
        else if (cell.endsWith(':')) alignment.push('right')
        else if (cell.startsWith(':')) alignment.push('left')
        else alignment.push(undefined)
      }
      return alignment
    }

    function markdownTableStart(lines, index) {
      if (index + 1 >= lines.length) return null
      const header = splitMarkdownTableRow(lines[index])
      const alignment = markdownTableDelimiterCells(lines[index + 1])
      if (!header || header.length === 0 || !alignment || alignment.length !== header.length) return null
      return { header, alignment }
    }

    function findMatchingMarkdownDelimiter(source, openIndex, openChar, closeChar) {
      let depth = 0
      let index = openIndex
      while (index < source.length) {
        const character = source[index]
        if (character === '\\') {
          index += 2
          continue
        }
        if (character === '`') {
          const run = backtickRunAt(source, index)
          const close = findClosingBackticks(source, index + run, run)
          if (close >= 0) {
            index = close + run
            continue
          }
          index += run
          continue
        }
        if (character === openChar) depth += 1
        else if (character === closeChar) {
          depth -= 1
          if (depth === 0) return index
        }
        index += 1
      }
      return -1
    }

    function findClosingMarkdownMarker(source, start, marker) {
      const single = marker.length === 1
      const markerChar = marker[0]
      let index = start
      while (index < source.length) {
        const character = source[index]
        if (character === '\\') {
          index += 2
          continue
        }
        if (character === '`') {
          const run = backtickRunAt(source, index)
          const close = findClosingBackticks(source, index + run, run)
          if (close >= 0) {
            index = close + run
            continue
          }
          index += run
          continue
        }
        if (source.startsWith(marker, index)) {
          if (single) {
            if (source[index - 1] === markerChar || source[index + 1] === markerChar) {
              index += 1
              continue
            }
            if (markerChar === '_'
              && isMarkdownWordChar(source[index - 1])
              && isMarkdownWordChar(source[index + 1])) {
              index += 1
              continue
            }
          } else if (markerChar === '_') {
            if (isMarkdownWordChar(source[index - 1])
              && isMarkdownWordChar(source[index + marker.length])) {
              index += marker.length
              continue
            }
          }
          return index
        }
        index += 1
      }
      return -1
    }

    function parseMarkdownDestination(destination) {
      const value = destination.trim()
      if (value === '') return ''
      if (value.startsWith('<')) {
        const close = value.indexOf('>')
        return close > 0 ? value.slice(1, close).trim() : ''
      }
      for (let index = 0; index < value.length; index += 1) {
        if (value[index] === '\\') {
          index += 1
          continue
        }
        if (/\s/.test(value[index])) return value.slice(0, index).trim()
      }
      return value
    }

    function parseMarkdownLinkAt(source, start) {
      if (source[start] !== '[') return null
      const close = findMatchingMarkdownDelimiter(source, start, '[', ']')
      if (close < 0 || source[close + 1] !== '(') return null
      const closeParen = findMatchingMarkdownDelimiter(source, close + 1, '(', ')')
      if (closeParen < 0) return null
      return {
        label: source.slice(start + 1, close),
        url: parseMarkdownDestination(source.slice(close + 2, closeParen)),
        end: closeParen + 1,
      }
    }

    function safeMarkdownUrl(url) {
      const value = typeof url === 'string' ? url.trim() : ''
      if (value === '' || /[\u0000-\u001f\u007f]/.test(value)) return ''
      return /^(https?:|mailto:)/i.test(value) ? value : ''
    }

    function parseInlineMarkdown(source, options = {}) {
      const text = typeof source === 'string' ? source : ''
      const allowLinks = options.allowLinks !== false
      const nodes = []
      let buffer = ''
      let index = 0
      const flush = () => {
        if (buffer !== '') {
          nodes.push({ type: 'text', value: buffer })
          buffer = ''
        }
      }
      while (index < text.length) {
        const character = text[index]
        if (character === '\\' && index + 1 < text.length) {
          const next = text[index + 1]
          if (next === '\n') {
            flush()
            nodes.push({ type: 'hardBreak' })
            index += 2
            continue
          }
          if (isMarkdownEscapableChar(next)) {
            buffer += next
            index += 2
            continue
          }
        }
        if (character === '`') {
          const run = backtickRunAt(text, index)
          const close = findClosingBackticks(text, index + run, run)
          if (close >= 0) {
            flush()
            let value = text.slice(index + run, close).replace(/\n/g, ' ')
            if (value.length >= 2 && value.startsWith(' ') && value.endsWith(' ') && value.trim() !== '') {
              value = value.slice(1, -1)
            }
            nodes.push({ type: 'code', value })
            index = close + run
            continue
          }
          buffer += text.slice(index, index + run)
          index += run
          continue
        }
        if (character === '\n') {
          if (/ {2,}$/.test(buffer)) {
            buffer = buffer.replace(/ {2,}$/, '')
            flush()
            nodes.push({ type: 'hardBreak' })
          } else {
            flush()
            nodes.push({ type: 'softBreak' })
          }
          index += 1
          continue
        }
        if (character === '!' && text[index + 1] === '[') {
          const link = parseMarkdownLinkAt(text, index + 1)
          if (link) {
            flush()
            nodes.push({ type: 'image', alt: link.label, url: link.url })
            index = link.end
            continue
          }
        }
        if (character === '[' && allowLinks) {
          const link = parseMarkdownLinkAt(text, index)
          if (link) {
            flush()
            nodes.push({
              type: 'link',
              url: link.url,
              children: parseInlineMarkdown(link.label, { allowLinks: false }),
            })
            index = link.end
            continue
          }
        }
        if (character === '<') {
          const match = /^<((?:https?:\/\/|mailto:)[^\s<>]+)>/i.exec(text.slice(index))
          if (match) {
            flush()
            nodes.push({
              type: 'link',
              url: match[1],
              children: [{ type: 'text', value: match[1] }],
            })
            index += match[0].length
            continue
          }
        }
        if (character === '~' && text[index + 1] === '~') {
          const close = findClosingMarkdownMarker(text, index + 2, '~~')
          if (close >= 0) {
            flush()
            nodes.push({
              type: 'strike',
              children: parseInlineMarkdown(text.slice(index + 2, close), { allowLinks }),
            })
            index = close + 2
            continue
          }
          buffer += '~~'
          index += 2
          continue
        }
        if (character === '*' || character === '_') {
          let run = 1
          while (run < 3 && text[index + run] === character) run += 1
          const marker = character.repeat(run)
          const openerBlocked = character === '_'
            && isMarkdownWordChar(text[index - 1])
            && isMarkdownWordChar(text[index + run])
          if (!openerBlocked) {
            const close = findClosingMarkdownMarker(text, index + run, marker)
            if (close >= 0) {
              flush()
              const children = parseInlineMarkdown(text.slice(index + run, close), { allowLinks })
              if (run === 3) {
                nodes.push({ type: 'strong', children: [{ type: 'emphasis', children }] })
              } else {
                nodes.push({ type: run === 2 ? 'strong' : 'emphasis', children })
              }
              index = close + run
              continue
            }
          }
          buffer += marker
          index += run
          continue
        }
        buffer += character
        index += 1
      }
      flush()
      return nodes
    }

    function markdownLineStartsBlock(lines, index) {
      const line = lines[index]
      return Boolean(
        markdownFenceStart(line)
        || markdownHeadingMatch(line)
        || isMarkdownHorizontalRule(line)
        || markdownBlockquoteContent(line) !== null
        || markdownListItemMatch(line)
        || markdownTableStart(lines, index),
      )
    }

    function parseMarkdownListBlock(lines, startIndex) {
      const first = markdownListItemMatch(lines[startIndex])
      if (!first) {
        return {
          block: { type: 'list', ordered: false, start: 1, items: [] },
          next: startIndex + 1,
        }
      }
      const baseIndent = first.indent
      const ordered = first.ordered
      const start = first.start
      const items = []
      let index = startIndex
      let current = null
      let contentIndent = 0
      const finishItem = () => {
        if (current === null) return
        while (current.length > 0 && isMarkdownBlankLine(current[current.length - 1])) current.pop()
        items.push(parseMarkdownBlocksFromLines(current))
        current = null
      }
      while (index < lines.length) {
        const line = lines[index]
        const marker = markdownListItemMatch(line)
        if (marker) {
          if (marker.indent === baseIndent) {
            if (marker.ordered !== ordered) break
            finishItem()
            current = [marker.content]
            contentIndent = marker.contentIndent
            index += 1
            continue
          }
          if (marker.indent > baseIndent) {
            if (current === null) break
            current.push(stripLeadingColumns(line, contentIndent))
            index += 1
            continue
          }
          break
        }
        if (isMarkdownBlankLine(line)) {
          let lookahead = index
          while (lookahead < lines.length && isMarkdownBlankLine(lines[lookahead])) lookahead += 1
          if (lookahead >= lines.length) break
          const next = lines[lookahead]
          const nextMarker = markdownListItemMatch(next)
          if (nextMarker && nextMarker.indent >= baseIndent) {
            if (current === null) break
            for (let blank = index; blank < lookahead; blank += 1) current.push('')
            index = lookahead
            continue
          }
          if (countLeadingColumns(next) > baseIndent) {
            if (current === null) break
            for (let blank = index; blank < lookahead; blank += 1) current.push('')
            index = lookahead
            continue
          }
          break
        }
        if (current !== null && countLeadingColumns(line) > baseIndent) {
          current.push(stripLeadingColumns(line, contentIndent))
          index += 1
          continue
        }
        break
      }
      finishItem()
      return {
        block: { type: 'list', ordered, start, items },
        next: index,
      }
    }

    function parseMarkdownBlocksFromLines(lines) {
      const blocks = []
      let index = 0
      while (index < lines.length) {
        const line = lines[index]
        if (isMarkdownBlankLine(line)) {
          index += 1
          continue
        }
        const fence = markdownFenceStart(line)
        if (fence) {
          const content = []
          index += 1
          while (index < lines.length) {
            if (markdownFenceIsClosing(lines[index], fence)) {
              index += 1
              break
            }
            content.push(lines[index])
            index += 1
          }
          blocks.push({ type: 'code', lang: fence.lang, value: content.join('\n') })
          continue
        }
        const heading = markdownHeadingMatch(line)
        if (heading) {
          blocks.push({
            type: 'heading',
            depth: heading.depth,
            children: parseInlineMarkdown(heading.text),
          })
          index += 1
          continue
        }
        if (isMarkdownHorizontalRule(line)) {
          blocks.push({ type: 'hr' })
          index += 1
          continue
        }
        if (markdownBlockquoteContent(line) !== null) {
          const quoteLines = []
          while (index < lines.length) {
            const content = markdownBlockquoteContent(lines[index])
            if (content === null) break
            quoteLines.push(content)
            index += 1
          }
          blocks.push({
            type: 'blockquote',
            children: parseMarkdownBlocksFromLines(quoteLines),
          })
          continue
        }
        if (markdownListItemMatch(line)) {
          const list = parseMarkdownListBlock(lines, index)
          blocks.push(list.block)
          index = list.next
          continue
        }
        const tableStart = markdownTableStart(lines, index)
        if (tableStart) {
          const rows = []
          let rowIndex = index + 2
          while (rowIndex < lines.length) {
            const rowLine = lines[rowIndex]
            if (isMarkdownBlankLine(rowLine) || !rowLine.includes('|')) break
            const cells = splitMarkdownTableRow(rowLine)
            if (!cells) break
            rows.push(cells)
            rowIndex += 1
          }
          blocks.push({
            type: 'table',
            align: tableStart.alignment,
            header: tableStart.header.map(cell => parseInlineMarkdown(cell)),
            rows: rows.map((cells) => {
              const normalized = []
              for (let column = 0; column < tableStart.header.length; column += 1) {
                normalized.push(parseInlineMarkdown(cells[column] ?? ''))
              }
              return normalized
            }),
          })
          index = rowIndex
          continue
        }
        const paragraphLines = [line]
        index += 1
        while (index < lines.length) {
          const next = lines[index]
          if (isMarkdownBlankLine(next)) break
          if (markdownLineStartsBlock(lines, index)) break
          paragraphLines.push(next)
          index += 1
        }
        blocks.push({
          type: 'paragraph',
          children: parseInlineMarkdown(paragraphLines.join('\n')),
        })
      }
      return blocks
    }

    function parseMarkdownBlocks(source) {
      return parseMarkdownBlocksFromLines(normalizeMarkdownSource(source).split('\n'))
    }

    function markdownInlineText(nodes, options = {}) {
      let result = ''
      for (const node of nodes) {
        switch (node.type) {
          case 'text':
          case 'code':
            result += node.value
            break
          case 'strong':
          case 'emphasis':
          case 'strike':
            result += markdownInlineText(node.children, options)
            break
          case 'link': {
            const label = markdownInlineText(node.children, options)
            const url = options.includeLinkUrls === true ? safeMarkdownUrl(node.url) : ''
            if (url === '' || url === label) result += label
            else result += label === '' ? url : `${label} (${url})`
            break
          }
          case 'image': {
            const alt = node.alt || ''
            const url = options.includeLinkUrls === true ? safeMarkdownUrl(node.url) : ''
            if (url !== '' && /^https?:\/\//i.test(url)) {
              result += alt === '' ? url : (alt === url ? alt : `${alt} (${url})`)
            } else {
              result += alt
            }
            break
          }
          case 'softBreak':
            result += ' '
            break
          case 'hardBreak':
            result += '\n'
            break
          default:
            break
        }
      }
      return result
    }

    function markdownBlocksText(blocks, options = {}) {
      const parts = []
      for (const block of blocks) {
        switch (block.type) {
          case 'paragraph':
          case 'heading':
            parts.push(markdownInlineText(block.children, options))
            break
          case 'code':
            parts.push(block.value)
            break
          case 'blockquote': {
            const value = markdownBlocksText(block.children, options)
            if (value !== '') parts.push(value)
            break
          }
          case 'list': {
            const items = block.items
              .map((item, itemIndex) => {
                const value = markdownBlocksText(item, options)
                if (options.includeListMarkers !== true) return value
                const start = block.start ?? 1
                const marker = block.ordered ? `${start + itemIndex}. ` : '• '
                if (value === '') return marker.trimEnd()
                const lines = value.split('\n')
                const continuation = lines.length > 1
                  ? `\n${lines.slice(1).map(line => `  ${line}`).join('\n')}`
                  : ''
                return `${marker}${lines[0]}${continuation}`
              })
              .filter(value => value !== '')
            if (items.length > 0) parts.push(items.join('\n'))
            break
          }
          case 'table': {
            const rows = [block.header, ...block.rows]
              .map(row => row.map(cell => markdownInlineText(cell, options)).join(' '))
            if (rows.length > 0) parts.push(rows.join('\n'))
            break
          }
          default:
            break
        }
      }
      return parts.filter(part => part !== '').join(options.preserveBlockBreaks === true ? '\n\n' : '\n')
    }

    function markdownPlainText(source) {
      return markdownBlocksText(parseMarkdownBlocks(source))
    }

    function markdownNotePlainText(source) {
      return markdownBlocksText(parseMarkdownBlocks(source), {
        includeListMarkers: true,
        includeLinkUrls: true,
        preserveBlockBreaks: true,
      })
    }

    let markdownGraphemeSegmenter
    function splitMarkdownGraphemes(text) {
      if (markdownGraphemeSegmenter === undefined) {
        markdownGraphemeSegmenter = typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function'
          ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
          : null
      }
      if (markdownGraphemeSegmenter === null) return Array.from(text)
      return Array.from(markdownGraphemeSegmenter.segment(text), part => part.segment)
    }

    function truncateMarkdownSummary(text, limit) {
      const characters = splitMarkdownGraphemes(text)
      if (characters.length <= limit) return text
      return `${characters.slice(0, limit).join('')}…`
    }

    function decisionSummary(decision) {
      const note = typeof decision.note === 'string' ? decision.note.trim() : ''
      if (note !== '') {
        const plain = markdownNotePlainText(note).trim()
        return { hasNote: true, text: plain === '' ? note : plain }
      }
      const raw = typeof decision.text === 'string' ? decision.text : ''
      const plain = markdownPlainText(raw).replace(/\s+/g, ' ').trim()
      const fallback = raw.replace(/\s+/g, ' ').trim()
      return {
        hasNote: false,
        text: truncateMarkdownSummary(plain === '' ? fallback : plain, 50),
      }
    }

    function decisionTypesForMessage(view, messageId) {
      const types = { action: false, mark: false }
      if (!view || !Array.isArray(view.decisions) || typeof messageId !== 'string' || messageId === '') {
        return types
      }
      for (const decision of view.decisions) {
        if (!decision || decision.originMessageId !== messageId) continue
        if (decision.decisionType === 'mark') types.mark = true
        else types.action = true
      }
      return types
    }

    function decisionAddedLabel(types, t) {
      if (types.action && types.mark) return t('decisionAdded')
      if (types.action) return t('decisionAddedAction')
      if (types.mark) return t('decisionAddedMark')
      return ''
    }

    function renderMarkdownInline(nodes, keyPrefix, options = {}) {
      return nodes.map((node, index) => {
        const key = `${keyPrefix}-${index}`
        if (node.type === 'text') return node.value
        if (node.type === 'code') {
          return h('code', { key, style: markdownInlineCodeStyle }, node.value)
        }
        if (node.type === 'strong') {
          return h('strong', { key, style: { fontWeight: 600 } }, renderMarkdownInline(node.children, key, options))
        }
        if (node.type === 'emphasis') {
          return h('em', { key }, renderMarkdownInline(node.children, key, options))
        }
        if (node.type === 'strike') {
          return h('s', { key, style: { textDecoration: 'line-through' } }, renderMarkdownInline(node.children, key, options))
        }
        if (node.type === 'softBreak') return ' '
        if (node.type === 'hardBreak') return h('br', { key })
        if (node.type === 'image') {
          const url = safeMarkdownUrl(node.url)
          if (url !== '' && /^https?:\/\//i.test(url)) {
            if (options.insideLink === true) return node.alt || url
            return h('a', {
              key,
              href: url,
              target: '_blank',
              rel: 'noreferrer noopener',
              title: url,
              style: markdownLinkStyle,
            }, node.alt || url)
          }
          return node.alt || ''
        }
        if (node.type === 'link') {
          const url = safeMarkdownUrl(node.url)
          const children = renderMarkdownInline(node.children, key, { insideLink: true })
          if (url === '') return h('span', { key }, children)
          return h('a', {
            key,
            href: url,
            target: '_blank',
            rel: 'noreferrer noopener',
            title: url,
            style: markdownLinkStyle,
          }, children)
        }
        return null
      }).filter(item => item !== null)
    }

    function renderMarkdownBlocks(blocks, keyPrefix) {
      return blocks.map((block, index) => {
        const key = `${keyPrefix}-${index}`
        if (block.type === 'paragraph') {
          return h('p', { key, style: { margin: 0 } }, renderMarkdownInline(block.children, key))
        }
        if (block.type === 'heading') {
          return h('div', {
            key,
            role: 'heading',
            'aria-level': block.depth,
            style: {
              fontSize: markdownHeadingSizes[block.depth - 1] ?? '13px',
              fontWeight: 600,
              lineHeight: '1.4',
              color: 'var(--dsw-alias-label-primary)',
            },
          }, renderMarkdownInline(block.children, key))
        }
        if (block.type === 'code') {
          return h('pre', { key, style: markdownBlockCodeStyle }, h('code', null, block.value))
        }
        if (block.type === 'blockquote') {
          return h('div', {
            key,
            style: {
              paddingLeft: '10px',
              borderLeft: '3px solid var(--dsw-alias-border-l2)',
              color: 'var(--dsw-alias-label-secondary)',
            },
          }, h('div', {
            style: { display: 'flex', flexDirection: 'column', gap: '6px' },
          }, renderMarkdownBlocks(block.children, `${key}-quote`)))
        }
        if (block.type === 'list') {
          const listTag = block.ordered ? 'ol' : 'ul'
          return h(listTag, {
            key,
            start: block.ordered && block.start !== 1 ? block.start : undefined,
            style: {
              margin: 0,
              paddingLeft: '22px',
              listStylePosition: 'outside',
              listStyleType: block.ordered ? 'decimal' : 'disc',
            },
          }, block.items.map((itemBlocks, itemIndex) => h('li', {
            key: `${key}-item-${itemIndex}`,
            style: { marginTop: itemIndex === 0 ? 0 : '4px' },
          }, h('div', {
            style: { display: 'flex', flexDirection: 'column', gap: '4px' },
          }, renderMarkdownBlocks(itemBlocks, `${key}-item-${itemIndex}`)))))
        }
        if (block.type === 'table') {
          const renderRow = (cells, isHeader, rowKey) => h('tr', { key: rowKey },
            cells.map((cell, column) => h(isHeader ? 'th' : 'td', {
              key: `${rowKey}-cell-${column}`,
              style: {
                padding: '6px 9px',
                border: '1px solid var(--dsw-alias-border-l2)',
                textAlign: block.align[column] || 'left',
                verticalAlign: 'top',
                fontWeight: isHeader ? 600 : 400,
                background: isHeader ? 'var(--dsw-alias-card-fill)' : undefined,
              },
            }, renderMarkdownInline(cell, `${rowKey}-cell-${column}`))))
          return h('div', { key, style: { overflowX: 'auto' } },
            h('table', {
              style: {
                borderCollapse: 'collapse',
                borderSpacing: 0,
                width: '100%',
                fontSize: '12px',
                lineHeight: '1.5',
              },
            },
            h('thead', null, renderRow(block.header, true, `${key}-head`)),
            h('tbody', null, block.rows.map((cells, rowIndex) => renderRow(cells, false, `${key}-row-${rowIndex}`)))))
        }
        if (block.type === 'hr') {
          return h('div', {
            key,
            role: 'separator',
            style: { height: '1px', background: 'var(--dsw-alias-border-l2)' },
          })
        }
        return null
      }).filter(item => item !== null)
    }

    function renderMarkdown(source) {
      const blocks = parseMarkdownBlocks(source)
      if (blocks.length === 0) return null
      return h('div', { style: markdownBodyStyle }, renderMarkdownBlocks(blocks, 'markdown'))
    }

    function SessionDetails({ row, view, isSide, parentId, parentTitle, parentArchived = false, projection, cm, t }) {
      const [draft, setDraft] = React.useState('')
      const [busy, setBusy] = React.useState(false)
      const [error, setError] = React.useState('')
      const [adoptingId, setAdoptingId] = React.useState(null)
      const [adoptedIds, setAdoptedIds] = React.useState({})
      const [adoptNotice, setAdoptNotice] = React.useState('')
      const [openDecisions, setOpenDecisions] = React.useState({})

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

      function toggleDecision(id) {
        setOpenDecisions(current => ({ ...current, [id]: !current[id] }))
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
            : h('div', { style: { display: 'flex', flexDirection: 'column', gap: '20px' } },
              decisions.map((decision, index) => {
                const expanded = openDecisions[decision.id] === true
                const summary = decisionSummary(decision)
                return h('div', {
                  key: decision.id,
                  style: decisionCardStyle,
                },
                h('button', {
                  type: 'button',
                  onClick: () => toggleDecision(decision.id),
                  'aria-expanded': expanded ? 'true' : 'false',
                  style: decisionSummaryButtonStyle,
                },
                h('span', { style: decisionSummaryHeaderStyle },
                  h('span', { style: { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px', minWidth: 0 } },
                    h('span', { style: decisionCardLabelStyle }, `${t('decisionEntryLabel')} #${index + 1}`),
                    h('span', { style: badgeStyle }, decision.decisionType === 'mark' ? t('decisionModeMark') : t('decisionModeAction')),
                  ),
                  h('span', { style: decisionToggleHintStyle },
                    expanded ? t('decisionCollapse') : t('decisionExpand'),
                    h('span', { style: decisionChevronStyle, 'aria-hidden': 'true' }, expanded ? '▾' : '▸'),
                  ),
                ),
                !expanded && summary.text !== ''
                  ? h('span', { style: { display: 'flex', flexDirection: 'column', gap: '4px' } },
                    summary.hasNote
                      ? h('span', { style: decisionCardLabelStyle }, t('decisionNoteLabel'))
                      : null,
                    h('span', { style: decisionSummaryTextStyle }, summary.text),
                  )
                  : null,
                ),
                expanded
                  ? h('div', { style: decisionExpandedStyle },
                    decision.pending
                      ? h('div', {
                        style: { display: 'flex', justifyContent: 'flex-end', marginBottom: '10px' },
                      }, h('span', {
                        style: { ...badgeStyle, color: 'var(--dsw-alias-state-business-primary)' },
                      }, t('decisionPending')))
                      : null,
                    decision.note
                      ? h(React.Fragment, null,
                        h('div', null,
                          h('div', { style: { ...decisionCardLabelStyle, marginBottom: '6px' } }, t('decisionNoteLabel')),
                          renderMarkdown(decision.note),
                        ),
                        h('div', { role: 'separator', style: decisionDividerStyle }),
                      )
                      : null,
                    decision.originMessageId
                      ? h('div', { style: { ...decisionCardLabelStyle, marginBottom: '6px' } },
                        decision.originRole === 'user' ? t('userMessageLabel') : t('answerPreviewLabel'))
                      : null,
                    renderMarkdown(decision.text),
                    isSide && parentId
                      ? h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px', marginTop: '12px', flexWrap: 'wrap' } },
                        adoptedIds[decision.id] === true
                          ? h('span', { style: badgeStyle }, t('adopted'))
                          : parentArchived
                            ? null
                            : h(Button, {
                              onClick: () => adoptDecision(decision),
                              disabled: adoptingId !== null,
                              title: parentTitle ? `${t('adoptHint')} (${parentTitle})` : t('adoptHint'),
                              style: adoptButtonStyle,
                            }, adoptingId === decision.id ? t('adopting') : t('adopt'))
                      )
                      : null,
                  )
                  : null,
                )
              })
            )
      return h('div', { style: { marginTop: '10px', paddingTop: '10px', borderTop: '1px solid var(--dsw-alias-border-l2)' } },
        h('div', { style: { fontSize: '13px', fontWeight: 600, color: 'var(--dsw-alias-label-primary)', marginBottom: '10px' } }, t('decisions')),
        decisionsView,
        isSide && parentId && parentArchived
          ? h('div', { style: { ...metaStyle, marginBottom: '8px' } }, t('adoptParentArchived'))
          : null,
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

    function SessionRow({ row, view, isSide, parentId, parentTitle, parentArchived = false, projection, expanded, onToggle, onOpen, onToggleArchive, archiveBusy = false, archiveWorking = false, cm, t, archived = false }) {
      const running = row.running === true
      return h('div', { style: isSide ? sideRowStyle : rowStyle },
        h('div', { style: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' } },
          h('div', { style: { minWidth: 0, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px' } },
            h('span', { style: { fontSize: '13px', fontWeight: 600, lineHeight: '1.45', overflowWrap: 'anywhere' } }, titleOf(row, t)),
            h('span', { style: badgeStyle }, isSide ? t('side') : t('main')),
            archived ? h('span', { style: badgeStyle, title: t('archivedCannotOpen') }, t('archivedBadge')) : null,
            running ? h('span', { style: { ...badgeStyle, color: 'var(--dsw-alias-state-business-primary)' }, title: t('running') }, t('running')) : null,
            view.handoffs.length > 0 ? h('span', { style: badgeStyle }, t('memoryBadge')) : null,
            view.decisions.length > 0 ? h('span', { style: badgeStyle }, `${view.decisions.length} · ${t('decisions')}`) : null,
          ),
          h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'flex-end', flexWrap: 'wrap', gap: '6px', flexShrink: 0 } },
            h(Button, {
              onClick: () => onOpen(row.id),
              title: archived ? t('archivedCannotOpen') : t('open'),
              ariaDisabled: archived,
              ariaDescription: archived ? t('archivedCannotOpen') : undefined,
              ariaLabel: `${t('open')} — ${titleOf(row, t)}`,
              style: tinyButtonStyle,
            }, t('open')),
            h(Button, {
              onClick: onToggle,
              title: expanded ? t('hideDetails') : t('decisions'),
              ariaLabel: `${expanded ? t('hideDetails') : t('decisions')} — ${titleOf(row, t)}`,
              style: tinyButtonStyle,
            }, expanded ? t('hideDetails') : t('decisions')),
            isSide && typeof onToggleArchive === 'function'
              ? h(Button, {
                onClick: () => onToggleArchive(row),
                disabled: archiveBusy,
                dataActionOngoing: archiveWorking,
                title: t(archived ? 'unarchiveSideTitle' : 'archiveSideTitle'),
                ariaLabel: `${t(archived ? 'unarchiveSide' : 'archiveSide')} — ${titleOf(row, t)}`,
                style: tinyButtonStyle,
              }, archiveWorking
                ? t(archived ? 'unarchivingSide' : 'archivingSide')
                : t(archived ? 'unarchiveSide' : 'archiveSide'))
              : null,
          ),
        ),
        expanded ? h(SessionDetails, { row, view, isSide, parentId, parentTitle, parentArchived, projection, cm, t }) : null,
      )
    }

    function ManagerPage(props) {
      const t = props.t
      const cm = props.cm
      const state = props.useSessions(snapshot => snapshot)
      const workspaces = props.useWorkspaces(snapshot => snapshot)
      const archivedFilter = cm.useWorkspaceArchiveFilter()
      const [expanded, setExpanded] = React.useState({})
      const [refreshing, setRefreshing] = React.useState(false)
      const [error, setError] = React.useState('')
      const [notice, setNotice] = React.useState('')
      const [archiveBusyId, setArchiveBusyId] = React.useState(null)
      const [undoArchive, setUndoArchive] = React.useState(null)
      const archivedSet = React.useMemo(
        () => new Set(workspaces && Array.isArray(workspaces.archivedSessionIds) ? workspaces.archivedSessionIds : []),
        [workspaces],
      )
      const loading = !state || state.phase !== 'ready' || !workspaces || workspaces.phase !== 'ready'
      const currentSessionId = React.useMemo(() => {
        const current = retainedMainSession(state)
        return current ? current.id : undefined
      }, [state])
      const sections = React.useMemo(() => {
        if (loading || !state || !workspaces) return []
        const accounted = new Set()
        const result = []
        for (const workspace of workspaces.items) {
          const memberIds = new Set(Array.isArray(workspace.sessionIds) ? workspace.sessionIds : [])
          for (const id of memberIds) accounted.add(id)
          result.push({
            key: workspace.workspaceId,
            workspace,
            memberIds,
            current: currentSessionId !== undefined && memberIds.has(currentSessionId),
            groups: groupSessions(state, archivedSet, memberIds, archivedFilter, currentSessionId),
          })
        }
        const ungrouped = new Set()
        if (Array.isArray(state.ids)) {
          for (const id of state.ids) {
            if (state.byId[id] && !accounted.has(id)) ungrouped.add(id)
          }
        }
        const ungroupedGroups = groupSessions(state, archivedSet, ungrouped, archivedFilter, currentSessionId)
        if (ungroupedGroups.length > 0
          || (archivedFilter === 'default'
            && hasHiddenArchivedInMembers(state, ungrouped, archivedSet, currentSessionId))) {
          result.push({
            key: '__ungrouped__',
            workspace: undefined,
            memberIds: ungrouped,
            current: currentSessionId !== undefined && ungrouped.has(currentSessionId),
            groups: ungroupedGroups,
          })
        }
        return result
      }, [loading, state, workspaces, archivedSet, archivedFilter, currentSessionId])

      function openRow(id) {
        if (archivedSet.has(id)) {
          setNotice(t('archivedCannotOpen'))
          setUndoArchive(null)
          return
        }
        setNotice('')
        setUndoArchive(null)
        cm.openSession(id)
      }

      async function toggleSideArchive(row) {
        if (archiveBusyId !== null) return
        const archived = archivedSet.has(row.id)
        const title = titleOf(row, t)
        setArchiveBusyId(row.id)
        setError('')
        setNotice('')
        setUndoArchive(null)
        try {
          if (archived) await cm.unarchiveSideSession(row.id)
          else await cm.archiveSideSession(row.id)
          setNotice(`${t(archived ? 'unarchiveSideDone' : 'archiveSideDone')}${title}`)
          if (!archived) setUndoArchive({ id: row.id, title })
        } catch (failure) {
          console.warn('Conversation manager: side-branch archive action failed', failure)
          const code = failure && typeof failure === 'object' && failure.rpcError
            ? failure.rpcError.code
            : undefined
          if (!archived && code === 'workspace/session-active') {
            setError(t('archiveSideActive'))
          } else {
            setError(t(archived ? 'unarchiveSideFailed' : 'archiveSideFailed'))
          }
        } finally {
          setArchiveBusyId(null)
        }
      }

      async function undoLastArchive() {
        if (!undoArchive || archiveBusyId !== null) return
        const target = undoArchive
        setArchiveBusyId(target.id)
        setError('')
        setNotice('')
        setUndoArchive(null)
        try {
          await cm.unarchiveSideSession(target.id)
          setNotice(`${t('unarchiveSideDone')}${target.title}`)
        } catch (failure) {
          console.warn('Conversation manager: unarchive failed', failure)
          setError(t('unarchiveSideFailed'))
        } finally {
          setArchiveBusyId(null)
        }
      }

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
        setNotice('')
        setUndoArchive(null)
        try {
          await cm.refresh()
        } catch (failure) {
          setError(failure instanceof Error ? failure.message : String(failure))
        } finally {
          setRefreshing(false)
        }
      }

      function emptySectionText(section) {
        if (archivedFilter === 'only') return t('emptyArchivedOnly')
        if (archivedFilter === 'default' && hasHiddenArchivedInMembers(state, section.memberIds, archivedSet, currentSessionId)) {
          return t('emptyHiddenArchived')
        }
        return section.workspace ? t('emptyWorkspace') : t('empty')
      }

      function renderGroup(group) {
        const rootParent = group.rootIsSide && typeof group.root.parentId === 'string' && state.byId
          ? state.byId[group.root.parentId]
          : undefined
        const rootParentArchived = group.rootIsSide && typeof group.root.parentId === 'string'
          ? archivedSet.has(group.root.parentId)
          : false
        return h('section', { key: group.root.id },
          h(SessionRow, {
            row: group.root,
            view: viewFor(state, group.root),
            isSide: group.rootIsSide,
            archived: archivedSet.has(group.root.id),
            parentId: group.rootIsSide ? group.root.parentId : undefined,
            parentTitle: rootParent ? titleOf(rootParent, t) : undefined,
            parentArchived: rootParentArchived,
            projection: state.projectionsBySession ? state.projectionsBySession[group.root.id] : undefined,
            expanded: expanded[group.root.id] === true,
            onToggle: () => toggle(group.root.id),
            onOpen: openRow,
            onToggleArchive: group.rootIsSide ? toggleSideArchive : undefined,
            archiveBusy: archiveBusyId !== null,
            archiveWorking: archiveBusyId === group.root.id,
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
              archived: archivedSet.has(child.id),
              parentId: child.parentId,
              parentTitle: parent ? titleOf(parent, t) : undefined,
              parentArchived: archivedSet.has(child.parentId),
              projection: state.projectionsBySession ? state.projectionsBySession[child.id] : undefined,
              expanded: expanded[child.id] === true,
              onToggle: () => toggle(child.id),
              onOpen: openRow,
              onToggleArchive: toggleSideArchive,
              archiveBusy: archiveBusyId !== null,
              archiveWorking: archiveBusyId === child.id,
              cm,
              t,
            })
          }),
        )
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
            h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px', marginTop: '8px' } },
              h('span', { style: badgeStyle }, t('allWorkspaces')),
              h('span', {
                style: badgeStyle,
                title: t('archivedFilterHint'),
              }, archivedFilter === 'only' ? t('archivedViewOnly') : archivedFilter === 'show' ? t('archivedViewShown') : t('archivedViewHidden')),
            ),
          ),
          h(Button, {
            onClick: () => void refresh(),
            disabled: refreshing,
            title: t('refresh'),
            style: mutedButtonStyle,
          }, refreshing ? t('refreshing') : t('refresh')),
        ),
        h('p', { style: { margin: '0 0 18px', color: 'var(--dsw-alias-label-tertiary)', fontSize: '12px', lineHeight: '1.5' } }, t('managerHelp')),
        error ? h('div', { role: 'alert', style: { ...errorStyle, marginBottom: '12px' } }, error) : null,
        notice ? h('div', {
          role: 'status',
          style: { ...noticeStyle, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' },
        },
        h('span', { style: { minWidth: 0 } }, notice),
        undoArchive
          ? h(Button, {
            onClick: () => { void undoLastArchive() },
            disabled: archiveBusyId !== null,
            title: t('undo'),
            style: tinyButtonStyle,
          }, t('undo'))
          : null) : null,
        sections.length === 0
          ? h('div', { style: { border: '1px solid var(--dsw-alias-border-l2)', borderRadius: '12px', padding: '18px', color: 'var(--dsw-alias-label-secondary)', fontSize: '13px' } },
            loading ? t('loading') : t('empty'))
          : sections.map(section => h('section', { key: section.key, style: { marginBottom: '22px' } },
            h('div', {
              style: {
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '8px',
                margin: '16px 0 10px',
                paddingBottom: '8px',
                borderBottom: '1px solid var(--dsw-alias-border-l1)',
              },
            },
            h('h2', { style: { margin: 0, fontSize: '15px', fontWeight: 600, lineHeight: '1.4' } }, workspaceName(section.workspace, t)),
            section.current ? h('span', { style: badgeStyle }, t('current')) : null,
            section.workspace && typeof section.workspace.path === 'string' && section.workspace.path !== ''
              ? h('span', {
                style: { ...metaStyle, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100%' },
                title: section.workspace.path,
              }, section.workspace.path)
              : null,
            ),
            section.groups.length === 0
              ? h('div', {
                style: {
                  border: '1px solid var(--dsw-alias-border-l1)',
                  borderRadius: '12px',
                  padding: '14px',
                  color: 'var(--dsw-alias-label-secondary)',
                  fontSize: '12px',
                },
              }, emptySectionText(section))
              : section.groups.map(renderGroup)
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
      const [policy, setPolicy] = React.useState({ status: 'loading' })
      const [turns, setTurns] = React.useState('')
      const fieldId = React.useId()
      const requestRef = React.useRef(0)
      const inputRef = React.useRef(null)
      const hintId = `${fieldId}-hint`
      const errorId = `${fieldId}-error`

      async function loadPolicy() {
        const requestId = ++requestRef.current
        setPolicy({ status: 'loading' })
        try {
          const next = await cm.getCompactionPolicy(sessionId)
          if (requestId !== requestRef.current) return
          setPolicy({ status: 'ready', supported: next.supported === true, turns: next.turns })
          if (next.supported === true && Number.isSafeInteger(next.turns) && next.turns >= 1) {
            setTurns(String(next.turns))
          }
        } catch {
          if (requestId !== requestRef.current) return
          setPolicy({ status: 'error' })
        }
      }

      React.useEffect(() => {
        void loadPolicy()
        return () => {
          requestRef.current += 1
        }
      }, [cm, sessionId])

      const turnCount = Number(turns)
      const turnsValid = /^\d+$/.test(turns) && Number.isSafeInteger(turnCount) && turnCount >= 1
      const supported = policy.status === 'ready' && policy.supported === true

      async function compact() {
        if (busy || policy.status === 'loading') return
        if (supported && !turnsValid) {
          setError(t('compactRetainTurnsInvalid'))
          return
        }
        setBusy(true)
        setError('')
        try {
          const text = supported
            ? await cm.compact(sessionId, turnCount)
            : await cm.compact(sessionId)
          setBusy(false)
          let parsed
          try {
            parsed = JSON.parse(text)
          } catch {
            parsed = undefined
          }
          const parsedResult = parsed && typeof parsed === 'object' ? parsed : { status: 'unknown', text }
          if (parsedResult.status === 'retained-only') {
            setError(t('compactRetainedOnly'))
            inputRef.current?.focus()
          } else {
            setResult(parsedResult)
          }
        } catch (failure) {
          setBusy(false)
          setError(failure instanceof Error ? failure.message : String(failure))
        }
      }

      const resultView = result === null
        ? null
        : result.status === 'retained-only'
          ? h('div', { style: { fontSize: '13px', lineHeight: '1.55' } }, t('compactRetainedOnly'))
          : result.status === 'empty'
            ? h('div', { style: { fontSize: '13px', lineHeight: '1.55' } }, t('compactNothing'))
            : result.status === 'compacted'
              ? h(React.Fragment, null,
                h('div', { style: { fontSize: '13px', lineHeight: '1.65' } }, `${t('compactedItems')}${result.items ?? 0}`),
                h('div', { style: { fontSize: '13px', lineHeight: '1.65' } }, `${t('compactedTokens')}${result.tokens ?? 0}`),
              )
              : h('div', { style: { fontSize: '13px', lineHeight: '1.55', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' } }, result.text ?? '')

      const policyView = supported
        ? h(React.Fragment, null,
          h('label', { style: labelStyle, htmlFor: fieldId },
            t('compactRetainTurns'),
            h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' } },
              h('input', {
                id: fieldId,
                ref: inputRef,
                type: 'number',
                min: 1,
                step: 1,
                inputMode: 'numeric',
                value: turns,
                placeholder: t('compactRetainTurnsPlaceholder'),
                autoFocus: true,
                onChange: (event) => {
                  setTurns(event.target.value)
                  setError('')
                },
                onKeyDown: (event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    void compact()
                  }
                },
                disabled: busy,
                'aria-invalid': supported && error !== '' && !turnsValid ? true : undefined,
                'aria-describedby': error ? `${hintId} ${errorId}` : hintId,
                style: { ...inputStyle, width: '110px' },
              }),
              h('span', { style: { fontSize: '13px', color: 'var(--dsw-alias-label-secondary)' } },
                t(turnCount === 1 ? 'compactRetainTurnsUnitOne' : 'compactRetainTurnsUnit')),
            ),
          ),
          h('div', { id: hintId, style: { fontSize: '12px', lineHeight: '1.5', color: 'var(--dsw-alias-label-secondary)' } }, t('compactRetainTurnsHint')),
        )
        : policy.status === 'loading'
          ? h('div', { style: metaStyle }, t('loading'))
          : policy.status === 'error'
            ? h('div', { role: 'alert', style: { ...noticeStyle, marginBottom: '0' } },
              h('div', null, t('compactPolicyLoadFailed')),
              h(Button, {
                onClick: () => void loadPolicy(),
                disabled: busy,
                style: { ...buttonBase, marginTop: '8px' },
              }, t('compactPolicyRetry')),
            )
            : h('div', { style: { ...noticeStyle, marginBottom: '0' } }, t('compactBackendUnsupported'))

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
            policyView,
            error ? h('div', { id: errorId, role: 'alert', style: errorStyle }, error) : null,
            h('div', { style: { display: 'flex', justifyContent: 'flex-end', gap: '8px' } },
              h(Button, { onClick: onClose, disabled: busy }, t('cancel')),
              h(Button, { onClick: () => void compact(), disabled: busy || policy.status === 'loading', style: primaryButtonStyle },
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
      const workspaceReady = Boolean(workspaces && workspaces.phase === 'ready')
      const branches = root && workspaceReady ? branchRowsOf(state, root, archivedSet) : []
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
        branches.map((entry) => {
          const archived = archivedSet.has(entry.id)
          return h('div', {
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
            archived ? h('span', { style: badgeStyle, title: t('archivedCannotOpen') }, t('archivedBadge')) : null,
            entry.id === props.sessionId ? h('span', { style: badgeStyle }, t('current')) : null,
          ),
          h(Button, {
            onClick: () => {
              props.cm.openSession(entry.id)
              setSwitcherOpen(false)
            },
            disabled: entry.id === props.sessionId || archived,
            title: archived ? t('archivedCannotOpen') : t('open'),
            style: tinyButtonStyle,
          }, t('open')),
          )
        })) : null,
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
      const [open, setOpen] = React.useState(false)
      const [direction, setDirection] = React.useState('')
      const [busy, setBusy] = React.useState(false)
      const [error, setError] = React.useState('')
      const inputId = React.useId()
      const hintId = `${inputId}-hint`
      const errorId = `${inputId}-error`
      const messageId = props.messageId

      if (typeof messageId !== 'string' || messageId === '') return null
      if (row && (row.origin === 'side' || row.origin === 'subagent')) return null
      const topic = direction.trim()
      const title = branchTitleFromDirection(topic, t('branchShort'), new Date())
      const tooLong = topic !== '' && utf8ByteLength(title) > SESSION_TITLE_MAX_BYTES
      const errorText = error !== '' ? error : tooLong ? t('branchDirectionTooLong') : ''

      async function create() {
        if (busy) return
        if (topic === '') {
          setError(t('branchDirectionRequired'))
          return
        }
        if (tooLong) {
          setError(t('branchDirectionTooLong'))
          return
        }
        setBusy(true)
        setError('')
        try {
          await props.cm.branchFromMessage(props.sessionId, messageId, topic)
          setOpen(false)
        } catch (failure) {
          setError(failure instanceof Error ? failure.message : String(failure))
        } finally {
          setBusy(false)
        }
      }

      return h(React.Fragment, null,
        h(Button, {
          onClick: (event) => {
            event.stopPropagation()
            setError('')
            setOpen(true)
          },
          disabled: busy,
          dataActionOngoing: busy,
          title: t('branchTitle'),
          style: messageActionStyle,
        }, t('branchShort')),
        open ? h('div', {
          style: { display: 'contents' },
          onClick: (event) => event.stopPropagation(),
          onMouseDown: (event) => event.stopPropagation(),
        }, h(Dialog, {
          title: t('branchTitle'),
          t,
          busy,
          onClose: () => {
            if (!busy) setOpen(false)
          },
        },
        h('form', {
          onSubmit: (event) => {
            event.preventDefault()
            void create()
          },
          style: { display: 'flex', flexDirection: 'column', gap: '12px' },
        },
        h('div', null,
          h('label', { style: labelStyle, htmlFor: inputId },
            t('branchDirectionLabel'),
            h('span', { 'aria-hidden': 'true' }, ' *'),
          ),
          h('input', {
            id: inputId,
            value: direction,
            onChange: (event) => {
              setDirection(event.target.value)
              setError('')
            },
            placeholder: t('branchDirectionPlaceholder'),
            'aria-required': 'true',
            'aria-invalid': errorText !== '' ? 'true' : undefined,
            'aria-describedby': errorText !== '' ? `${hintId} ${errorId}` : hintId,
            disabled: busy,
            autoFocus: true,
            style: inputStyle,
          }),
        ),
        h('div', { id: hintId, style: metaStyle }, t('branchNamingHint')),
        errorText !== '' ? h('div', { id: errorId, role: 'alert', style: errorStyle }, errorText) : null,
        h('div', { style: { display: 'flex', justifyContent: 'flex-end', gap: '8px' } },
          h(Button, {
            onClick: () => setOpen(false),
            disabled: busy,
            style: mutedButtonStyle,
          }, t('cancel')),
          h(Button, {
            type: 'submit',
            disabled: busy || tooLong,
            style: primaryButtonStyle,
          }, busy ? t('branching') : t('branchShort')),
        )))) : null,
      )
    }

    function MessageDecisionDialog(props) {
      const t = props.t
      const [mode, setMode] = React.useState('action')
      const [hintMode, setHintMode] = React.useState(null)
      const [note, setNote] = React.useState('')
      const [busy, setBusy] = React.useState(false)
      const [error, setError] = React.useState('')
      const groupName = React.useId()
      const hintId = React.useId()
      const preview = props.useChat(snapshot => props.sourceRole === 'user'
        ? userMessageText(snapshot, props.messageId)
        : assistantAnswerText(snapshot, props.messageId))
      const isUserMessage = props.sourceRole === 'user'
      const title = isUserMessage ? t('decisionFromUserTitle') : t('decisionFromAnswerTitle')
      const help = isUserMessage ? t('decisionFromUserHelp') : t('decisionFromAnswerHelp')
      const previewLabel = isUserMessage ? t('userMessageLabel') : t('answerPreviewLabel')
      const options = [
        { value: 'action', label: t('decisionModeAction'), hint: t('decisionModeActionHint') },
        { value: 'mark', label: t('decisionModeMark'), hint: t('decisionModeMarkHint') },
      ]
      const activeHint = (options.find(option => option.value === (hintMode ?? mode)) ?? options[0]).hint

      async function record() {
        if (busy) return
        setBusy(true)
        setError('')
        try {
          const text = note.trim()
          if (mode === 'mark') {
            await props.cm.markDecisionFromMessage(props.sessionId, props.messageId, text)
          } else if (isUserMessage) {
            await props.cm.addDecisionFromUserMessage(props.sessionId, props.messageId, text)
          } else {
            await props.cm.addDecisionFromMessage(props.sessionId, props.messageId, text)
          }
          setBusy(false)
          props.onClose()
        } catch (failure) {
          setBusy(false)
          setError(failure instanceof Error ? failure.message : String(failure))
        }
      }

      function clearHint(value) {
        setHintMode(current => (current === value ? null : current))
      }

      return h(Dialog, { title, t, busy, onClose: props.onClose },
        h('div', { style: { fontSize: '13px', lineHeight: '1.55', color: 'var(--dsw-alias-label-secondary)' } }, help),
        preview !== '' ? h('div', { style: { marginTop: '10px' } },
          h('div', { style: labelStyle }, previewLabel),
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
          }, preview),
        ) : null,
        h('div', { style: { marginTop: '12px' } },
          h('div', { style: labelStyle }, t('decisionModeLabel')),
          h('div', {
            role: 'radiogroup',
            'aria-label': t('decisionModeLabel'),
            style: { display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '6px' },
          }, options.map((option) => {
            const selected = mode === option.value
            return h('label', {
              key: option.value,
              title: option.hint,
              onMouseEnter: () => setHintMode(option.value),
              onMouseLeave: () => clearHint(option.value),
              style: {
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
                padding: '7px 9px',
                border: '1px solid var(--dsw-alias-border-l2)',
                borderRadius: '8px',
                cursor: busy ? 'default' : 'pointer',
                background: selected ? 'var(--dsw-alias-card-fill)' : 'transparent',
              },
            },
            h('input', {
              type: 'radio',
              name: groupName,
              value: option.value,
              checked: selected,
              disabled: busy,
              onChange: () => setMode(option.value),
              onFocus: () => setHintMode(option.value),
              onBlur: () => clearHint(option.value),
              title: option.hint,
              'aria-label': option.label,
              'aria-describedby': hintId,
              style: { margin: '2px 0 0', accentColor: 'var(--dsw-alias-state-business-primary)' },
            }),
            h('span', { style: { flex: '1 1 auto', minWidth: 0, fontSize: '13px', color: 'var(--dsw-alias-label-primary)' } }, option.label),
            )
          })),
          h('div', {
            id: hintId,
            style: {
              ...metaStyle,
              minHeight: '2.8em',
              marginTop: '6px',
              color: 'var(--dsw-alias-label-secondary)',
              lineHeight: '1.5',
            },
          }, activeHint),
        ),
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
        error !== '' ? h('div', { style: { ...errorStyle, marginTop: '8px' } }, error) : null,
        h('div', { style: { display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '14px' } },
          h(Button, { onClick: props.onClose, disabled: busy, style: mutedButtonStyle }, t('cancel')),
          h(Button, { onClick: () => void record(), disabled: busy, style: primaryButtonStyle },
            busy ? t('saving') : mode === 'mark' ? t('decisionConfirmMark') : t('decisionConfirmAction')),
        ),
      )
    }

    function AssistantDecisionAction(props) {
      const t = props.t
      const row = props.useSessions(state => state.byId[props.sessionId])
      const view = props.useProjection('conversationManager')
      const [open, setOpen] = React.useState(false)
      const messageId = props.messageId

      if (typeof messageId !== 'string' || messageId === '') return null
      if (row && row.origin === 'subagent') return null
      const existingTypes = decisionTypesForMessage(view, messageId)
      const added = existingTypes.action || existingTypes.mark
      const addedLabel = decisionAddedLabel(existingTypes, t)

      return h(React.Fragment, null,
        h(Button, {
          onClick: (event) => {
            event.stopPropagation()
            if (!added) setOpen(true)
          },
          disabled: added,
          title: added ? addedLabel : t('decisionFromAnswerTitle'),
          style: messageActionStyle,
        }, added ? addedLabel : t('decisionFromAnswer')),
        open ? h('div', {
          style: { display: 'contents' },
          onClick: (event) => event.stopPropagation(),
          onMouseDown: (event) => event.stopPropagation(),
        }, h(MessageDecisionDialog, {
          sessionId: props.sessionId,
          messageId,
          cm: props.cm,
          t,
          useChat: props.useChat,
          sourceRole: 'assistant',
          onClose: () => setOpen(false),
        })) : null,
      )
    }

    function UserDecisionAction(props) {
      const t = props.t
      const row = props.useSessions(state => state.byId[props.sessionId])
      const view = props.useProjection('conversationManager')
      const [open, setOpen] = React.useState(false)
      const messageId = props.messageId

      if (typeof messageId !== 'string' || messageId === '') return null
      if (row && row.origin === 'subagent') return null
      const existingTypes = decisionTypesForMessage(view, messageId)
      const added = existingTypes.action || existingTypes.mark
      const addedLabel = decisionAddedLabel(existingTypes, t)

      return h(React.Fragment, null,
        h(Button, {
          onClick: (event) => {
            event.stopPropagation()
            if (!added) setOpen(true)
          },
          disabled: added,
          title: added ? addedLabel : t('decisionFromUserTitle'),
          style: messageActionStyle,
        }, added ? addedLabel : t('decisionFromAnswer')),
        open ? h('div', {
          style: { display: 'contents' },
          onClick: (event) => event.stopPropagation(),
          onMouseDown: (event) => event.stopPropagation(),
        }, h(MessageDecisionDialog, {
          sessionId: props.sessionId,
          messageId,
          cm: props.cm,
          t,
          useChat: props.useChat,
          sourceRole: 'user',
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

      // The Workspace browser's archived filter is view-local state, so it is not
      // part of WorkspaceSnapshot. Follow that same store through its slot entry.
      function workspaceViewInstance() {
        try {
          if (!ctx.slots) return undefined
          const entries = typeof ctx.slots.entriesOfSlot === 'function'
            ? ctx.slots.entriesOfSlot('sidebar.workspaces')
            : typeof ctx.slots.entries === 'function'
              ? ctx.slots.entries('sidebar.workspaces')
              : undefined
          if (!Array.isArray(entries)) return undefined
          for (const entry of entries) {
            const store = entry && entry.store
            if (!store || typeof store.create !== 'function') continue
            const instance = store.create()
            if (instance && typeof instance.getSnapshot === 'function' && typeof instance.subscribe === 'function') {
              const snapshot = instance.getSnapshot()
              if (snapshot && typeof snapshot === 'object' && 'groupBy' in snapshot && 'orderBy' in snapshot) {
                return instance
              }
            }
          }
        } catch {
          // The workspace browser can be absent or reloading; fall back to hiding archived sessions.
        }
        return undefined
      }

      function archiveFilterOf(instance) {
        try {
          const snapshot = instance && typeof instance.getSnapshot === 'function'
            ? instance.getSnapshot()
            : undefined
          if (snapshot && snapshot.archivedFilter === 'show') return 'show'
          if (snapshot && snapshot.archivedFilter === 'only') return 'only'
        } catch {
          // A disposed workspace view store falls back to the default hide-archived mode.
        }
        return 'default'
      }

      function useWorkspaceArchiveFilter() {
        const [filter, setFilter] = React.useState(() => archiveFilterOf(workspaceViewInstance()))
        React.useEffect(() => {
          let instance
          let unsubscribeView = () => {}
          let unsubscribeSlots = () => {}
          let active = true
          const refresh = () => {
            if (!active) return
            const nextInstance = workspaceViewInstance()
            if (nextInstance !== instance) {
              unsubscribeView()
              instance = nextInstance
              const stop = instance && typeof instance.subscribe === 'function'
                ? instance.subscribe(refresh)
                : undefined
              unsubscribeView = typeof stop === 'function' ? stop : () => {}
            }
            const next = archiveFilterOf(instance)
            setFilter(current => current === next ? current : next)
          }
          refresh()
          try {
            if (ctx.slots && typeof ctx.slots.subscribe === 'function') {
              unsubscribeSlots = ctx.slots.subscribe('sidebar.workspaces', refresh)
            }
          } catch {
            // Fall back to the initial store snapshot without live slot updates.
          }
          return () => {
            active = false
            unsubscribeView()
            if (typeof unsubscribeSlots === 'function') unsubscribeSlots()
          }
        }, [])
        return filter
      }

      const cm = {
        runCommand,
        openSession,
        useWorkspaceArchiveFilter,
        refresh: refreshList,
        refreshProjections,
        async archiveSideSession(sessionId) {
          await ctx.uiWorkspace.archiveSession(sessionId)
          ctx.layout.selectPanel(PANEL_ID)
        },
        async unarchiveSideSession(sessionId) {
          await ctx.uiWorkspace.unarchiveSession(sessionId)
          ctx.layout.selectPanel(PANEL_ID)
        },
        async branchFromMessage(sessionId, messageId, direction) {
          const title = branchTitleFromDirection(direction, t('branchShort'), new Date())
          if (utf8ByteLength(title) > SESSION_TITLE_MAX_BYTES) {
            throw new Error(t('branchDirectionTooLong'))
          }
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
        async getCompactionPolicy(sessionId) {
          const text = await runCommand(sessionId, 'cm-compaction-policy')
          let parsed
          try {
            parsed = JSON.parse(text)
          } catch {
            throw new Error('Compaction policy response was not valid JSON.')
          }
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || typeof parsed.supported !== 'boolean') {
            throw new Error('Compaction policy response has an unexpected shape.')
          }
          if (!parsed.supported) return { supported: false, turns: null }
          const turns = Number.isSafeInteger(parsed.turns) && parsed.turns >= 1 ? parsed.turns : null
          return { supported: true, turns }
        },
        async compact(sessionId, turns) {
          if (Number.isSafeInteger(turns) && turns >= 1) {
            return runCommand(sessionId, 'cm-compact', { turns })
          }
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
        async addDecisionFromUserMessage(sessionId, messageId, note) {
          const payload = { messageId }
          if (typeof note === 'string' && note !== '') payload.note = note
          const result = await runCommand(sessionId, 'cm-decide-user-message', payload)
          await Promise.allSettled([refreshProjections(sessionId), refreshList()])
          return result
        },
        async markDecisionFromMessage(sessionId, messageId, note) {
          const payload = { messageId }
          if (typeof note === 'string' && note !== '') payload.note = note
          const result = await runCommand(sessionId, 'cm-mark-message', payload)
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
      mount('conversation.chat.user-actions', { id: 'conversation-manager-user-decision', order: 60 }, UserDecisionAction)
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

    const testHooks = {
      parseMarkdownBlocks,
      parseInlineMarkdown,
      markdownPlainText,
      decisionSummary,
      decisionTypesForMessage,
      decisionAddedLabel,
      userMessageText,
      safeMarkdownUrl,
    }
    const testMode = typeof window !== 'undefined' && window.__DSH_CONVERSATION_MANAGER_TEST__ === true
    return {
      inject: ['slots', 'sessions', 'uiWorkspace', 'layout', 'remote', 'remote.commands', 'locale'],
      apply,
      ...(testMode ? { __test: testHooks } : {}),
    }
  },
})
