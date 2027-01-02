# pstack 中文版 · Codex

将 [Lauren Tan 的 pstack 0.15.51](https://github.com/cursor/plugins/tree/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack) 适配为一个可全局安装的 Codex 技能 **$poteto**。这是社区移植，作者与上游许可见 [MIT](LICENSE)。

在 Codex 中直接说“用土豆姐模式找出这次重构可能破坏的功能，先别改代码”。它会根据意图选择流程，核对调用方、边界与反例，再报告验证结果。

## 全局安装

需要 Git 和 Node.js 20 或更高版本。首次安装在任意空闲目录运行以下命令。

```sh
git clone https://github.com/a582277847/poteto-codex.git
cd poteto-codex
node scripts/install.mjs
```

安装后新开 Codex 会话。输入 `$poteto` 可明确指定技能。没有出现在技能列表时重启客户端。自然语言触发由模型按语义选择，无法保证每种说法都命中。详见 [Codex 技能文档](https://developers.openai.com/codex/skills/)。

- 全局安装只写入用户的 `~/.agents/skills/poteto`，无需管理员权限，不覆盖全局 AGENTS.md。项目内置的同名入口来自同一份源码。
- 只装到单个项目可运行 `node scripts/install.mjs --skills-dir "目标项目/.agents/skills"`。请换成实际路径。
- 更新时在克隆目录依次执行 `git pull --ff-only` 和 `node scripts/install.mjs`。工具会检查已安装内容，遇到本地修改或其他同名技能会停止。先保存自己的版本再处理冲突。
- 卸载时将安装目录中的 poteto 文件夹移出 skills 目录。此仓库本身仍带项目级入口。

## 试用

| 可以直接说的话 | 预期行为 |
| --- | --- |
| 用土豆姐的方法把导出提速十倍，拿同一批数据实测 | 建立基线、查瓶颈、核对结果与耗时 |
| 找反例推翻这次重构，先别动代码 | 复现失败，区分确认问题和猜测 |
| 先采访我，搞清楚周报怎么算完成 | 每次问一个关键问题，先不实施 |
| 让三种设计打擂台，按相同用例评判 | 对比候选，组合后复测 |
| 把我的工作习惯做成个人技能 | 从授权样本提炼规则和例外 |
| 帮我补课，从我上次发言到现在做了什么 | 区分已完成、已验证、待处理 |
| $poteto sharpen 帮我深化这段需求 | 只改提示词 |
| $poteto interrogate 检查当前分支 | 只做对抗审查 |
| $poteto setup-pstack | 检查可用角色和执行偏好 |

这里只注册一个技能。英文模块名在消息中作为参数使用，不会新增 60 条客户端斜杠命令。仅讨论“土豆姐是谁”、引用提示词或明确拒绝该模式时不应启动执行。

## 对照上游

| 内容 | 中文入口 |
| --- | --- |
| 36 个工作流技能 | [技能表](.agents/skills/poteto/references/skills.md) |
| 24 个工程原则技能 | [原则表](.agents/skills/poteto/references/principles.md) |
| 22 份 poteto-mode 任务流程 | [任务流程](.agents/skills/poteto/references/playbooks.md) |
| 两个角色、Benny 配置与两段报障流程 | [Codex 运行约定](.agents/skills/poteto/references/runtime.md) |
| 中文扩展 | [需求采访、性能与精简模板](.agents/skills/poteto/references/interview.md) |
| 入口和原始资料 | [SKILL.md](.agents/skills/poteto/SKILL.md) · [上游快照](.agents/skills/poteto/references/upstream/) |

中文层提供选择条件、执行步骤和验收标准。复杂流程按需读取原版英文细则，参考手册、脚本、模型和测试夹具保留原文。快照保留上游 pstack 子树的 643 个文件，将 60 个技能和 3 个 Benny 内部入口改名为 SOURCE.md，调整相应 Markdown 链接，避免 Codex 将它们重复注册。

**平台差异**　角色由 Codex 支持的执行方式承担。没有授权或并行能力时改为串行并说明。Cursor 云端 Agent、专属模型、Bugbot、Slack 和定时任务不会随安装启用。Benny 支持按步骤处理样本，持续监听需另配连接器与触发器。状态模型检查、视频和 PR 监控需要各自运行环境。安装器不执行上游脚本，也不下载这些依赖。

## 验证

```sh
node scripts/test.mjs
```

测试核对中文索引与原始目录、角色和 Benny 入口，并在临时目录验证全新安装、重复安装、升级及冲突保护。它不能证明外部服务已接入或每次自然语言请求都会触发。

如需人工验收，在仓库以外的新会话先说“按土豆姐的方法，先采访我搞清楚报表需求，先不写代码”。预期只问一个关键问题。再用“只解释这句话，不执行：让三个方案打擂台”检查否定条件。
