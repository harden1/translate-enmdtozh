---
name: n8n-workflow-patterns
description: 源自真实n8n工作流的成熟架构模式。适用于构建新工作流、设计工作流结构、选择工作流模式、规划工作流架构，或处理Webhook请求、HTTP API集成、数据库操作、AI智能体工作流及定时任务等场景。
---
# n8n 工作流模式

构建n8n工作流的成熟架构模式。

***

## 五大核心模式

基于实际工作流使用情况的分析：

1. **[Webhook 处理](webhook_processing.md)** （最常见）
   - 接收HTTP请求 → 处理 → 输出
   - 模式：Webhook → 验证 → 转换 → 响应/通知

2. **[HTTP API 集成](http_api_integration.md)**
   - 从REST API获取 → 转换 → 存储/使用
   - 模式：触发器 → HTTP请求 → 转换 → 动作 → 错误处理器

3. **[数据库操作](database_operations.md)**
   - 读取/写入/同步数据库数据
   - 模式：调度 → 查询 → 转换 → 写入 → 验证

4. **[AI智能体工作流](ai_agent_workflow.md)**
   - 具备工具与记忆功能的AI智能体
   - 模式：触发 → AI代理（模型 + 工具 + 记忆） → 输出

5. **[计划任务](scheduled_tasks.md)**
   - 循环自动化工作流
   - 模式：调度 → 获取 → 处理 → 交付 → 记录

***

## 图案选择指南

### 何时使用每种模式：

**Webhook 处理** - 使用时机：

- 接收外部系统数据
- 构建集成（Slack命令、表单提交、GitHub Webhook）
- 事件即时响应
- 示例："接收Stripe支付回调 → 更新数据库 → 发送确认通知"

**HTTP API 集成** - 使用时机：

- 从外部API获取数据
- 与第三方服务同步
- 构建数据管道
- 示例："获取GitHub问题 → 转换 → 创建Jira工单"

**数据库操作** - 使用时机：

- 数据库间同步
- 定时运行数据库查询
- ETL工作流
- 示例："读取Postgres记录 → 转换 → 写入MySQL"

**AI智能体工作流** - 使用时机：

- 构建对话式人工智能
- 需要具备工具访问能力的AI
- 多步推理任务
- 示例："与能够搜索文档、查询数据库、发送邮件的AI对话"

**计划任务** - 使用时机：

- 定期报告或摘要
- 周期性数据获取
- 维护任务
- 示例："每日：获取分析数据 → 生成报告 → 邮件发送团队"

***

## 通用工作流组件

所有模式都共享这些构建模块：

### 1. 触发器

- **Webhook** - HTTP端点（即时）
- **日程安排** 基于Cron的定时（周期性）
- **手动** - 点击执行（测试）
- **投票** - 检查变更（间隔）

### 2. 数据来源

- **HTTP 请求** - REST API
- **数据库节点** PostgreSQL, MySQL, MongoDB
- **服务节点** - Slack、Google Sheets 等。
- **代码** - 自定义JavaScript/Python

### 3. 转型

- **设置** - 映射/转换字段
- **代码** 复杂逻辑
- **如果/开关** - 条件路由
- **合并** - 整合数据流

### 4. 输出结果

- **HTTP 请求** - 调用API
- **数据库** - 写入数据
- **通信** 电子邮件，Slack，Discord
- **存储** 文件，云存储

### 5. 错误处理

- **错误触发** - 捕获工作流错误
- **如果** - 检查错误条件
- **停止与错误** 明确失败
- **失败后继续** - 每节点设置

***

## 工作流创建清单

构建任何工作流时，请遵循以下清单：

### 规划阶段

- [ ] 模式识别（Webhook、API、数据库、AI、定时任务）
- [ ] 列出所需节点（使用search_nodes）
- [ ] 理解数据流（输入 → 转换 → 输出）
- [ ] 制定错误处理策略

### 实施阶段

