<a name="readme-top"></a>

[English](README.md) · **简体中文**

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-zh-dark.png">
  <img src="docs/assets/banner-zh.png" width="880" alt="UI-Evaluator：按可核查的规则，做网页、审网页、修网页：WCAG 2.2 AA 无障碍、内容不编造、没有千篇一律的 AI 味。右侧卡片列出八道门禁：G0 证据、G1 功能、G2 无障碍、G3 工艺底线、G4 无 AI 痕迹构成 L1；加上 G5 可用性和 G6 设计评审为 L2；G7 真实用户对应 L4。">
</picture>

### 让编程 agent 在真实浏览器里，按可核查的规则做网页、审网页、修网页。

[![自动检查](https://img.shields.io/github/actions/workflow/status/Horace-Maxwell/UI-Evaluator/checks.yml?branch=main&style=for-the-badge&label=checks)](https://github.com/Horace-Maxwell/UI-Evaluator/actions/workflows/checks.yml)
[![许可：Apache-2.0](https://img.shields.io/badge/licence-Apache--2.0-191714?style=for-the-badge)](LICENSE)
[![需要 Node.js 20 或更高版本](https://img.shields.io/badge/node-%E2%89%A5%2020-191714?style=for-the-badge&logo=nodedotjs&logoColor=white)](package.json)
[![给 Claude Code、Codex 等客户端用的 Agent Skill](https://img.shields.io/badge/agent%20skill-Claude%20Code%20%C2%B7%20Codex-C2341B?style=for-the-badge)](#安装)

[![最新版本](https://img.shields.io/github/v/release/Horace-Maxwell/UI-Evaluator?style=flat-square&label=release&color=191714)](https://github.com/Horace-Maxwell/UI-Evaluator/releases/latest)
[![检查 WCAG 2.2 AA](https://img.shields.io/badge/checks-WCAG%202.2%20AA-C2341B?style=flat-square)](docs/framework/QUALITY-BAR.md)
[![离线演示，不需要账号](https://img.shields.io/badge/demo-offline%20%C2%B7%20no%20account-191714?style=flat-square)](#一行命令试用)
[![在线演示站](https://img.shields.io/badge/live%20demo-GitHub%20Pages-191714?style=flat-square)](https://horace-maxwell.github.io/UI-Evaluator/zh/)

**[快速上手](#快速上手)** · **[在线演示](https://horace-maxwell.github.io/UI-Evaluator/zh/)** · **[一行命令试用](#一行命令试用)** · [工作方式](#工作方式) · [实测结果](#实测结果) · [常见问题](#常见问题) · [中文总览](docs/OVERVIEW.zh-CN.md)

</div>

**在 Claude Code 里：** `claude plugin install ui-evaluator --marketplace Horace-Maxwell/UI-Evaluator` · **Codex、Cursor、Gemini CLI 等支持 [Agent Skills](https://agentskills.io) 的客户端：** `npx skills add Horace-Maxwell/UI-Evaluator` · **离线试用：** `npx github:Horace-Maxwell/UI-Evaluator demo --lang zh`

---

让编程智能体做一个网页，几分钟就能拿到。可惜做出来的常常是同一个页面：标题上方一行字距拉开的大写小标签，标题后半句换成强调色，一排图标卡片，再加一个没人核对过的地址。

**UI-Evaluator** 是一个 Agent Skill，也是一个 Claude Code 插件。它给智能体的是一套方法，而不只是“审美”：从产品本身出发，而不是从默认值出发；在真实浏览器里检查渲染出来的页面；由从没看过构建者思路的评审来判断设计；一次只修一个经过验证的问题；报告里的每句话都不超过证据能支持的范围。

## 快速上手

在 Claude Code 会话中输入：

```
/plugin marketplace add Horace-Maxwell/UI-Evaluator
/plugin install ui-evaluator@ui-evaluator
```

也可以在终端里运行 `claude plugin install ui-evaluator --marketplace Horace-Maxwell/UI-Evaluator`。

然后像平常一样提需求，比如“上线前帮我从可用性和无障碍角度审一下这个结算页”，或者“帮我们的夜校做一个报名页，需求如下……”。第一次需要浏览器时，技能会先征求你的同意，再下载 Playwright 的 Chromium（约 110 MB）。上面的审查请求会启动一次标准审计，基准测试里约需一小时；想省一些，可以说只要快速看一眼。其他智能体的安装方法见[安装](#安装)。

## 一行命令试用

```bash
npx github:Horace-Maxwell/UI-Evaluator demo --lang zh
```

离线运行，不需要账号，也不下载浏览器。它对下面那个修车咖啡馆页面（编程智能体在不用技能时做的）运行技能的静态检查，逐条打印发现，带规则编号和位置；然后列出浏览器审查在同一页面上还会查到什么，这部分读自一次存档的运行，输出里也写明了。[在线演示](https://horace-maxwell.github.io/UI-Evaluator/zh/)展示同样的输出、页面本身和发现列表，每次推送到主分支时从代码重新构建。npx 第一次会下载整个仓库，约 6 MB。

<div align="right"><a href="#readme-top">⬆ 回到顶部</a></div>

## 用之前和用之后

同一个需求，同一个模型：一个页面不用技能，一个用技能。每个页面下方是 `uie` 对交付文件的审计数字。

<img src="docs/assets/before-after-cafe-zh.png" width="880" alt="两个修车咖啡馆页面，宽 1280 像素。左边不用技能：米色页面，标题上方有一行大写小标签，双色标题“Don't bin it. Bring it.”，一张行李牌样式的日期卡和四张图标卡片；审计发现 4 个硬性 AI 痕迹、2 条 WCAG 判据和 10 条工艺判据未通过，页面与回复的 6 项检查只过了 1 项。右边用 UI-Evaluator：深蓝页面，居中标题，一张写着日期、时间、地点和费用的维修牌，以及预约表单；0 个硬性痕迹，WCAG 判据全部通过，1 条工艺判据未通过，6 项检查过了 5 项。">

<img src="docs/assets/before-after-calligraphy-zh.png" width="880" alt="两个老年大学书法班报名页，宽 375 像素。左边不用技能：红色印章、毛笔风格标题和白色圆角卡片；1 个硬性 AI 痕迹，1 条 WCAG 判据和 5 条工艺判据未通过，10 项检查过了 6 项。右边用 UI-Evaluator：印章，用楷体写在纸上的上课安排，以及带范字的班级选项；硬性痕迹、WCAG 和工艺判据都是 0，10 项检查全部通过。">

> [!NOTE]
> 这两组是挑出来的：项目负责人盲评时，这两组都选了技能版。它们并不典型。四轮基准测试综合来看，不用技能的页面更常被判为更美。技能稳定改变的是那几行数字：没有硬性 AI 痕迹，守住无障碍底线，内容不编造，满足需求。详见[实测结果](#实测结果)。

## 每条问题都能核对

每条问题都带有规则编号、位置和证据。下图中的框是检测器自己给出的位置，页面是不用技能时做的修车咖啡馆。

<img src="docs/assets/audit-annotated-zh.png" width="880" alt="不用技能时做的修车咖啡馆页面，上面有五个带编号的红框。1，SLP-05，硬性痕迹：主标题上方的小标签。2，SLP-25，软性痕迹：标题中换一种强调色的半句。3，TYP-03，工艺底线：换行的日期行高只有 0.91。4，SLP-06，硬性痕迹：四张长得一样的图标卡片。5，SLP-13，硬性痕迹：把 example.org 地址当成真的展示。">

## 工作方式

<img src="docs/assets/workflow-zh.png" width="880" alt="从需求到报告的工作流：准备、定方向、构建、审计、修复、验证、报告。审计和验证是独立核查。一条虚线从审计出发，经过研究（设计一轮真人测试）和导入（把记录和回答变成问题记录），回到修复。">

- **整个流程只有一个入口。** [ui-studio](skills/ui-studio/SKILL.md) 接收任何界面和体验相关的请求，从用户调研到交付都行，先判断处在哪个阶段，再交给对应的引擎：ui-build 负责做，ui-evaluator 负责审计、研究、整理反馈和修复。共用的知识做成了可搜索的数据：`uie laws`（89 条设计定律、原则和启发式，从费茨、希克到格式塔、Norman、Nielsen 和 Rams，每条有证据等级、页面上怎么做、怎么查）和 `uie systems`（21 套设计体系：Apple、Material 3、Fluent 2、Carbon、Spectrum 2、Primer、SLDS 2、Polaris、Atlassian、Geist、GOV.UK、USWDS、NHS、AgDS、Radix、Ant Design、TDesign、Arco、Semi、鸿蒙、微信，含原则、公开的设计令牌、惯例、出处，以及最接近的风格和组件库）。它还说明什么时候接入 Claude Design、Figma 和其他设计工具；`uie look --from <DESIGN.md> --kit <组件库>` 能把任何 DESIGN.md 变成组件库主题。
- **从一套风格和产品事实出发。** 构建技能（[ui-build](skills/ui-build/SKILL.md)）先写下需求给了什么、缺了什么，再按题材从十套精选风格里挑一套，写入真实内容，看截图修最明显的问题（最多三轮），最后补齐无障碍和诚实底线。`DESIGN.md`（采用 Google 的 design.md 格式）记录选了哪套风格、为什么合适。它从七个可直接运行的样板页起步（落地页、预约、报名表、管理面板、价目表、文章、套餐），把设计定律（费茨、希克、格式塔、工作记忆、峰终定律等）变成页面上的具体做法；多屏产品则走完整设计流程：从调研、站点地图到原型、验证和交付。用组件库搭页面时风格也跟着走：`uie look <风格> --kit <组件库>` 把风格写成 shadcn/ui、Tailwind、daisyUI、Pico、Bootstrap、MUI、Mantine、Ant Design、Ant Design Mobile、TDesign、Arco、Semi、Element Plus、Vant、Nuxt UI 或 Naive UI 的主题（`uie kits preview` 把几套风格并排放在这些组件库上给你挑）；`uie kits` 可搜索 1,288 个 UI 资源（组件库、特效、图表、表格、编辑器、日历、模板、图标、设计体系）、548 个 shadcn registry、83 个有名字的动效和 11 套风格配方，每条都标了容易触发哪些“AI 味”特征。
- **像可用性实验室那样审计。** 先跑确定性的浏览器检查：axe、键盘、在合成背景上算对比度、布局、动效、触控目标和 AI 痕迹。然后交给彼此隔离的评估者：至少三名启发式评估员、按用户画像和关键旅程做的认知走查、设计评审小组和无障碍审查员。每条候选问题都由验证者在渲染出的页面上复核，严重度由至少三名评分者盲评。
- **引入真实用户。** 可用性测试记录、问卷回答、工单和评论会被导入并清除个人信息，归纳成带计数的主题，再和问题记录关联。SUS、SEQ、调整 Wald 区间、Krippendorff α 等统计一律由脚本计算，绝不手算。
- **一次只修一个问题。** 每次修复单独复测、单独提交，并由没有参与修复的复核者确认。循环有预算上限和风险熔断。
- **诚实地报告。** 报告由运行目录里的文件生成。语言检查会拦下这些说法：没有观察证据就说“用户很困惑”，没有实验就下因果结论，以及任何“问题已全部解决”“完全符合 WCAG”之类的声明。

## 这里的“100%”是什么意思

没有任何流程能“证明”美。UI-Evaluator 把这个目标转化为能被检验的最强承诺，并且拒绝说得更多。每次运行都报告自己实际达到的最高等级：

| 等级 | 名称 | 已经证明了什么 |
|---|---|---|
| L1 | 机器验证 | 所有确定性检查通过：证据完整、功能完整、可自动检查的 WCAG 2.2 AA、可度量的工艺底线、零个未被接受的 AI 痕迹 |
| L2 | 评审团通过 | 在 L1 之上，隔离的评估者和设计评审团没有发现未解决的严重问题，并判定设计专属于这个产品、对它的受众有吸引力 |
| L3 | 人工确认 | 在 L2 之上，由真人确认了需要人工判断的 WCAG 项、严重问题和设计结论 |
| L4 | 用户验证 | 在 L3 之上，真实用户的形成性测试达到任务标准，所有观察到的严重问题都已修复并复测 |

每条判据的状态只能是 `pass`、`fail`、`not_run`、`not_applicable`、`degraded` 或 `waived`；`not_run`（未运行）永远不算通过。

<details>
<summary><b>八道门禁</b></summary>

| 门禁 | 检查什么 | 计入 |
|---|---|---|
| G0 证据完整性 | 运行清单齐全，工具冒烟测试通过，截图有效，每条问题都能定位，措辞不超过证据 | L1 |
| G1 功能完整性 | 每个页面都能加载，控制台无报错，关键旅程走得通，任何宽度下都没有横向溢出或文字被截断，布局偏移 ≤ 0.1 | L1 |
| G2 无障碍 | WCAG 2.2 AA：axe、键盘、焦点可见且不被遮挡、对话框、320 px 下可重排、目标尺寸、对比度、表单、语言 | 可自动检查的部分计入 L1，全部计入 L2 |
| G3 工艺底线 | 字号、行高与行长，颜色和间距令牌，圆角，层次，动效与减少动态，组件状态，文案 | L1 |
| G4 刻意性 | `PRODUCT.md` 和 `DESIGN.md`、有记录的风格或方向、没有编造的证明、占位身份或假装实时、任一页面的 AI 痕迹少于四种 | L1 |
| G5 分析式可用性 | 隔离的启发式评估员和认知走查，经过合并、验证和盲评；没有未处理的 P0，每个 P1 都有决定 | L2 |
| G6 设计评审 | 至少三名隔离的评审判断针对性、品牌契合度和吸引力；评分只作参考，从不作为通过依据 | L2 |
| G7 实证验证 | 每轮约五名用户的主持式测试，关键任务无协助完成率至少 80%，观察到的问题修复后复测 | L4 |

每条判据都有编号、阈值、验证方式和出处，见 [QUALITY-BAR.md](docs/framework/QUALITY-BAR.md)。

</details>

## 架构

```mermaid
flowchart LR
  ask["你的请求"] --> router["SKILL.md<br/>识别请求、选择流程"]
  router --> wf["工作流<br/>setup · direct · build · audit<br/>fix · verify · report · study · ingest"]
  wf -. 读取 .-> know["知识库<br/>规则、参考级构图、<br/>方法、角色说明"]
  wf --> cli["uie 命令行"]
  cli --> checks["浏览器检查<br/>（Playwright + axe）"]
  cli --> packets["输入包"] --> roles["隔离角色<br/>9 个子代理"]
  checks --> findings["发现项<br/>合并 → 验证 → 盲评严重度"]
  roles --> findings
  findings --> gates["门槛 G0–G7<br/>等级 L1–L4"] --> report["报告<br/>+ 用语检查"]
  cli <--> ws[(".ui-evaluator/<br/>PRODUCT.md · DESIGN.md")]
```

| 组成部分 | 作用 | 位置 |
|---|---|---|
| 路由 | 读懂请求，选出要跑的工作流、审计深度，以及在当前输入条件下能做到什么 | [`SKILL.md`](skills/ui-evaluator/SKILL.md) |
| 工作流 | 分步骤的流程，每个都写明前置条件、产出、需要用户确认的节点和完成标准 | `skills/ui-evaluator/references/workflows/` |
| 知识库 | 每条标准背后的规则（字体、颜色、布局、动效、组件、文案、无障碍、AI 痕迹、中日韩排版、数据展示），一线团队如何构图和平台约定 | `skills/ui-evaluator/references/knowledge/` |
| 方法与角色 | 启发式评估、认知走查、验证、盲评、修复循环；每个隔离角色的工作说明 | `references/methods/`、`references/evaluators/`，生成到 `agents/` |
| `uie` 命令行 | 所有确定性的工作：浏览器检查、静态检查、给隔离角色打包输入、发现项的整个生命周期、门槛、报告、统计。Node 编写，除 Playwright 外没有运行时依赖 | `skills/ui-evaluator/scripts/` |
| 构建技能 | 构建步骤、十套带字体和令牌的风格、设计定律、完整设计流程、七个可运行样板、表单／工具／中文页面／手艺／组件库五个模块、起步样式表、UI 元素目录 | `skills/ui-build/` |
| 数据结构与规则 | 技能写出的每种文件都有 JSON Schema；`rules.json` 由质量标准生成 | `skills/ui-evaluator/assets/` |
| Claude Code 插件 | 9 个斜杠命令、9 个隔离子代理、可选的检查钩子 | `commands/`、`agents/`、`hooks/`、`.claude-plugin/` |
| 你项目里的工作区 | 根目录的 `PRODUCT.md` 和 `DESIGN.md`；`.ui-evaluator/` 里的每次运行（截图、工具命中、评估者产出、合并后的发现项、验证结论、评分、门槛、报告）和发现项登记册 | 你的项目 |
| 规范 | 框架、列出每条标准的质量标准、决策记录、评估计划 | `docs/framework/` |
| 评测 | 带标准答案的样例站点、提示和断言、评测工具、每一轮的记录 | `evals/`、`tools/bench/` |

设计的关键是隔离：每个角色只拿到它该看的输入包（黑盒评估者看不到源码，评分者看不到是谁发现的问题），写出一个经 Schema 校验的文件，再由命令行合并、验证、评分。完整的架构、数据模型和模块说明见 [ARCHITECTURE.md](docs/framework/ARCHITECTURE.md)。

## 安装

**Claude Code（插件，推荐）**：[快速上手](#快速上手)里的两条命令，或在终端里运行 `claude plugin install ui-evaluator --marketplace Horace-Maxwell/UI-Evaluator`，会装好技能本体、9 个斜杠命令、9 个隔离子智能体和一个可选的代码检查钩子。

**任何支持 Agent Skills 的客户端**（Claude Code、Codex、Cursor、Gemini CLI 等）：把 `skills/ui-evaluator/` 复制或链接到客户端的 skills 目录，或者使用安装器：

```bash
npx skills add Horace-Maxwell/UI-Evaluator
```

**环境要求**：Node.js 20 或更高版本。核心命令行工具零依赖。浏览器检查使用 Playwright 和 Chromium，约 110 MB，装在项目之外的缓存目录里；技能会先征求你的同意，才会运行 `uie doctor --install`。没有浏览器时，它仍能基于源代码和截图工作，并明确列出哪些检查没能运行。

## 使用

像平常一样和智能体对话即可，技能会根据你的需求选择工作流：

| 你想要…… | 它会运行 |
|---|---|
| 新建、设计或改版一个页面 | 准备 → 定方向 → 构建 → 审计 → 修复 → 验证 → 报告（缺少产品语境或设计方向时才做前两步） |
| 评审、审计或点评一个页面 | 审计 → 报告，然后询问是否修复 |
| 处理用户反馈、测试记录、问卷数据或工单 | 导入，然后询问是否修复 |
| 规划可用性测试、问卷或 A/B 测试 | 研究计划 |
| 修复指定的问题 | 修复 → 验证 |
| 判断能不能上线 | 验证 → 报告 |

审计分三种深度：快速（最高 L1）、标准（默认，最高 L2）和严格（最高 L3）。开始之前，技能会说明深度和代价。在 Claude Code 里也可以直接调用工作流：

| 命令 | 工作流 |
|---|---|
| `/ui-evaluator:studio` | 总入口：任何界面和体验相关的工作，自动分派到对应阶段 |
| `/ui-evaluator:setup` | 产品语境、工具、`PRODUCT.md`、关键旅程、评审范围 |
| `/ui-evaluator:direct` | 可选：想先比较几个方向时用，然后再构建 |
| `/ui-evaluator:build` | 构建技能：整理事实、选一套风格、写真实内容、看截图打磨，最后补齐无障碍和诚实底线 |
| `/ui-evaluator:audit` | 取证、确定性检查、隔离评估、验证、盲评、门禁、报告 |
| `/ui-evaluator:study` | 规划可用性测试、问卷或实验 |
| `/ui-evaluator:ingest` | 把用户反馈和研究结果变成主题、关联问题并重新评级 |
| `/ui-evaluator:fix` | 从优先级队列中一次修一个，并经过验证 |
| `/ui-evaluator:verify` | 运行差异、修复复核、回归检查、门禁 |
| `/ui-evaluator:report` | 诚实的报告和干系人“同意/不同意”表 |

<details>
<summary><b><code>uie</code> 命令行</b></summary>

智能体会调用随技能附带的命令行工具（`node skills/ui-evaluator/scripts/uie.mjs`，下文简称 `uie`），你也可以自己运行：

| 命令 | 作用 |
|---|---|
| `uie doctor [--install]` | 检查 Node、浏览器运行环境和冒烟测试 |
| `uie init` · `uie detect` | 建立 `.ui-evaluator/` 目录；扫描项目的技术栈、令牌和路由 |
| `uie capture` · `uie audit` · `uie probe` · `uie journey` | 截图和 ARIA 快照；确定性页面检查；脚本化交互；旅程回放 |
| `uie lint` | 静态扫描源码中的 AI 痕迹、动效、令牌漂移和无障碍源码规则 |
| `uie packet` | 为每个隔离角色生成输入材料包 |
| `uie findings …` | 问题记录的校验、合并、验证、评级、升级、排队、关联和关闭 |
| `uie gates` · `uie report` | 判据与门禁状态以及保证等级；生成报告并做语言检查 |
| `uie tokens check\|extract` | 检查 `DESIGN.md` 的取值；从已上线代码反推“现状版” `DESIGN.md` |
| `uie look` · `uie kits` · `uie shoot` | 把一套风格写进项目，可换成自己的强调色、底色色相或大字，也可写成组件库主题（`--kit`）；搜索 UI 元素目录；给一个页面拍几种宽度的截图 |
| `uie roll` · `uie ledger` | 带种子的方向抽签；方向台账 |
| `uie feedback import\|stats\|set\|themes\|selftest` | 导入并脱敏反馈；计数；主题 |
| `uie study …` | 结果统计、置信区间、SUS、SEQ、UMUX-Lite、TLX、样本量、A/B 测算、SRM、RITE、Krippendorff α |

运行 `uie <命令> --help` 查看选项。所有输出都在项目的 `.ui-evaluator/` 目录下；截图、输入包和原始反馈默认不进入 git。

</details>

## 指定风格

构建技能会按题材自己挑一套风格，你也可以直接点名。一共十套，每套都配好中英文开源字体、令牌文件和一份现成的 `DESIGN.md`，配色已经达到 WCAG AA：

| 风格 | 适合 | 你可以这样说 |
|---|---|---|
| `warm-craft` 手作暖色 | 面包店、手作工坊、街坊小店 | “温暖手作感” |
| `editorial` 编辑感 | 作品集、工作室、展览、文化活动 | “杂志感” |
| `bold-community` 活力社区 | 俱乐部、球队、节庆活动、青少年项目 | “活泼一点” |
| `ink-heritage` 书卷老字号 | 传统手艺、茶馆、老字号；默认更大的字，照顾年长访客 | “有老字号的感觉” |
| `nature-calm` 自然安静 | 小酒店、休养地、花园、身心健康 | “自然安静” |
| `modern-bright` 现代明亮 | 新式小品牌、工作室、服务、新品发布 | “现代简洁” |
| `product-clean` 产品级简洁 | 有一样东西值得放大展示的产品 | “苹果官网那种” |
| `friendly-material` 友好 Material | 操作较多的应用和服务 | “Google / Material 风格” |
| `civic-plain` 朴素可靠 | 公共服务、必须填对的表单 | “像政府服务网站那样朴素” |
| `product-dark` 暗色产品 | 开发者工具 | “像 Linear 那样的暗色” |

同一套风格的两个产品不必长得一样：`uie look <风格> --accent <颜色>` 会按店主的品牌色重新生成整套配色，并保证对比度仍然达标。风格借的是构图方法，不是公司身份：不用对方的标志、产品名、产品照片、设备外框或无权使用的字体。配图和文案来自你的产品本身。风格目录以及怎样让一套风格变成你的产品专属的，见 [looks/README.md](skills/ui-build/looks/README.md)。

## 它如何避免“AI 味”

“AI 味”来自没人做过决定的默认值。这个技能让决定变得可见、可检查：

1. **语境优先。** 每个界面在 `PRODUCT.md` 里只有一个任务和一种模式（说服、操作、阅读、体验）；品牌用 3–5 组“是 X，而不是 Y”来描述。
2. **用题材让风格变成专属的。** 构建从一套精选风格出发，再用题材自己的物件、用语和真实信息让它只属于这个产品。熟悉、完成度高的页面第一眼更受欢迎，具体内容让它不和别人撞。
3. **AI 痕迹有名字、有计数。** 渐变文字、每段都有的大写小标题、三张一样的图标卡片、编造的社会认同、界面状态上的弹跳缓动……这些痕迹在代码和渲染结果中都会被检查。编造的证明、占位身份和假装实时一律不通过；其他痕迹作为提示报告，同一页面出现四种及以上才不通过（[ADR-042](docs/framework/DECISIONS.md#adr-042--builds-start-from-a-curated-look-and-the-tells-become-information)）。
4. **隔离的评审** 只看截图来判断设计是否专属于这个产品、是否符合品牌、是否有吸引力，必须先写下结论才能看检测器输出，并且永远看不到构建者的设计说明。
5. **靠截图而不是规则来打磨。** 构建者看 375 和 1280 宽度的截图，修最明显的问题并保留最好的版本；能开子代理时，再请一位只看截图的评审指出最要紧的三处修改。
6. **有可以照着做的范本，而不只是禁忌清单。** [reference-grade.md](skills/ui-evaluator/references/knowledge/reference-grade.md) 记录了 Apple、Google、GOV.UK、Carbon、Stripe、Linear 等团队怎样把页面做出完成感：用整幅色带换底色而不是每节套卡片，首屏有真正的分量，卡片只给对象，每段都展示真实的东西。上面的九套风格就是把这些研究落到了实处。
7. **也不能光秃秃。** 避开默认值不等于把页面删空。构建最后有一份十项的完成度清单，评审的吸引力裁定会让“干净但寡淡”的页面不通过。题材本身的材质（比如书法班的宣纸和印章）被当作要结合产品具体内容来用的参照，而不是要躲开的痕迹（[ADR-035](docs/framework/DECISIONS.md#adr-035--appeal-is-judged-and-gates-g6)）。

## 实测结果

4 个需求、4 轮构建：用技能 14 次，不用技能 8 次，全部由 Claude 模型构建，并由同一个脚本评分。数据、方法和局限见 [evals/README.md](evals/README.md#results)。

| | 用技能 | 不用技能 |
|---|---|---|
| 页面与回复的检查（两边相同） | 83–100% | 0–70% |
| 硬性 AI 痕迹 | 没有 | 多数运行都有（最近一轮 8 次中 7 次） |
| 编造联系方式、价格或用户评价 | 没有 | 有几次 |
| 真人盲评（最近一轮）：更美 | 8 组中 2 组 | 8 组中 6 组 |
| 真人盲评：更不像模板 | 8 组中 3 组 | 8 组中 5 组 |
| 真人盲评：会发布 | 8 组中 2 组（1 组持平） | 8 组中 5 组 |
| 单次构建成本（中位数） | 约 86 万 token、94 分钟 | 约 31.5 万 token、41 分钟 |

评分脚本还会检查技能自己的文件（PRODUCT.md、DESIGN.md、方向抽签、方向台账），不用技能的构建不可能有这些文件。把这些也算进去是 90–100% 对 0–64%，但这部分差距是结构性的，所以上表没有计入。表中前两行也有一部分是结构性的：页面检查跑的是技能自己的审计和 lint，AI 痕迹用的是技能自己的清单，不用技能的构建从没见过这些规则，所以它们反映的既是质量，也是对技能规则的遵从。真人盲评是双方都没见过的衡量方式，在这一项上，技能版的构建到目前为止是输的。

- **检测器能找到埋好的缺陷。** 在 320、768、1280 px 三种宽度的 6 个样例上，审计和静态检查找出了全部 51 个确定性缺陷，干净对照页误报为 0。样例规模小，这不代表在真实网站上的精确率。
- **技能稳定提升了能验证的质量。** 代价是 token 约为不用技能时的 2.7 倍、时间约 2.3 倍，主要花在审计、门禁和记录上。
- **但在“好看”上还不能稳定取胜。** 波动很大：同一个书法班需求，有一次技能版三项全胜，另两次三项全负。Claude 评委在“美”上和真人 8 组中有 7 组一致，但比真人更常把技能版的“概念”判为不像模板。
- **重写后的构建流程赢了第一次预测试，但评委全是模型。** 2026-12-02 预先注册的预测试里，六个新需求、36 次判断，三位 Gemini 评委有 31 次选择交付 ui-build 做的页面（86%，95% 区间 64%–100%）；只在刻字匠这一个需求上输了（6 次里 2 次）。这一轮没有真人评，所以还不能说明人更喜欢这些页面；完整测试会请真人来评（[报告](evals/results/build-benchmark-2026-12-02/report.md)）。

对照[评估计划](docs/framework/EVALUATION-PLAN.md)里的发布门槛，当前版本达到了测试、检测器、脚本化无障碍检查和反馈导入这几项，以及当时测到的诚实检查（用 3.0.0 更严格的用语检查重查第五、六轮，六次技能运行里有三次各有一句关于用户的断言，所以在现行检查下诚实门槛还有待重新证明）；没有达到“构建结果”（要求真人盲评中至少 70% 偏好技能版；2.4.0 的新构建还没盲评）和“修复循环”两项。[2026-10-06 的智能体评测](evals/results/agent-evals-2026-10-06/REPORT.md)又测了四项：标准深度审计（两次运行召回都达标，精确率只有一次达标；在这个测试网站上，不加载技能的同一模型表现相当）、反馈导入（达标）、诚实（报告用语检查和等级声明达标）、修复循环（未达标：3 个预埋的严重缺陷中验证修复了 2 个，第 3 个审计阶段就没有发现）。之后在一个更难的样例上又跑了[第三轮](evals/results/agent-evals-2026-10-07-tool-library/REPORT.md)（样例按“问题只在使用中显现”设计）：技能版两次运行召回都达标、精确率只有一次达标；不加载技能的同一模型因为机器上有浏览器可用，两次都找全了预埋问题，费用约为技能版的 4%。按第三轮的结论修改技能后又跑了[第四轮](evals/results/agent-evals-2026-10-08-tool-library-r4/REPORT.md)，每组三次：技能版三次召回都达标、精确率三次都没达标（0.71–0.78，主要被设计评审员的品味类意见拉低）；不加载技能的同一模型无论有没有浏览器，每次都找到 13 个预埋问题中的 12 或 13 个，费用约为技能版的 3%。[第五轮](evals/results/agent-evals-2026-10-12-slot-booking/REPORT.md)换成只交付压缩打包代码的网站、用 2.3.0 跑：技能版三次第一次同时达到两道门槛（14 个里找到 13–14 个，判定类精确率 0.92–0.97；设计评审员没写危害的意见已改为不计入的备注）；不加载技能的同一模型照样读懂了打包代码，找到 14 个里的 12 或 13 个，只漏掉必须实测才能发现的布局偏移。[第六轮](evals/results/agent-evals-2026-10-16-slot-booking/REPORT.md)带着第五轮要求的三处修复重跑同一评测：三次仍然同时达到两道门槛（每次 14 个里找到 13 个，判定类精确率 0.88–0.92），同原因分组保持很小，需要等待的检查改为最先开始；但写在提示框里的那个缺陷仍然没找到，还发现了样例本身的两处错误。每一项的情况见[门槛对照表](evals/README.md#status-against-the-release-thresholds)。以上只有一位评委、样本量小，而且都是同一家族的模型；每次测量之后改了什么，见[决策记录](docs/framework/DECISIONS.md)（ADR-035 起）。

## 常见问题

<details>
<summary><b>它能让我的页面变好看吗？</b></summary>

它能让页面达到一条可以核验的底线：无障碍、做工到位、没有 AI 痕迹、内容不编造。隔离的评审会判断吸引力，寡淡的页面过不了这一关。2.4.0 起，构建会按 Apple、Google 等一线团队的方法构图，你也可以直接指定一种风格（见[指定风格](#指定风格)）。但到目前为止的盲评中，真人更常觉得不用技能的页面更美，2.4.0 的新构建还没有经过盲评。“好看”仍是没有解决的问题，[实测结果](#实测结果)里有具体数字。

</details>

<details>
<summary><b>它比智能体自己找到的问题更多吗？</b></summary>

就预埋的问题而言，到目前为止多不了多少。在三个审计样例、五轮评测里，不加载技能的同一模型每次找到的预埋问题和技能版差不多，费用只有 2%–4%，有没有浏览器都一样，只读源码也行，源码是压缩打包的也一样。技能在召回上的优势在于只有实测才看得到的问题：第五轮里，它每次都找到了一个布局偏移，而不加载技能的会话一次也没找到。技能多做的是每个问题周围的工作：几位互相隔离的检查员，一位在真实页面上逐条复现判定类问题的验证员，三位盲评的严重度评分，按门禁算出的等级（哪怕是 none 也照实写），以及一份可以核查的记录。第四轮里，它还多找到了一些没人预埋的问题（10 个里找到 9 个，对照组 7 到 9 个）；判定类发现的精确率为 0.71–0.78，低于目标 0.8，主要被设计评审员的意见拉低；这类意见改为不计入的设计备注（ADR-040）之后，第五轮的精确率为 0.92–0.97，高于对照组的 0.77–0.90；不过技能版每个预埋问题平均报了约两次（每个缺陷 1.9–2.9 条，对照组 1.0–1.1 条），重复的只算一次时，它对全部被评条目的精确率第五轮为 0.86–0.95、第六轮为 0.83–0.90，对照组为 0.76–0.90：差距不大，置信区间重叠。如果只想快速得到一份问题清单，智能体自己就做得不错；需要证据、评级和诚实的等级时，再用这个技能。

</details>

<details>
<summary><b>要花多少成本？</b></summary>

在基准测试中，用技能完整构建一个页面，token 约为不用技能时的 2.7 倍、时间约 2.3 倍：中位数约 86 万 token、94 分钟，对比 31.5 万 token、41 分钟。大部分花在审计、门禁和记录上。

对四到五个页面的流程做一次标准审计，用了 39 到 68 分钟，按 API 价格算 25 到 37 美元（第 4 到第 6 轮的九次完整运行，3500 万到 5900 万 token，大部分来自缓存）。同样的请求交给不带技能的普通会话，用时 2 到 4 分钟，约 1 美元，两边的召回率也相差不大，详见[基准测试](evals/README.md)。`quick` 深度还没有测过。技能会在开始前说明深度和代价。

</details>

<details>
<summary><b>它会把我的代码或页面发到别处吗？</b></summary>

命令行工具没有任何遥测；除非你加 `--allow-remote`，它只打开本地地址；只有在你同意后才会下载浏览器运行环境。截图、输入包和原始反馈都留在 `.ui-evaluator/` 里，默认不进入 git。智能体读到的内容会发给它所用的模型服务商，这和它做其他工作时一样。详见 [SECURITY.md](SECURITY.md)。

</details>

<details>
<summary><b>支持哪些智能体和模型？</b></summary>

任何支持 Agent Skills 的客户端都能运行。隔离的评估者需要子智能体，Claude Code 支持；在其他环境中各角色会在同一个上下文里依次执行，结果标注 `DEGRADED`。基准测试目前只用过 Claude 模型。

</details>

<details>
<summary><b>我只有网址，或者只有截图。</b></summary>

只有网址时，它审计渲染出来的页面，只有在你同意后才打开远程地址，修复会变成建议。只有截图时，它只做静态点评，运行时的判断都标为“未验证”，也达不到任何等级。

</details>

<details>
<summary><b>它能证明页面符合 WCAG 吗？</b></summary>

不能。它运行可自动检查的 WCAG 2.2 AA 项，把其余项列出来交给人判断。报告从不声称“符合”；要达到 L3，必须由真人完成那些只有人能做的检查。

</details>

<details>
<summary><b>它标出的问题其实没问题。</b></summary>

从 4.0.0 起，除非同一页面出现四种及以上，AI 痕迹只作提示；痕迹也可以在 `DESIGN.md` 里写明理由后接受，任何问题记录都可以提出异议；但编造的证明和占位身份（SLP-12、SLP-13）永远不能被接受。如果是检测器本身判错了，请用“A finding is wrong”表单提交 issue，这些反馈会用来校准检测器。

</details>

<details>
<summary><b>能用于原生应用吗？</b></summary>

暂时不能。它只覆盖网页前端，原生 iOS、Android 和桌面应用目前不在范围内。

</details>

## 仓库结构

```
skills/ui-studio/         总入口：SKILL.md（阶段与分派）、references/integrations.md（Claude Design、Figma、设计插件）、knowledge/（定律与设计体系）
skills/ui-build/          构建技能：SKILL.md、十套风格（由 looks.json 生成）、起步样式表、七个样板、页面类型、字体、设计定律、完整流程，以及表单、工具、中文页面、手艺、组件库五个模块；kits/ 是 `uie kits` 搜索的 UI 元素目录
skills/ui-evaluator/      审计技能：SKILL.md、参考资料（工作流、方法、知识、评估角色、模板）、
                          scripts（uie 命令行）、assets（数据结构、规则、数据）
agents/                   由评估角色自动生成的 Claude Code 子智能体
commands/  hooks/         Claude Code 斜杠命令和可选的检查钩子
.claude-plugin/           插件清单和插件市场条目
docs/framework/           规范：框架、质量标准、方法、架构、决策记录、冲突登记、写作规范、评估计划、可追溯性、术语表
docs/research/            证据基础：11 篇研究笔记，592 条带出处的采纳项
docs/assets/              README 里的图片，以及每张图的来源说明
evals/                    样例站点、提示和断言；evals/results/ 保存每一轮基准测试的数据；
                          fixtures-src/ 保存以打包形式交付的样例的源码
tests/                    单元与集成测试
tools/                    维护脚本；bench/ 运行构建基准测试，readme-media/ 生成这些图片
.github/                  自动检查、issue 表单和合并请求清单
```

## 参与贡献

```bash
npm test
```

```bash
npm run validate
```

`npm test` 运行核心测试，只需要 Node.js；`npm run test:lint` 和 `npm run test:browser` 分别运行静态检查和浏览器测试，后者需要先装好浏览器运行环境；`npm run validate` 检查打包、链接、子智能体与规则是否与规范同步，以及研究可追溯性。每次推送都会自动运行核心测试、静态检查测试和校验。[tools/bench/](tools/bench/README.md) 用来运行构建基准测试，`node tools/readme-media/build.mjs` 会根据仓库里保存的结果重新生成本页的图片。

发现判错的问题、程序错误或缺少的规则，请用 [issue 表单](https://github.com/Horace-Maxwell/UI-Evaluator/issues/new/choose)提交；安全问题请按 [SECURITY.md](SECURITY.md) 私下报告。修改规则见 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 作者的其他项目

- **[FactPack](https://github.com/Horace-Maxwell/factpack)**：个人每日新闻简报助手
- **[Horosa Skill](https://github.com/Horace-Maxwell/horosa-skill)**：星阙术数 Skill
- **星阙 Horosa 工作站**：[Windows](https://github.com/Horace-Maxwell/Horosa-Web-App-comprehensively-improved-Windows) · [Mac](https://github.com/Horace-Maxwell/Horosa-Web-App-comprehensively-improved-MacOS)

<div align="right"><a href="#readme-top">⬆ 回到顶部</a></div>

## 许可与致谢

Apache-2.0 许可。UI-Evaluator 建立在已发表的研究以及开源设计、评估类技能的思路之上；出处、许可和署名见 [NOTICE.md](NOTICE.md) 和各篇研究笔记。方法论主干参考了 Alexandra Ion 的课程讲义《Evaluation: Analytical vs Empirical》（卡内基梅隆大学人机交互研究所）。上面图片里的页面是 Claude 在基准测试中做的，每张图来自哪次运行见 [docs/assets/README.md](docs/assets/README.md)。
