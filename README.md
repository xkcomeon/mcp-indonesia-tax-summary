# MCP Indonesia Tax Summary Server

[![npm version](https://img.shields.io/npm/v/@kunkunxie/mcp-indonesia-tax-summary.svg)](https://www.npmjs.com/package/@kunkunxie/mcp-indonesia-tax-summary)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

MCP Server for generating Indonesia tax summary reports for KMG and Fintopia companies.

## 📋 Overview

This MCP server provides tools for extracting tax data from Indonesian company Excel files and generating formatted tax summary spreadsheets.

### Supported Companies

- **KMG 印尼电销公司** (PT. KMG)
- **印尼 Fintopia 公司** (PT. IFT)

## 🚀 Installation

### Via npm

```bash
npm install -g @kunkunxie/mcp-indonesia-tax-summary
```

### Via npx (no installation required)

```bash
npx @kunkunxie/mcp-indonesia-tax-summary
```

## 🔧 Configuration

### Claude Code（本地项目开发配置）

**方式 1：项目级别配置**（推荐）

在项目根目录创建 `.claude/settings.json`：

```json
{
  "mcpServers": {
    "indonesia-tax-summary": {
      "command": "node",
      "args": ["/absolute/path/to/mcp-tax-summary-server/index.js"]
    }
  }
}
```

**方式 2：全局配置**

在 `~/.claude/settings.json` 中添加：

```json
{
  "mcpServers": {
    "indonesia-tax-summary": {
      "command": "node",
      "args": ["/absolute/path/to/mcp-tax-summary-server/index.js"]
    }
  }
}
```

### Claude Desktop

Add to your `claude_desktop_config.json`:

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

### Gemini CLI

Add to your `gemini.json` or `~/.gemini/settings.json`:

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

## 🛠️ Available Tools

### 1. generate_tax_summary

Generate a complete tax summary report for both KMG and Fintopia companies.

**Parameters:**

| Parameter | Required | Description |
|-----------|----------|-------------|
| `fileA` | Yes | KMG PPh file path |
| `fileB` | Yes | KMG VAT file path |
| `fileC` | Yes | Fintopia Lender WHT file path |
| `fileD` | Yes | Fintopia PPh file path |
| `fileE` | Yes | Fintopia VAT file path |
| `output` | No | Output file path (default: `税务汇总表_生成.xlsx`) |

**Example:**

```
Generate tax summary with:
- fileA: "PPh PT. KMG 2025 Txn Des 2025.xlsx"
- fileB: "VAT Overseas Services KMG 2025.xlsx"
- fileC: "Lender WHT data 2025.12 Upload.xlsx"
- fileD: "PPh PT. IFT 2025 txn apt Des 2025 (FINAL).xlsx"
- fileE: "VAT Overseas Services IFT 2025 Per Agt 23 Kode KPP 062 (FINAL).xlsx"
- output: "12 月税务汇总表.xlsx"
```

### 2. extract_tax_data

Extract tax data from individual company files without generating the summary.

**Parameters:**

| Parameter | Required | Description |
|-----------|----------|-------------|
| `company` | Yes | Company name: `kmg` or `fintopia` |
| `pphFile` | Yes | PPh file path |
| `vatFile` | No | VAT file path |
| `lenderWhtFile` | No | Lender WHT file path (for fintopia) |

**Example:**

```
Extract tax data for kmg company with:
- pphFile: "PPh PT. KMG 2025 Txn Des 2025.xlsx"
- vatFile: "VAT Overseas Services KMG 2025.xlsx"
```

## 📊 Extracted Tax Items

### KMG 印尼电销公司

| Tax Code | Tax Name | Source |
|----------|----------|--------|
| `pph_23` | 本地费用代扣代缴税 | PPh File |
| `pph_4_2_sewa` | 本地房租水电代扣代缴 | PPh File |
| `tax_art_21_non_employee` | 非员工个人所得税 | PPh File |
| `vat_overseas` | 反向 VAT（海外费用 VAT 代扣代缴） | VAT File |
| `vat_local` | 本地 VAT | N/A |

### 印尼 Fintopia

| Tax Code | Tax Name | Source |
|----------|----------|--------|
| `pph_23` | 本地费用代扣代缴税 | PPh File |
| `pph_4_2_sewa` | 本地房租水电代扣代缴 | PPh File |
| `pph_4_2_pp23` | 本地小微企业费用代扣代缴 | PPh File |
| `pph_4_2_konstruksi` | 本地装修费用代扣代缴 | PPh File |
| `pph_21_non_employee` | 个人第三方非员工税 | PPh File |
| `pph_21_peserta_kegiatan` | 活动参与者代扣税 | PPh File |
| `local_wht` | 本地代扣税 | PPh File |
| `pph_26` | 海外费用/利息代扣代缴 | PPh File |
| `pph_25` | 企业所得税预缴 | PPh File |
| `lender_interest_wht` | 贷款人利息代扣税 | Lender WHT File |
| `vat_overseas` | 反向 VAT（海外费用 VAT 代扣代缴） | VAT File |

## 📤 Output Format

The generated Excel file contains:

| Column | Description |
|--------|-------------|
| 公司 | Company name |
| 税种 | Tax item name |
| 金额 | Amount (IDR) |
| 币种 | Currency (IDR) |

### Styling

- **Header row**: Blue background, white font, bold
- **Amount column**: Right-aligned, thousand separator
- **Total rows**: Orange background, bold font
- **All cells**: Thin borders

## 🔍 Resources

This server exposes the following resources:

- `tax://kmg/schema` - KMG tax data schema
- `tax://fintopia/schema` - Fintopia tax data schema

## 📋 Requirements

- Node.js >= 18.0.0
- Excel files must be in `.xlsx` format
- Required sheets must exist in the Excel files

## 🏗️ Development

### Local Development

```bash
# Clone the repository
git clone https://github.com/your-username/mcp-indonesia-tax-summary.git
cd mcp-indonesia-tax-summary

# Install dependencies
npm install

# Run in development mode
npm run dev

# Run tests
npm test
```

### Build and Test

```bash
# Build (if applicable)
npm run build

# Test locally
node index.js
```

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/your-username/mcp-indonesia-tax-summary/issues)
- **Email**: your-email@example.com

## 🔗 Links

- [npm Package](https://www.npmjs.com/package/@kunkunxie/mcp-indonesia-tax-summary)
- [MCP Registry](https://modelcontextprotocol.io)
- [Smithery](https://smithery.ai/server/@kunkunxie/mcp-indonesia-tax-summary)
