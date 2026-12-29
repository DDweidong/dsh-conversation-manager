# Conversation manager

Conversation manager adds a conversation-management layer on top of DSH Sessions.

## What it adds

- **Conversation manager page** — a sidebar panel that groups conversations by workspace and shows every workspace, marking the workspace of the current main-view Session as Current. It follows the workspace browser's archived filter (hide, show, or archived-only), and within each workspace groups each main Session with its side branches; open a Session, open its Decisions area, and inspect its decision ledger. Blank new Sessions are omitted unless they are the current Session or carry decisions or pending memory. Archived rows shown by the filter carry an Archived badge and cannot be opened directly; unarchive them first. Side-branch rows can be archived or unarchived individually; a successful archive notice offers Undo. Sessions outside every workspace appear under Ungrouped. A workspace with no visible conversations remains listed with an empty-state note.
- **Side branch action on messages** — a Side branch action in the user and assistant message action rows opens a dialog for a discussion topic and creates a side conversation from that message, linked through the Session's durable `side` origin and parent id. The branch title is `discussion topic · local creation time`. It is separate from DSH's own message fork icon, which creates an ordinary fork.
- **Branch switcher** — a session-header Branches icon opens its conversation group and switches between the main conversation and its side branches without leaving the current tab flow.
- **Memory new session** — a header icon and a composer-reminder button that create an independent new Session and queue selected background context for its first model step. The current Session is not modified.
- **Decision ledger** — add an assistant answer or user message as a decision from the message action row, either as a pending to-do or as mark only, with an optional note; hover or select an option to see how it is handled. A to-do copies the full source text as pending context and becomes a durable decision when the next model step consumes it. Mark only immediately saves the full decision snapshot in the session events and appends a short marker containing the source role, an excerpt of about 80 characters, and the note, so the model sees that the source was confirmed as a decision without a duplicate full copy. A message keeps one decision record; after it is added, no duplicate can be added. A side-branch decision can be adopted into its main conversation, preserving its full text and note. In the manager, decision cards show a To-do or Mark only badge, start collapsed, and their summaries are plain text: when a note is present, its full text is shown (keeping list markers and link addresses); otherwise, the first 50 characters of the text with Markdown markup stripped are shown (plus an ellipsis when longer). Clicking a card expands its note and text rendered as Markdown. This affects display only; the stored text, model-facing handoff text, and adopted decision text remain unchanged.
- **Manual compaction** — a header action and the context-usage reminder open compaction for the current Session. The plugin resolves the compaction backend inside the Session's agent-preset realm, so it works in the shipped per-preset compositions as well as host-level ones. Sessions outside the tunable preset call DSH's existing `compactNow`; sessions using the **标准模式（可调压缩）** preset get a "Recent turns to keep" input and the policy described below. A reminder appears once context pressure reaches 65% of the model window. Native automatic compaction remains the safety net; the reminder does not pause or replace it.
- **Memory banner** — a new memory Session shows a composer banner while its carried handoff context is pending. The banner opens the full carried text and disappears once the next model step consumes the context.

## Defaults

Memory handoff includes user-confirmed decisions and the last eight user/assistant messages (or compacted summaries). The recent-message count is selectable from 0, 4, 8, or 16. Handoff text caps each carried entry to about 2,000 characters.
The new Session keeps the source Session's agent preset and, when the source Agent reports one, its current model selection; it does not copy approval-policy overrides, goals, queues, or running work.
Workspace membership is preserved; when the source Session's effective directory differs from the workspace path (for example inside a worktree or a moved working directory), the new Session keeps the workspace and then sets the effective directory, which may queue a working-directory notice for the model.

The tunable compaction setting has no default count. A Session must enter a positive integer in the Compact dialog the first time it uses this option. Clicking Compact saves that value as the Session's last manual choice even when there is no older history to compress; Sessions that never submitted a choice keep using DSH's default automatic compaction policy.

## How DSH compaction works

Compaction is selected by tokens and Surface position, not by elapsed time. Unless a Session uses the tunable preset and has a saved retention count, DSH's default `@deepseek-ai/dsh-compaction-basic` behavior applies:

- **Automatic pressure compaction** triggers before a model step when the request envelope reaches `floor(min(0.8 × W, W − O − 65,536))` tokens, where `W` is the model's context window and `O` is the output reservation. It keeps the newest Surface tail whose priced tokens reach at least `0.16 × (W − O)` verbatim and summarizes the contiguous history before it. It rechecks pressure and may perform one additional condensation attempt by default.
- **Manual compaction** (the plugin's Compact action, or DSH's `/compact`) uses `compactNow`. That keeps only the newest Surface unit (expanding it as needed to avoid splitting tool-call/result pairs) and summarizes the rest of the non-system history. The Agent must be idle with no waking queued work.
- The initial system message is never selected; tool declarations, developer updates, goals, todos, approvals, queues, and files are not deleted. Both range edges are snapped to tool-pair-balanced boundaries. A provider context-overflow recovery is different again: it may compact maximally below the normal threshold and retry.
- DSH replays the selected range with the current system head/tools and a fixed "CONTEXT CHECKPOINT COMPACTION" instruction to the summarizer model, then replaces the range with one framed summary message. A summary must remain smaller than the replaced span or compaction fails. The old events remain in the durable log; the model-visible Surface is replaced.
- The plugin's 65% reminder is an independent advisory threshold, not DSH's automatic trigger; with the default headroom it can appear after DSH has already auto-compacted. The Compact dialog reports the compacted history item count and the estimated token size of the compacted span; that token number is not the net reduction after the summary is written.

