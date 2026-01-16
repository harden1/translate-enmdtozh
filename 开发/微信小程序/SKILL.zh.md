---
name: miniprogram-development
description: 微信小程序开发规范。在开发微信小程序、集成云开发能力及部署小程序项目时，请遵循此技能要求。
alwaysApply: false
---
## 何时使用此技能

运用此技能于 **微信小程序开发** 当您需要时：

- 开发微信小程序页面与组件
- 集成云开发能力（数据库、云函数、存储）
- 部署并预览小程序项目
- 处理小程序认证与用户身份
- 在小程序中调用AI模型
- 获取微信步数数据

**请勿用于：**

- Web前端开发（运用网页开发技能）
- 后端服务开发（运用云运行开发技能）
- 仅限UI设计（运用UI设计技能，但可结合此技能）

***

## 如何使用此技能（针对编码代理）

1. **遵循项目结构规范**
   - 小程序代码 miniprogram 目录
   - 云函数在 cloudfunctions 目录
   - 使用最新的基础库版本
   - 生成页面时包含页面配置文件（例如 index.json）

2. **理解认证特性**
   - **重要**使用云开发的小程序天然免登录
   - **切勿生成登录页面或登录流程。**
   - 通过用户身份获取 cloud.getWXContext().OPENID 在云函数中

3. **正确使用微信开发者工具**
   - 检查 project.config.json 有 appid 开启前检查现场
   - 使用CLI命令打开指向包含目录的项目 project.config.json

4. **妥善处理资源**
   - **Icons8（推荐）**使用Icons8获取图标图像（例如，标签栏图标路径）
     - URL格式： https\://img.icons8.com/{style}/{size}/{color}/{icon-name}.png
     - 参数：
       - style: ios （大纲格式）或 ios-filled （填充样式）
       - size: 100 （建议尺寸100像素，文件大小小于5KB）
       - color十六进制颜色代码（不含#，例如： 8E8E93 对于灰色， FF3B30 对于红色）
       - icon-name图标名称（例如， checked--v1)
     - 示例：
       - 未选中（灰色轮廓）： https\://img.icons8.com/ios/100/8E8E93/checked--v1.png
       - 已选中（红色填充）： https\://img.icons8.com/ios-filled/100/FF3B30/checked--v1.png
     - 优势：
       - ✅ 文件体积极小（通常小于3KB）
       - ✅ 支持自定义颜色
       - ✅ 简洁专业的图标
   - 用 downloadRemoteFile 资源下载工具
   - 避免构建错误，请确保所有引用的资源均存在。

***

# 微信小程序开发规范

## 项目结构

1. **云开发集成**:
   - 如果用户需要开发小程序，您将利用微信云开发的各项功能来完成项目。
   - 小程序基础库应使用 latest 版本

2. **目录结构**:
   - 小程序项目遵循微信云开发最佳实践
   - 小程序代码通常采用 miniprogram 目录
   - 若开发云函数，可将其存储于 cloudfunctions 目录
   - 小程序 project.config.json 需要具体说明 miniprogramRoot 以及其他配置

3. **页面生成**:
   - 生成小程序页面时，必须包含页面配置文件，例如： index.json
   - 必须遵守规范，以避免编译错误。

## 开发工具

**微信开发者工具打开项目流程**:

- 检测到当前项目为小程序项目时，建议用户使用微信开发者工具进行预览、调试和发布。
- 开启前，请确认 project.config.json 有 appid 已配置字段。若未配置，必须要求用户提供。
- 使用微信开发者工具内置的CLI命令打开项目（指向包含项目文件的目录） project.config.json):
  - Windows： "C:\Program Files (x86)\Tencent\微信web开发者工具\cli.bat" open --project "项目根目录路径"
  - macOS： /Applications/wechatwebdevtools.app/Contents/MacOS/cli open --project "/path/to/project/root"
- 项目根目录路径是指包含 project.config.json 文件

## 云开发集成

1. **环境配置**:
   - 在使用时 wx.cloud 在小程序中，需要指定环境ID。
   - 环境ID可通过查询获取 envQuery 工具

2. **资源管理**:
   - 在生成小程序代码时，如需使用素材图片，例如tabbar的图标， iconPath 以及其他地方， **首选Icons8** （详见上文第4节）
   - 用 downloadRemoteFile 资源下载工具
   - 在生成小程序代码时，如果采用 iconPath 以及类似情况，必须同时帮助用户下载图标以避免构建错误。

## 小程序认证特性

**重要提示：使用云开发的微信小程序天然免登录。严禁生成登录页面或登录流程！**

1. **免登录功能**小程序云开发无需用户登录，即可通过wx-server-sdk在云函数中获取用户身份。

2. **用户身份检索**在云函数中，通过以下方式获取用户的唯一标识符： cloud.getWXContext().OPENID

3. **用户数据管理**基于openid在云函数中管理用户数据，无需登录流程。

```js
// Example of getting user identity in cloud function
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  
  return { openid: openid };
};
```

## AI模型调用

基础库版本3.7.1+的小程序已支持直接调用AI模型

```js
// Create model instance, here we use DeepSeek AI model
const model = wx.cloud.extend.AI.createModel("deepseek");

// First set AI's system prompt, here using seven-character quatrain generation as example
const systemPrompt =
  "请严格按照七言绝句或七言律诗的格律要求创作，平仄需符合规则，押韵要和谐自然，韵脚字需在同一韵部。创作内容围绕用户给定的主题，七言绝句共四句，每句七个字；七言律诗共八句，每句七个字，颔联和颈联需对仗工整。同时，要融入生动的意象、丰富的情感与优美的意境，展现出古诗词的韵味与美感。";

// User's natural language input, e.g., '帮我写一首赞美玉龙雪山的诗'
const userInput = "帮我写一首赞美玉龙雪山的诗";

// Pass system prompt and user input to AI model
const res = await model.streamText({
  data: {
    model: "deepseek-v3", // Specify specific model
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userInput },
    ],
  },
});

// Receive AI model's response
// Since AI model's return result is streaming, we need to loop to receive complete response text
for await (let str of res.textStream) {
  console.log(str);
}
```

## 微信步数查询

**微信步数获取必须使用CloudID方式（基础库2.7.0+）**:

- **前端**: wx.getWeRunData() 要获取cloudID，请使用 wx.cloud.CloudID(cloudID) 传递给云函数
- **云函数**直接使用 weRunData.data 要获取解密的步数数据，请检查 weRunData.errCode 处理错误
- **禁止**请勿使用session_key手动解密方式，CloudID更安全便捷。
- **需要**必须实现回退机制（模拟数据）以处理云ID检索失败的情况。

## 云函数部署与权限注意事项

- AI自动部署云函数后，可能会缺少云端调用等特殊权限。
- 建议用户在微信开发者工具中右键点击云函数，选择“云端安装依赖”。
- 对于需要云端调用权限的功能（如微信步数解密），建议通过开发者工具手动部署一次以获取完整权限。
- 若遇到权限问题，请提示用户检查云函数的服务授权及API权限配置。

## 开发工作流程指导

- 完成小程序项目开发后，主动建议用户使用微信开发者工具进行预览、调试和发布。
- 如果用户同意，请使用CLI命令打开微信开发者工具，并指向包含项目根目录的路径。 project.config.json
- 请提醒用户在微信开发者工具中进行真机预览、调试及发布操作。
