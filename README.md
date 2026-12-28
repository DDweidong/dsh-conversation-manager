# 对话管理 · DSH Conversation Manager

一个给 DeepSeek Harness（DSH）用的对话管理插件：把会话整理成主线与旁支，为旁支命名与归档，把 AI 回答添加为带备注的决策，带记忆创建新会话，并在当前会话里手动压缩上下文、选择保留最近几轮。

## 功能

- **主线 / 旁支**：在用户或 AI 消息的操作栏点“开旁支”，填写讨论方向后创建带 `side` 标记的会话，标题自动显示为“讨论方向 · 本地创建时间”；可在标题栏的分支图标、管理页或 DSH 原生会话列表中切换。
- **带记忆新建**：从任意会话创建独立新会话，选择是否带已确认决策和最近 0/4/8/16 条可读文本消息，并继承工作区、目录、agent preset 与当前模型。
- **决策账本**：可在“对话管理”页手动记录决策，也可在 AI 回答的操作栏点“添加为决策”，并附加可选备注。决策先进入待处理上下文，在下一次模型步骤被消费后成为普通持久消息。旁支决策可“采用到主线”。管理页的决策卡片默认收起：有备注时先显示完整备注，没有备注时显示正文前 50 字。摘要按纯文本显示；备注摘要保留列表标记和链接地址，正文前 50 字摘要会去掉 Markdown 标记。点开后按常见 Markdown 语法排版显示，存储、记忆交接和采用到主线的文本保持原样。
- **对话管理页**：左侧栏入口；按工作区分组显示全部工作区，并跟随工作区视图的归档筛选。未开始对话的空白新会话默认不列出（当前正在查看的除外）；带有决策或待处理记忆的会话仍会保留。每个工作区内按主线和旁支分组，显示决策账本和记忆标记；旁支行可单独“归档旁支”或“取消归档”，归档后的提示条提供“撤销”；显示出来的归档会话不可直接打开。
- **手动压缩与保留最近 N 轮**：会话标题栏和上下文提醒条提供入口。在随插件提供的 **标准模式（可调压缩）** 预设中，可以填写保留最近几轮；每个会话分别记住最后一次选择，之后的自动压缩也沿用。提醒只是建议，DSH 的自动压缩仍是兜底。

完整说明（包括入口、默认值和限制）：[中文](docs/DETAIL.zh.md) · [English](docs/DETAIL.md)

## 安装

需要 DSH `^0.3.0-rc.2`。插件为纯 JavaScript，没有安装期构建脚本。

- **DSH 插件市场**：可在 **插件 → 插件市场** 搜索“对话管理”安装。
- **npm**：`dsh plugin --profile <profile> add @ddweidong/dsh-conversation-manager`
- **GitHub 源码**：`dsh plugin --profile <profile> add github:DDweidong/dsh-conversation-manager`

DSH Desktop 的 profile 由应用管理，建议在应用的 **插件** 页添加插件。

## 可调压缩预设

安装后，新会话的 agent preset 列表会增加 **标准模式（可调压缩）**（预设 id `standard-compaction`）。它基于 DSH 的 standard 预设，但把压缩后端替换成本插件提供的 `compaction.js`。

- 在这个预设下，压缩对话框中的“保留最近轮数”会启用。手动压缩只把早于最近 N 轮的历史压成摘要；N 越小，压缩越强。
- 每个会话分别保存最后一次手动提交的 N；以后正常的自动压缩会优先沿用这个 N。从未手动选择过的会话仍按 DSH 原有压缩策略运行。
- 已有的会话，以及 standard、chat 等其他预设，不会加载新的压缩后端；这些会话仍使用 DSH 默认压缩。DSH 在会话创建时绑定预设版本，因此要使用这个能力，请用 **标准模式（可调压缩）** 新建会话。
- 该预设是 DSH standard 预设的快照。DSH 升级后若调整了 standard 的插件列表，本插件可能需要同步更新。
- 自动压缩在保留 N 轮仍无法避免超限、或没有更早的可压缩范围时，会回退到 DSH 默认的 token 保留策略。供应商上下文溢出恢复仍使用 DSH 的最大压缩策略。

更完整的规则和限制见 [DETAIL.zh.md](docs/DETAIL.zh.md)。

## 数据与权限

插件在 Host 侧读取当前会话事件、决策和压缩状态；它不主动向外部发送网络请求。决策和备注会写入 Session 的事件日志，并作为上下文进入模型。创建和归档旁支、记忆会话与压缩使用 DSH 已有的服务与权限。可调压缩的每会话保留轮数保存在 `$DSH_HOME/state/dsh-conversation-manager/compaction-turns/`。

## 开发

```sh
node --check index.js
node --check client.js
node --check compaction.js
node test.mjs
node host-smoke.mjs
node client-smoke.mjs
```

`compaction-smoke.mjs` 通过 `compaction-loader.mjs` 使用已安装 DSH 的运行时模块来验证压缩后端；它需要 DSH 运行环境，不属于默认的纯 Node 测试集合。

## 许可

[MIT](LICENSE)。压缩后端和预设声明部分派生自 DeepSeek Harness，详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
