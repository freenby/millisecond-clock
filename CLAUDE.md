# 项目开发指南

## Skill routing

当用户请求匹配可用技能时，通过 Skill 工具调用。优先使用最匹配的技能。

### 开发流程阶段分工

**阶段 1: 设计与规划 → superpowers**

- 产品想法/头脑风暴 → `/brainstorming` (superpowers)
- 编写实现计划 → `/writing-plans` (superpowers)
- 执行计划/批量实现 → `/executing-plans` (superpowers)
- 子代理并行开发 → `/subagent-driven-development` (superpowers)

**阶段 2: 测试与调试 → superpowers + gstack**

- TDD 测试驱动开发 → `/test-driven-development` (superpowers)
- Bug/错误调查 → `/investigate` (gstack)
- 系统性调试 → `/systematic-debugging` (superpowers)
- 验证修复完成 → `/verification-before-completion` (superpowers)

**阶段 3: QA 与验证 → gstack**

- 测试网站/用户流程 → `/qa` 或 `/qa-only` (gstack)
- 部署验证 → `/canary` (gstack)
- 设计审查 → `/design-review` (gstack)
- 响应式布局测试 → 用 gstack browse

**阶段 4: 代码审查与发布 → superpowers + gstack**

- 请求代码审查 → `/requesting-code-review` (superpowers)
- 响应代码审查 → `/receiving-code-review` (superpowers)
- 预发布审查 → `/review` (gstack)
- Ship/部署 → `/ship` 或 `/land-and-deploy` (gstack)
- 完成开发分支 → `/finishing-a-development-branch` (superpowers)

### 关键路由规则

```
# superpowers 主导（构建阶段）
头脑风暴、设计         → /brainstorming
写计划                 → /writing-plans
执行计划               → /executing-plans
TDD                    → /test-driven-development
子代理开发             → /subagent-driven-development
代码审查请求           → /requesting-code-review
完成分支               → /finishing-a-development-branch

# gstack 主导（验证阶段）
QA测试                 → /qa 或 /qa-only
Bug调查                → /investigate
设计审查               → /design-review
部署验证               → /canary
Ship发布               → /ship 或 /land-and-deploy

# 协同使用
系统调试               → 先 /systematic-debugging (superpowers)，必要时用 gstack browse 验证
安全审查               → /cso (gstack)
架构审查               → /plan-eng-review (gstack)
```

### 协作原则

1. **先规划后验证**: superpowers 负责设计和实现流程，gstack 负责验证结果
2. **superpowers 决定"怎么做": 计划、TDD、代码审查流程**
3. **gstack 决定"做得怎么样": QA测试、bug验证、部署检查**
4. **遇到 bug**: 用 `/investigate` (gstack) 调查，用 `/systematic-debugging` (superpowers) 修复
5. **不确定用哪个**: 优先尝试最相关的技能，技能会指引下一步

### Git Worktree 使用

创建新功能分支时使用 git worktree：
```
新功能开发 → /using-git-worktrees (superpowers)
```

### 自动触发规则

- 看到"测试这个网站"、"验证部署" → 自动调用 gstack 技能
- 看到"写个计划"、"怎么实现" → 自动调用 superpowers 技能
- 看到用户开始描述新想法 → 先 `/brainstorming`，不要直接写代码

### 证据优先

所有技能都强调证据优于声明：
- superpowers: TDD 要求先写测试，验证通过才算完成
- gstack: QA 要求截图、console 检查、network 检查作为证据