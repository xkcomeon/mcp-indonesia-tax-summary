# MCP Indonesia Tax Summary Server - 发布指南

## 📋 概述

本指南详细介绍如何将印尼税务汇总插件发布到外部 MCP 插件平台，包括：
- **MCP 官方注册表** (modelcontextprotocol.io)
- **Smithery** (smithery.ai)
- **npm** (作为 Node.js 包)
- **Gemini CLI Extensions**

---

## 📁 项目结构

```
mcp-tax-summary-server/
├── index.js              # MCP 服务器入口文件
├── package.json          # npm 包配置
├── server.json           # MCP 注册表配置
├── README.md             # 项目说明文档
├── LICENSE               # 许可证文件
└── .gitignore            # Git 忽略文件
```

---

## 🚀 发布方式一：发布到 npm

### 前置准备

1. **注册 npm 账号**
   ```bash
   # 访问 https://www.npmjs.com/signup 注册
   ```

2. **本地登录 npm**
   ```bash
   npm login
   ```

3. **修改 package.json**
   
   更新以下字段为你的实际信息：
   ```json
   {
     "name": "@kunkunxie/mcp-indonesia-tax-summary",
     "author": {
       "name": "Kunkun Xie",
       "email": "your-email@example.com"
     },
     "repository": {
       "url": "https://github.com/your-username/mcp-indonesia-tax-summary.git"
     }
   }
   ```

### 发布步骤

```bash
# 1. 进入项目目录
cd mcp-tax-summary-server

# 2. 安装依赖
npm install

# 3. 测试本地运行
node index.js

# 4. 检查包内容（可选）
npm pack --dry-run

# 5. 发布到 npm
npm publish --access public
```

### 验证发布

```bash
# 查看已发布的包
npm view @kunkunxie/mcp-indonesia-tax-summary

# 安装包测试
npm install -g @kunkunxie/mcp-indonesia-tax-summary
```

---

## 🚀 发布方式二：发布到 MCP 官方注册表

### 步骤 1：准备 server.json

确保 `server.json` 文件包含所有必需字段：

```json
{
  "$schema": "https://modelcontextprotocol.io/schemas/server.json",
  "name": "Indonesia Tax Summary Server",
  "version": "1.0.0",
  "packages": [
    {
      "type": "npm",
      "name": "@kunkunxie/mcp-indonesia-tax-summary",
      "entryPoint": "index.js"
    }
  ]
}
```

### 步骤 2：选择命名空间

MCP 注册表使用命名空间来确保所有权：

| 命名空间格式 | 验证方式 | 示例 |
|-------------|---------|------|
| `io.github.username/*` | GitHub 账户验证 | `io.github.kunkunxie/indonesia-tax` |
| `com.company.*` | DNS 验证 | `com.yourcompany.tax` |
| `com.company/*` | HTTP 验证 | `com.yourcompany/tax` |

**推荐使用**: `io.github.kunkunxie/indonesia-tax-summary`

### 步骤 3：认证

#### 方式 A：GitHub OAuth（推荐）

```bash
# 使用官方 CLI 工具（如果可用）
mcp registry login
```

#### 方式 B：DNS 验证

1. 在你的域名添加 TXT 记录：
   ```
   _mcp-verification.yourdomain.com TXT "verification-token"
   ```

2. 验证通过后获得认证令牌

### 步骤 4：提交到注册表

```bash
# 使用 mcp-registry CLI（如果可用）
mcp registry publish ./server.json

# 或手动提交到 GitHub
# 访问 https://github.com/modelcontextprotocol/registry
# 提交 PR 添加你的 server.json
```

### 步骤 5：验证发布

访问 MCP 注册表查看你的服务器：
```
https://modelcontextprotocol.io/servers/io.github.kunkunxie/indonesia-tax-summary
```

---

## 🚀 发布方式三：发布到 Smithery

### 步骤 1：注册 Smithery

访问 https://smithery.ai 并注册账号

### 步骤 2：提交服务器

1. 登录 Smithery
2. 点击 "Publish Server"
3. 填写服务器信息：
   - **Name**: Indonesia Tax Summary Server
   - **Description**: MCP Server for generating Indonesia tax summary reports
   - **Repository URL**: https://github.com/your-username/mcp-indonesia-tax-summary
   - **Package**: @kunkunxie/mcp-indonesia-tax-summary

### 步骤 3：验证和发布

Smithery 会自动验证你的服务器配置，验证通过后即可发布。

---

## 🚀 发布方式四：Gemini CLI Extensions

