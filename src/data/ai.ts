export const skills = [
  {
    id: 'product-roadmap',
    title: '规划产品路线',
    icon: 'list',
    description: '用泳道图和范围矩阵表达产品演进',
    when: '新产品规划，或需要更新版本迭代总览时。',
    input: '产品背景、当前问题、版本目标和已有需求。',
    output: 'HTML 能力泳道路线图、版本范围矩阵与版本总览。',
    prompt:
      '使用 $product-roadmap，整理大屏产品的版本路线。V1.0 解决使用体验问题，V1.1 增强业务分析能力。根据附件中的需求，按能力主题和版本阶段，生成含泳道路线图与版本范围矩阵的 HTML 总览。未确定的排期标为待定。'
  },
  {
    id: 'review-feature',
    title: '评估新需求',
    icon: 'bulb',
    description: '判断用户价值，以及是否适合当前版本',
    when: '新需求尚未决定是否纳入，或多个需求需要排序时。',
    input: '需求描述、当前版本目标、成本估算与已知影响。',
    output: '简洁的决策建议、理由与待确认事项。',
    prompt:
      '使用 $review-feature，大屏 V1.0 正在研发，业务提出地图快速定位。当前目标是提升操作效率，开发初估 1 天，不新增接口，但需要补测试。帮我判断是否适合纳入本期，先给建议。'
  },
  {
    id: 'write-prd',
    title: '写 PRD',
    icon: 'document',
    description: '结构化梳理需求，形成研发评审版文档',
    when: '从零写 PRD、完善草稿、审阅遗漏或修订已确认需求时。',
    input: '业务说明、当前 PRD（如有）、原型与已确认规则。',
    output: '带修订记录的 Markdown PRD，关联产品总览。',
    prompt:
      '使用 $write-prd，根据这份业务说明编写大屏 V1.0 的研发评审版 PRD。补齐流程、业务规则、交互状态、异常边界和验收标准。影响方案的缺失信息先和我确认。'
  },
  {
    id: 'change-review',
    title: '记录研发变更',
    icon: 'list',
    description: '记录版本变化与决定，同步 PRD 和总览',
    when: '已经决定加功能、改规则、删范围，或补录 CR 评审结论时。',
    input: '已确认决定、最新 PRD、总览、原型链接与影响范围。',
    output: 'CR 变更记录、受影响 PRD 修订与总览更新。',
    prompt:
      '使用 $change-review，我已决定将地图快速定位纳入 V1.0。这是当前 PRD、原型链接和 HTML 总览。请建立 CR，修订受影响的需求和验收标准，列出测试影响，同步更新总览、泳道图和范围矩阵。原型尚未修改，标为待同步。'
  },
  {
    id: 'release-review',
    title: '上线前检查',
    icon: 'package',
    description: '核对范围、验收证据与交付风险',
    when: '产品提测或上线前，需要判断交付条件时。',
    input: '最新 PRD、CR、真实测试结果和已知问题。',
    output: '上线建议、阻塞项与待验证事项。',
    prompt:
      '使用 $release-review，根据当前 PRD、CR、测试结果和已知问题，检查大屏 V1.0 是否具备上线条件。列出阻塞项、待验证事项和上线建议，没有证据的项目不要标为通过。'
  }
] as const

export const tools = [
  {
    title: 'Codex',
    description: '编写代码、维护文档，使用我的工作流',
    href: 'https://openai.com/codex/',
    icon: 'computer'
  },
  {
    title: 'ChatGPT',
    description: '讨论问题、整理思路，探索内容与设计',
    href: 'https://chatgpt.com/',
    icon: 'bulb'
  }
] as const
