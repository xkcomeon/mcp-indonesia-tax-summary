# Claude Code MCP Server 配置指南

## 快速开始

### 方式 1：使用本地路径配置（推荐用于开发测试）

在 Claude Code 的 MCP 配置文件中添加：

```json
{
  "mcpServers": {
    "indonesia-tax-summary": {
      "command": "node",
      "args": ["/Users/kunkunxie/Downloads/印尼税务数据/mcp-tax-summary-server/index.js"]
    }
  }
}
```

### 方式 2：使用 npx 运行（需要先发布到 npm）

```json
{
  "mcpServers": {
    "indonesia-tax-summary": {
      "command": "npx",
      "args": ["-y", "@kunkunxie/mcp-indonesia-tax-summary"]
    }
  }
}
```

## 配置文件位置

### macOS/Linux
```
~/.claude/settings.json
```

### 项目级别配置
```
/path/to/your/project/.claude/settings.json
```

## 验证安装

配置完成后，在 Claude Code 中运行：
```
/list_tools
```

应该能看到 `generate_tax_summary` 和 `extract_tax_data` 两个工具。

## 使用示例

### 生成税务汇总表
```
Generate tax summary with:
- fileA: "PPh PT. KMG 2025 Txn Des 2025.xlsx"
- fileB: "VAT Overseas Services KMG 2025.xlsx"
- fileC: "Lender WHT data 2025.12 Upload.xlsx"
- fileD: "PPh PT. IFT 2025 txn apt Des 2025 (FINAL).xlsx"
- fileE: "VAT Overseas Services IFT 2025 Per Agt 23 Kode KPP 062 (FINAL).xlsx"
- output: "12 月税务汇总表.xlsx"
```

### 提取单个公司数据
```
Extract tax data for kmg company with:
- pphFile: "PPh PT. KMG 2025 Txn Des 2025.xlsx"
- vatFile: "VAT Overseas Services KMG 2025.xlsx"
```

## 故障排除

### 问题：工具未显示
- 检查 MCP 配置文件语法是否正确
- 确保 Node.js 版本 >= 18.0.0
- 确保已运行 `npm install` 安装依赖

### 问题：文件路径错误
- 使用绝对路径而非相对路径
- 确保文件路径包含完整的中文字符

### 问题：依赖缺失
```bash
cd /Users/kunkunxie/Downloads/印尼税务数据/mcp-tax-summary-server
npm install
```