### 步骤 1：准备扩展配置

创建 `gemini-extension.json`：

```json
{
  "name": "indonesia-tax-summary",
  "version": "1.0.0",
  "description": "Generate Indonesia tax summary reports for KMG and Fintopia companies",
  "type": "mcp-server",
  "mcpServer": {
    "command": "npx",
    "args": ["-y", "@kunkunxie/mcp-indonesia-tax-summary"],
    "env": {}
  },
  "contextFiles": [
    {
      "path": "GEMINI.md",
      "description": "Tax summary generation guidelines"
    }
  ]
}
```

### 步骤 2：创建 GEMINI.md

```markdown
# Indonesia Tax Summary Extension

## Purpose
Generate tax summary reports for Indonesian companies (KMG and Fintopia).

## Usage Patterns

### Generate Full Tax Summary
```
Use generate_tax_summary tool with all 5 required files:
- fileA: KMG PPh file
- fileB: KMG VAT file
- fileC: Fintopia Lender WHT file
- fileD: Fintopia PPh file
- fileE: Fintopia VAT file
```

### Extract Individual Company Data
```
Use extract_tax_data tool to verify data before generating summary.
```

## Examples

### Example 1: Generate December 2025 Tax Summary
- fileA: "PPh PT. KMG 2025 Txn Des 2025.xlsx"
- fileB: "VAT Overseas Services KMG 2025.xlsx"
- fileC: "Lender WHT data 2025.12 Upload.xlsx"
- fileD: "PPh PT. IFT 2025 txn apt Des 2025 (FINAL).xlsx"
- fileE: "VAT Overseas Services IFT 2025 Per Agt 23 Kode KPP 062 (FINAL).xlsx"
- output: "12 月税务汇总表.xlsx"
```

### 步骤 3：发布到 GitHub

```bash
# 初始化 Git 仓库
git init
git add .
git commit -m "Initial release: Indonesia Tax Summary Extension"

# 创建 GitHub 仓库并推送
git remote add origin https://github.com/your-username/mcp-indonesia-tax-summary.git
git push -u origin main
```

### 步骤 4：提交到 Gemini CLI Extensions 画廊

1. 访问 Gemini CLI Extensions 画廊
2. 提交你的扩展 GitHub 仓库 URL
3. 等待审核通过后即可公开显示

---

## 📝 完整的发布检查清单

### 发布前准备

- [ ] 更新 `package.json` 中的作者信息、仓库 URL
- [ ] 更新 `server.json` 中的命名空间
- [ ] 创建 `README.md` 文档
- [ ] 创建 `LICENSE` 文件（推荐 MIT）
- [ ] 测试所有功能正常工作
- [ ] 编写单元测试（可选但推荐）
- [ ] 准备截图和示例（可选）

### 发布流程

- [ ] 发布到 npm
- [ ] 发布到 MCP 官方注册表
- [ ] 发布到 Smithery
- [ ] 发布到 Gemini CLI Extensions
- [ ] 创建 GitHub Release

### 发布后验证

- [ ] 验证 npm 包可安装
- [ ] 验证 MCP 注册表可查询
- [ ] 测试在 Gemini CLI 中可用
- [ ] 收集用户反馈

---

## 🔧 常见问题

### Q1: 发布到 npm 失败 "name already taken"

**解决方案**: 修改包名，使用你的用户名作为 scope：
```json
{
  "name": "@kunkunxie/mcp-indonesia-tax-summary"
}
```

### Q2: MCP 注册表验证失败

**解决方案**: 
- 确保命名空间与你的 GitHub 用户名匹配
- 检查 `server.json` 格式是否正确
- 验证所有必填字段都已提供

### Q3: Gemini CLI 无法识别扩展

**解决方案**:
- 确保 `gemini-extension.json` 格式正确
- 检查 MCP 服务器配置
- 尝试重新安装扩展

---

## 📚 相关资源

- [MCP 官方文档](https://modelcontextprotocol.io)
- [MCP Registry](https://modelcontextprotocol.io/tools/registry/)
- [Smithery](https://smithery.ai)
- [Gemini CLI Extensions](https://blog.google/innovation-and-ai/technology/developers-tools/gemini-cli-extensions/)
- [npm 发布指南](https://docs.npmjs.com/packages-and-modules/contributing-packages-to-the-registry)

---

## 📞 支持

如有问题，请：
1. 查看本项目 GitHub Issues
2. 在相关平台提交问题
3. 联系作者：your-email@example.com

---

**祝你发布顺利！** 🎉
