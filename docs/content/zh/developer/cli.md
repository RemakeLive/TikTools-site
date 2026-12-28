---
title: "CLI 命令参考"
docId: "developer.cli"
translationKey: "developer.cli"
locale: "zh"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "a48e31d02c11da46643840159e7ec090abf8fd6c547b55eb5c4ff4122219f1ab"
translationRevision: "07e75df06bd39ab98dded68937acff77f2499e621175569cae17782988cd0095"
order: 75
---

# CLI 命令参考 {#cli-command-reference}

<span id="goal-and-prerequisites"></span>

使用本机的 `tiktools` 离线查询命令。命令定义 · `crates/tiktools-cli/src/commands/spec.rs`

## 离线检查帮助 {#inspect-help-offline}

人类可读的帮助分为两个层级：不带参数的 `tiktools help` 打印紧凑的域索引，`tiktools help <域>`（或 `tiktools <域> --help`）显示单个域的动词部分，`tiktools help search <文本>` 跨域搜索命令，`tiktools help --all` 保留完整页面。`--json` 形式打印机器可读的注册表，这是每个代理应该优先使用的方式：每个动词的用法、摘要和破坏性标记，加上全局 CLI 约定，由顶层 `schema` 字段进行版本控制。

```sh
tiktools help
tiktools help plugin
tiktools help search backup
tiktools help --all
tiktools help --json
```

用法错误只打印相关的命令形式并附带提示，而不是整页内容，因此输入错误永远不会滚动终端。退出码 2 始终表示用法错误；有关 host 解析、输出和密钥遮蔽规则，请参阅 `tiktools help --all` 中的约定。

## 生成的命令参考 {#generated-command-reference}

从 `docs/contracts/cli-help.json` 中签入的 CLI 帮助快照生成；二进制文件仍然是权威来源。用法行是解析器语法，在所有语言环境中保持英文；摘要和约定来自 CLI 自身的翻译目录，因此本参考不会与 `tiktools help` 以相同语言打印的内容产生偏差。标记为破坏性的动词会修改或销毁状态；脚本在执行前应进行确认。

<!--@include: @/../.generated/cli.zh.md-->

<span id="operational-details"></span>

<details>
<summary>操作细节</summary>

在 remakelive-studio 中用 `control-reference` 重新生成 CLI 和 RPC 契约。复制到同级 remakelive-studio-site 仓库，检查快照哈希。

```sh
bun scripts/build/regenerate-control.ts
bun scripts/build/generate-site-artifacts.ts
cd ../remakelive-studio-site
api=../remakelive-studio/dist/api/v1
cp "$api"/site-api.json "$api"/contracts/*.json docs/contracts/
cp "$api"/provenance.json docs/contracts/api-provenance.json
bun run docs:check
git diff -- docs/contracts
```

在更改任何命令解析器或规范后运行重新生成，并检查版本控制中的契约差异及生成的参考资料。文档检查、开发和构建会在本地生成 Markdown 片段。使用 `help --json` 的代理应将架构版本 1 视为加法稳定：新的动词、领域或字段可能会在没有通知的情况下出现；现有键保持其含义不变。

</details>
