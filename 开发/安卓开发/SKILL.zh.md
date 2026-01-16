---
name: moai-lang-kotlin
description: Kotlin 2.0+ 开发专家，涵盖 Ktor、协程、Compose 多平台及 Kotlin 惯用模式。适用于构建 Kotlin 服务端应用、Android 应用或多平台项目。
version: 1.1.0
category: language
modularized: false
user-invocable: false
tags:
  - kotlin
  - ktor
  - coroutines
  - compose
  - android
  - multiplatform
context7-libraries: '/ktorio/ktor, /jetbrains/compose-multiplatform, /jetbrains/exposed'
related-skills: 'moai-lang-java, moai-lang-swift'
updated: 2026-01-11T00:00:00.000Z
status: active
---
## 快速参考（30秒）

Kotlin 2.0+ 专家 - 精通 K2 编译器、协程、Ktor 框架，以及集成 Context7 的 Compose 多平台开发。

自动触发：Kotlin 文件（`.kt`, `.kts`Gradle Kotlin DSL`build.gradle.kts`, `settings.gradle.kts`)

核心能力：

- Kotlin 2.0：K2编译器、协程、Flow流、密封类、值类
- Ktor 3.0：异步HTTP服务器/客户端、WebSocket、JWT身份验证
- Exposed 0.55：支持协程的Kotlin SQL框架
- Spring Boot (Kotlin)：采用Kotlin风格的Spring WebFlux框架
- Compose 多平台：桌面、iOS、Web、Android 用户界面
- 测试框架：JUnit 5、MockK、Kotest，以及用于Flow测试的Turbine。

***

## 实施指南（5分钟）

### Kotlin 2.0 新特性

协程与流：使用`coroutineScope`配合`async`实现并行操作。通过`async`创建延迟值，随后对每个延迟值调用`await`获取结果。将结果组合到数据类中。对于响应式流，在`while`循环内使用`emit`调用创建流块。使用`delay`控制间隔时间，并通过`flowOn`指定调度器。

密封类与值类：定义一个带有泛型类型参数的密封接口。为成功情况创建数据类实现，并为无状态情况（如加载中）使用数据对象。使用@JvmInline注解配合包装基本类型的值类。通过init块添加require语句进行验证。

### Ktor 3.0 服务器

应用配置：调用embeddedServer函数，传入Netty引擎、端口及主机参数。在lambda表达式内，依次执行Koin依赖注入配置、安全设置、路由定义及内容协商配置。最后以wait参数设为true启动服务器。

对于Koin配置，需安装Koin插件并通过单例声明定义模块。在安全方面，安装Authentication插件并配置JWT，包括领域、验证器及验证回调。针对内容协商，安装ContentNegotiation并配置JSON格式支持。

路由认证配置：在应用上定义路由函数。在路由块内，使用route处理路径前缀。通过post和call.receive创建无需认证的端点以接收请求体。对受保护路由使用带验证器名称的authenticate块。在路由块内，通过call.parameters定义get端点处理路径/查询参数。使用call.respond返回状态码和响应体。

### 暴露的SQL框架

表与实体：定义继承自LongIdTable的对象并指定表名。使用varchar、enumerationByName和timestamp函数声明列。通过uniqueIndex()设置唯一索引，并采用defaultExpression定义默认值。

创建继承自LongEntity的实体类，其伴生对象继承LongEntityClass。使用by语法声明属性，并通过表列引用进行委托。创建toModel函数以将实体映射到领域模型。

协程仓储层实现：创建接收数据库参数的仓储实现类。实现挂起函数，在dbQuery辅助函数中封装Exposed操作。使用findById进行单实体查询，Entity.new进行数据插入。通过newSuspendedTransaction函数配合IO调度器定义私有dbQuery函数。

### Spring Boot 与 Kotlin

WebFlux控制器：使用@RestController和@RequestMapping注解类。通过@GetMapping和@PostMapping为端点创建挂起函数。使用map转换实体以返回集合的Flow。通过ResponseEntity返回状态码。使用@Valid进行请求验证。

***

## 高级模式

### Compose 多平台

共享UI组件：创建@Composable函数，接收ViewModel和回调参数。使用collectAsState将uiState收集为状态。通过when表达式处理密封状态，分别展示加载中、成功和错误状态对应的不同可组合界面。

针对列表项，创建采用Modifier.fillMaxWidth修饰符和可点击属性的Card可组合项。使用带内边距的Row布局，采用CircleShape裁剪的AsyncImage加载头像，并通过Column配合MaterialTheme.typography排版规范展示文本内容。

### 使用MockK进行测试

创建使用Mockk进行依赖模拟的测试类。在声明时通过模拟对象初始化服务。使用@Test配合runTest进行协程测试。采用coEvery与coAnswers实现带延迟的异步模拟。使用assertThat进行断言。对于Flow测试，通过toList收集发射项并验证其大小与内容。

### Gradle 构建配置

使用插件块并指定kotlin("jvm")和kotlin("plugin.serialization")的版本字符串。添加ktor.plugin的id。在kotlin块中配置jvmToolchain。在dependencies块中添加ktor服务器模块、kotlinx协程、exposed模块和postgresql驱动。添加用于测试的mockk、coroutines-test和turbine依赖。

***

## Context7 集成

最新文档的库映射：

- `/ktorio/ktor` - Ktor 3.0 服务器/客户端文档
- `/jetbrains/exposed` - 暴露的SQL框架
- `/JetBrains/kotlin` - Kotlin 2.0 语言参考
- `/Kotlin/kotlinx.coroutines` - 协程库
- `/jetbrains/compose-multiplatform` - Compose 多平台
- `/arrow-kt/arrow` - 箭头函数式编程

用法：调用 mcp__context7__get_library_docs 函数时，需提供 context7CompatibleLibraryID 以指定兼容库，主题字符串用于限定具体领域，以及令牌参数来控制响应内容的长度。

***

## 何时使用 Kotlin

使用Kotlin When：

- 开发Android应用程序（官方语言）
- 使用Ktor构建现代化服务器应用程序
- 偏爱简洁、富有表现力的语法
- 使用协程与Flow构建响应式服务
- 创建多平台应用程序（iOS、桌面端、网页端）
- 需要完整的Java互操作性

考虑替代方案的情况包括：

- 遗留Java代码库，需进行最小改动。
- 大数据处理流水线（优先使用Scala配合Spark）

***

## 兼容性良好

- `moai-lang-java` - Java互操作性与Spring Boot模式
- `moai-domain-backend` - REST API、GraphQL、微服务架构
- `moai-domain-database` - JPA、Exposed、R2DBC 模式
- `moai-quality-testing` - JUnit 5、MockK、TestContainers 集成
- `moai-infra-docker` - JVM容器优化

***

## 故障排除

K2编译器：在gradle.properties中添加kotlin.experimental.tryK2=true。清理.gradle目录以进行完整重建。

协程：在挂起上下文中避免使用runBlocking。对于阻塞操作，请使用Dispatchers.IO。

Ktor：确保已安装ContentNegotiation。检查JWT验证器配置。验证路由层级结构。

已暴露：确保所有数据库操作在事务上下文中执行。注意避免在事务外进行延迟实体加载。

***

## 高级文档

如需全面的参考资料：

- [参考文档.md](reference.md) 完整生态系统，Context7映射，测试模式，性能
- [示例.md](examples.md) - 生产就绪代码示例，Ktor框架，Compose声明式UI，Android设计模式

***

最后更新：2026年1月11日 &#x20;
状态：生产就绪（版本1.1.0）