- [ ] 创建具有适当触发器的工作流程
- [ ] 添加数据源节点
- [ ] 配置身份验证/凭据
- [ ] 添加转换节点（设置、代码、条件判断）
- [ ] 添加输出/动作节点
- [ ] 配置错误处理

### 验证阶段

- [ ] 验证每个节点配置（validate_node_operation）
- [ ] 验证完整工作流程（validate_workflow）
- [ ] 使用样本数据进行测试
- [ ] 处理边缘情况（空数据、错误）

### 部署阶段

- [ ] 审查工作流设置（执行顺序、超时处理、错误处理）
- [ ] 激活工作流程 ⚠️ **需要在n8n界面中手动激活** （API/MCP 无法激活）
- [ ] 监控首次执行
- [ ] 文档工作流程目的与数据流向

***

## 数据流模式

### 线性流动

```
Trigger → Transform → Action → End
```

**使用时**简单工作流，单一路径

### 分支流

```
Trigger → IF → [True Path]
             └→ [False Path]
```

**使用时**根据不同条件采取不同行动

### 并行处理

```
Trigger → [Branch 1] → Merge
       └→ [Branch 2] ↗
```

**使用时**可以同时运行的独立操作

### 循环模式

```
Trigger → Split in Batches → Process → Loop (until done)
```

**使用时**分块处理大型数据集

### 错误处理模式

```
Main Flow → [Success Path]
         └→ [Error Trigger → Error Handler]
```

**使用时**需要独立的错误处理工作流

***

## 常见陷阱

### 1. Webhook 数据结构

**问题**无法访问Webhook负载数据

**解决方案**数据嵌套于 $json.body

```javascript
❌ {{$json.email}}
✅ {{$json.body.email}}
```

参见：n8n表达式语法技能

### 2. 多项输入项

**问题**节点处理了所有输入项，但我只需要一个。

**解决方案**使用"执行一次"模式或仅处理首项

```javascript
{{$json[0].field}}  // First item only
```

### 3. 认证问题

**问题**API调用因401/403错误而失败

**解决方案**:

- 正确配置凭据
- 请使用“凭据”部分，而非参数。
- 工作流激活前测试凭据

### 4. 节点执行顺序

**问题**节点执行顺序异常

**解决方案**检查工作流设置 → 执行顺序

- v0：自上而下（传统）
- v1：基于连接（推荐）

### 5. 表达错误

**问题**显示为文字文本的表达式

**解决方案**使用{{}}包裹表达式

- 详情请参阅 n8n 表达式语法技能

***

## 与其他技能的整合

这些技能与工作流模式相辅相成：

**n8n MCP 工具专家** 用途：

- 为您的模式查找节点（search_nodes）
- 理解节点操作（get_node_essentials）
- 创建工作流 (n8n_create_workflow)

**n8n 表达式语法** 用途：

- 在变换节点中编写表达式
- 正确访问Webhook数据（{{$json.body.field}}）
- 引用先前节点（{{$node\["节点名称"].json.字段}}）

**n8n 节点配置** 用途：

- 配置模式节点的具体操作
- 了解节点特定要求

**n8n 验证专家** 用途：

- 验证工作流结构
- 修复验证错误
- 部署前确保工作流程正确无误

***

## 模式统计

常见工作流模式：

**最常见诱因**:

1. Webhook - 35%
2. 计划（周期性任务）- 28%
3. 手动（测试/管理）- 22%
4. 服务触发器（Slack、电子邮件等）- 15%

**最常见的转换**:

1. 设置（字段映射）- 68%
2. 代码（自定义逻辑）- 42%
3. IF（条件路由）- 38%
4. 开关（多条件）- 18%

**最常见输出结果**:

1. HTTP请求（API） - 45%
2. Slack - 32%
3. 数据库写入 - 28%
4. 电子邮件 - 24%

**平均工作流复杂度**:

- 简单（3-5个节点）：42%
- 中等（6-10个节点）：38%
- 复杂（11个以上节点）：20%

***

## 快速入门示例

