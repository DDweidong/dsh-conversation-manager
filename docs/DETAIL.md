# Conversation manager

Conversation manager adds a conversation-management layer on top of DSH Sessions.

## What it adds

- **Conversation manager page** — a sidebar panel that groups each main Session with its side branches. Open any Session, open its Decisions area, and inspect its decision ledger.
- **Side branch action on messages** — a Side branch action in the user and assistant message action rows creates a side conversation from that message, linked through the Session's durable `side` origin and parent id. It is separate from DSH's own message fork icon, which creates an ordinary fork.
- **Branch switcher** — a session-header Branches icon opens its conversation group and switches between the main conversation and its side branches without leaving the current tab flow.
- **Memory new session** — a header icon and a composer-reminder button that create an independent new Session and queue selected background context for its first model step. The current Session is not modified.
- **Decision ledger** — user-confirmed decisions are reported as pending context immediately and become normal durable messages when the next model step consumes them. An assistant answer can be added as a decision from the message action row with an optional user note, without retyping the answer. A side-branch decision can be adopted into its main conversation, preserving its note.
- **Manual compaction** — a header action and the context-usage reminder expose `compactNow` for the current Session. The plugin resolves the compaction backend inside the Session's agent-preset realm, so it works in the shipped per-preset compositions as well as host-level ones. A reminder appears once context pressure reaches 65% of the model window. The native automatic compaction remains the safety net; the reminder does not pause or replace it.
- **Memory banner** — a new memory Session shows a composer banner while its carried handoff context is pending. The banner opens the full carried text and disappears once the next model step consumes the context.

## Defaults

Memory handoff includes user-confirmed decisions and the last eight user/assistant messages (or compacted summaries). The recent-message count is selectable from 0, 4, 8, or 16. Handoff text caps each carried entry to about 2,000 characters.
The new Session keeps the source Session's agent preset and, when the source Agent reports one, its current model selection; it does not copy approval-policy overrides, goals, queues, or running work.
Workspace membership is preserved; when the source Session's effective directory differs from the workspace path (for example inside a worktree or a moved working directory), the new Session keeps the workspace and then sets the effective directory, which may queue a working-directory notice for the model.

## How DSH compaction works

Compaction is selected by tokens and Surface position, not by elapsed time. With the default `@deepseek-ai/dsh-compaction-basic` policy:

- **Automatic pressure compaction** triggers before a model step when the request envelope reaches `floor(min(0.8 × W, W − O − 65,536))` tokens, where `W` is the model's context window and `O` is the output reservation. It keeps the newest Surface tail whose priced tokens reach at least `0.16 × (W − O)` verbatim and summarizes the contiguous history before it. It rechecks pressure and may perform one additional condensation attempt by default.
- **Manual compaction** (the plugin's Compact action, or DSH's `/compact`) uses `compactNow`. That keeps only the newest Surface unit (expanding it as needed to avoid splitting tool-call/result pairs) and summarizes the rest of the non-system history. The Agent must be idle with no waking queued work.
- The initial system message is never selected; tool declarations, developer updates, goals, todos, approvals, queues, and files are not deleted. Both range edges are snapped to tool-pair-balanced boundaries. A provider context-overflow recovery is different again: it may compact maximally below the normal threshold and retry.
- DSH replays the selected range with the current system head/tools and a fixed "CONTEXT CHECKPOINT COMPACTION" instruction to the summarizer model, then replaces the range with one framed summary message. A summary must remain smaller than the replaced span or compaction fails. The old events remain in the durable log; the model-visible Surface is replaced.
- The plugin's 65% reminder is an independent advisory threshold, not DSH's automatic trigger; with the default headroom it can appear after DSH has already auto-compacted. The Compact dialog reports the compacted history item count and the estimated token size of the compacted span; that token number is not the net reduction after the summary is written.

## Limits

- A side conversation cannot itself be the source of another side conversation; DSH rejects nested side conversations, and the message action is hidden there.
- Memory handoff is deterministic excerpting plus the decision ledger, not an additional model-written summary.
- Notes attached to decisions are recorded as part of the model-visible decision context and are also included in memory handoffs. The assistant answer itself is used verbatim as the decision text; it is not rewritten by the plugin.
- A handoff is a snapshot. Later changes to the source Session are not synchronized.
- Queued decision and handoff context waits for the next model step; it does not wake the Session by itself.
- A freshly created memory Session stays a DSH "blank" Session until its first turn, so the native sidebar may hide it between sessions; it remains listed in the Conversation manager page, and appears normally after the first message.
- Until the memory Session has its first turn, DSH's reusable-blank Session flow may still select it as a blank Session in its workspace.
- Compaction requires an idle Agent and a mounted compaction backend.
- Side branches open through normal Session navigation; this version has no dedicated split-pane side conversation.
- Memory handoff refuses a source Session that runs on another execution host.