## Tunable compaction preset

Installing the plugin adds the agent preset **标准模式（可调压缩）** (id `standard-compaction`). It is based on DSH's standard preset and replaces only the compaction backend with this package's `compaction.js`; the tools, prompts, and other settings match standard.

- In this preset, the Compact dialog has one compaction control: "Recent turns to keep". A manual compaction retains the latest N turns verbatim and turns the earlier non-system history into a summary. A smaller N compresses more. Range boundaries still avoid splitting tool-call/result pairs, so a few more nodes may be retained when needed. If N covers every compactable turn, the dialog tells the user to try a smaller number.
- Each Session stores its last manually submitted N under `$DSH_HOME/state/dsh-conversation-manager/compaction-turns/` (one file per Session). Sessions without a saved preference keep using DSH's default automatic compaction policy.
- Normal automatic pressure compaction, including model-switch compaction, first tries to preserve the saved N turns. If keeping those turns is insufficient to get below the threshold, or no older compactable range remains, the backend falls back to DSH's default token-retention compaction so the Session stays usable.
- Provider-reported context-overflow recovery does not use N; it keeps DSH's existing maximal recovery policy.
- The preset declaration is a snapshot of DSH's standard preset. If a DSH upgrade changes the standard plugin list, this plugin may need a matching update.
- Preset revisions are bound when a Session starts. Existing Sessions and other presets (including standard and chat) keep DSH's default compaction backend; use a new Session with **标准模式（可调压缩）** for this feature.

## Limits

- A side conversation cannot itself be the source of another side conversation; DSH rejects nested side conversations, and the message action is hidden there.
- A running side branch cannot be archived until its work stops. After archiving, unarchive it from the Show archived or Archived only view.
- Side-branch titles follow DSH's 80-byte session-title limit; under the default composition the discussion topic is limited to 60 bytes (about 20 Chinese characters), and the dialog asks for a shorter topic when needed.
- If a side branch's main conversation is archived, adopting a decision into it is refused; unarchive the main conversation first so the decision is not queued for a Session that cannot run a model step.
- The Conversation manager page mirrors only the archived filter, not the workspace browser's grouped/flat presentation or sort view options.
- Memory handoff is deterministic excerpting plus the decision ledger, not an additional model-written summary.
- Notes attached to decisions are recorded as part of the model-visible decision context and are also included in memory handoffs. A to-do uses the original message verbatim as the decision text; mark only gives the model the short marker and excerpt while the full source text remains in the session events and the manager. The source message itself is used verbatim; the plugin does not rewrite it, and the manager's Markdown rendering changes only how it is displayed.
- Decision-card Markdown rendering covers common forms (ATX headings, emphasis, lists, quotes, fenced code blocks, inline links, images, tables, and so on); image syntax renders as a link instead of loading remote images automatically. It is not full CommonMark/GFM: Setext headings, indented code blocks, reference-style links, task lists, footnotes, math, and DSH-specific @ references are not supported.
- A handoff is a snapshot. Later changes to the source Session are not synchronized.
- Mark only gives the model only the short marker and an excerpt; if the original message is no longer in the current model context, the model may only be able to identify it from that excerpt. The full text remains in the session records and the manager; if the model needs the complete text again, record a full decision manually.
- To-do decisions, mark-only short markers, and handoff context all wait for the next model step and do not wake the Session by themselves; if DSH releases the Agent or closes before the model reads them, unread pending to-do and handoff context may be cleared. Mark-only decisions and their short markers are written directly to the session events and are not affected by that queue cleanup.
- A freshly created memory Session stays a DSH "blank" Session until its first turn, so the native sidebar may hide it between sessions; it remains listed in the Conversation manager page, and appears normally after the first message.
- Until the memory Session has its first turn, DSH's reusable-blank Session flow may still select it as a blank Session in its workspace.
- Compaction requires an idle Agent and a mounted compaction backend.
- The retained-turn option is available only in Sessions using the **标准模式（可调压缩）** preset; existing Sessions do not gain it automatically.
- Automatic compaction prefers the retained-turn policy but can fall back to DSH's default compaction when the policy cannot reduce pressure or no older history remains; context-overflow recovery does not preserve N.
- Side branches open through normal Session navigation; this version has no dedicated split-pane side conversation.
- Memory handoff refuses a source Session that runs on another execution host.