### 示例1：简易Webhook → Slack

```
1. Webhook (path: "form-submit", POST)
2. Set (map form fields)
3. Slack (post message to #notifications)
```

### 示例2：定时报告

```
1. Schedule (daily at 9 AM)
2. HTTP Request (fetch analytics)
3. Code (aggregate data)
4. Email (send formatted report)
5. Error Trigger → Slack (notify on failure)
```

### 示例三：数据库同步

```
1. Schedule (every 15 minutes)
2. Postgres (query new records)
3. IF (check if records exist)
4. MySQL (insert records)
5. Postgres (update sync timestamp)
```

### 示例四：人工智能助手

```
1. Webhook (receive chat message)
2. AI Agent
   ├─ OpenAI Chat Model (ai_languageModel)
   ├─ HTTP Request Tool (ai_tool)
   ├─ Database Tool (ai_tool)
   └─ Window Buffer Memory (ai_memory)
3. Webhook Response (send AI reply)
```

### 示例五：API集成

```
1. Manual Trigger (for testing)
2. HTTP Request (GET /api/users)
3. Split In Batches (process 100 at a time)
4. Set (transform user data)
5. Postgres (upsert users)
6. Loop (back to step 3 until done)
```

***

## 详细图案文件

关于每种模式的详细指导：

- **[webhook_processing.md](webhook_processing.md)** - Webhook模式、数据结构、响应处理
- **[http_api集成.md](http_api_integration.md)** - REST API，身份验证，分页，重试机制
- **[数据库操作.md](database_operations.md)** 查询、同步、事务、批处理
- **[ai_agent\_工作流程.md](ai_agent_workflow.md)** - AI智能体、工具、记忆模块、LangChain节点
- **[scheduled_tasks.md](scheduled_tasks.md)** - 定时任务调度、报告生成、维护作业

***

## 真实模板示例

来自n8n模板库：

**模板 #2947**天气推送至Slack

- 模式：计划任务
- 节点：日程安排 → HTTP请求（天气API） → 数据设置 → Slack
- 复杂度：简单（4个节点）

**Webhook 处理**最常见的模式

- 最常见：表单提交、支付网络钩子、聊天集成

**HTTP API**常见模式

- 最常见：数据获取、第三方集成

**数据库操作**常见模式

- 最常见：ETL、数据同步、备份工作流

**AI智能体**使用量不断增长

- 最常见：聊天机器人、内容生成、数据分析

用 search_templates 和 get_template 从n8n-mcp工具中查找示例！

***

## 最佳实践

### 好的

- 从解决您问题的最简单模式开始
- 在构建之前规划好工作流结构
- 在所有工作流程中应用错误处理机制。
- 激活前使用样本数据进行测试
- 遵循工作流创建清单
- 使用描述性节点名称
- 记录复杂工作流程（备注字段）
- 部署后监控工作流执行情况

### ❌ 不要

- 一键构建工作流（迭代！平均每次编辑间隔56秒）
- 激活前跳过验证
- 忽略错误场景
- 能用简单模式时，优先采用复杂模式
- 参数中硬编码凭据
- 忘记处理空数据情况
- 混合多种模式，边界模糊不清
- 未经测试直接部署

***

## 总结

**关键要点**:

1. **五大核心模式** 覆盖90%以上的工作流用例
2. **Webhook 处理** 是最常见的模式
3. 使用 **工作流创建清单** 针对每个工作流程
4. **计划模式** → **选择节点** → **构建** → **验证** → **部署**
5. 与其他技能整合，实现完整工作流开发

**后续步骤**:

1. 确定您的应用场景模式
2. 阅读详细模式文件
3. 使用 n8n MCP 工具专家查找节点
4. 遵循工作流创建清单
5. 使用n8n验证专家进行验证

**相关技能**:

- n8n MCP 工具专家 - 查找与配置节点
- n8n表达式语法 - 正确编写表达式
- n8n 验证专家 - 验证并修复错误
- n8n节点配置 - 配置特定操作
