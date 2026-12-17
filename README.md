# 对话管理 · DSH Conversation Manager

一个给 DeepSeek Harness（DSH）用的对话管理插件：把会话整理成主线与旁支，把 AI 回答添加为带备注的决策，带记忆创建新会话，并在当前会话里手动压缩上下文。

## 功能

- **主线 / 旁支**：在用户或 AI 消息的操作栏点“开旁支”，创建带 `side` 标记的会话；可在标题栏的分支图标、管理页或 DSH 原生会话列表中切换。
- **带记忆新建**：从任意会话创建独立新会话，选择是否带已确认决策和最近 0/4/8/16 条可读文本消息，并继承工作区、目录、agent preset 与当前模型。
- **决策账本**：可在“对话管理”页手动记录决策，也可在 AI 回答的操作栏点“添加为决策”，并附加可选备注。决策先进入待处理上下文，在下一次模型步骤被消费后成为普通持久消息。旁支决策可“采用到主线”。
- **对话管理页**：左侧栏入口；按主线和旁支分组，显示决策账本和记忆标记，并过滤归档会话。
- **手动压缩**：会话标题栏和上下文提醒条提供入口；底层调用 DSH 的压缩服务。提醒只是建议，DSH 的自动压缩仍按自身策略运行。

完整说明（包括入口、默认值和限制）：[中文](docs/DETAIL.zh.md) · [English](docs/DETAIL.md)

## 安装

需要 DSH `^0.3.0-rc.2`。插件为纯 JavaScript，没有安装期构建脚本。

- **DSH 插件市场**：收录后可在 **插件 → 插件市场** 搜索“对话管理”安装。
- **npm**：`dsh plugin --profile <profile> add @ddweidong/dsh-conversation-manager`
- **GitHub 源码**：`dsh plugin --profile <profile> add github:DDweidong/dsh-conversation-manager`

DSH Desktop 的 profile 由应用管理，建议在应用的 **插件** 页添加插件。

## 数据与权限

插件在 Host 侧读取当前会话事件、决策和压缩状态；它不主动向外部发送网络请求。决策和备注会写入 Session 的事件日志，并作为上下文进入模型。创建旁支、记忆会话和压缩使用 DSH 已有的服务与权限。

## 开发

```sh
node --check index.js
node --check client.js
node test.mjs
node host-smoke.mjs
node client-smoke.mjs
```

## 许可

[MIT](LICENSE)
