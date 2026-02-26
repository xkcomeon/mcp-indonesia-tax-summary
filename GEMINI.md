# Indonesia Tax Summary Extension

## Tool Purpose

Generate tax summary reports for Indonesian companies (KMG 印尼电销公司 and 印尼 Fintopia 公司).

This extension extracts tax data from multiple Excel files and creates a formatted summary spreadsheet with all required tax items.

---

## Usage Patterns

### Generate Full Tax Summary

Use the `generate_tax_summary` tool when you need to create a complete tax summary for both companies.

**Required Files:**
1. `fileA` - KMG PPh file (e.g., "PPh PT. KMG 2025 Txn Des 2025.xlsx")
2. `fileB` - KMG VAT file (e.g., "VAT Overseas Services KMG 2025.xlsx")
3. `fileC` - Fintopia Lender WHT file (e.g., "Lender WHT data 2025.12 Upload.xlsx")
4. `fileD` - Fintopia PPh file (e.g., "PPh PT. IFT 2025 txn apt Des 2025 (FINAL).xlsx")
5. `fileE` - Fintopia VAT file (e.g., "VAT Overseas Services IFT 2025 Per Agt 23 Kode KPP 062 (FINAL).xlsx")

**Optional:**
- `output` - Output file path (default: "税务汇总表_生成.xlsx")

### Extract Individual Company Data

Use the `extract_tax_data` tool to verify data before generating the final summary.

**For KMG:**
```
- company: "kmg"
- pphFile: "<path to KMG PPh file>"
- vatFile: "<path to KMG VAT file>" (optional)
```

**For Fintopia:**
```
- company: "fintopia"
- pphFile: "<path to Fintopia PPh file>"
- lenderWhtFile: "<path to Lender WHT file>" (optional)
- vatFile: "<path to Fintopia VAT file>" (optional)
```

---

## Examples

### Example 1: Generate December 2025 Tax Summary

```
Generate tax summary with:
- fileA: "PPh PT. KMG 2025 Txn Des 2025.xlsx"
- fileB: "VAT Overseas Services KMG 2025.xlsx"
- fileC: "Lender WHT data 2025.12 Upload.xlsx"
- fileD: "PPh PT. IFT 2025 txn apt Des 2025 (FINAL).xlsx"
- fileE: "VAT Overseas Services IFT 2025 Per Agt 23 Kode KPP 062 (FINAL).xlsx"
- output: "12 月税务汇总表.xlsx"
```

### Example 2: Verify KMG Data First

```
Before generating the summary, extract KMG data to verify:
- company: "kmg"
- pphFile: "PPh PT. KMG 2025 Txn Des 2025.xlsx"
- vatFile: "VAT Overseas Services KMG 2025.xlsx"
```

### Example 3: Monthly Tax Summary Command

```
/tax-summary

This command will prompt for the required files and generate the tax summary.
```

---

## Common Workflows

### Monthly Tax Summary Generation

1. **Collect Files**: Gather all 5 required Excel files for the month
2. **Verify Data** (Optional): Use `extract_tax_data` to verify each company's data
3. **Generate Summary**: Use `generate_tax_summary` with all files
4. **Review Output**: Check the generated Excel file for accuracy

### Data Verification Workflow

1. Extract KMG data first
2. Verify PPh 23, PPh 4(2) Sewa, and VAT Overseas values
3. Extract Fintopia data
4. Verify all tax items including Withholding Total
5. Generate final summary if all data is correct

---

## Tax Items Reference

### KMG 印尼电销公司

| Tax Item | Description |
|----------|-------------|
| pph_23 | 本地费用代扣代缴税 |
| pph_4_2_sewa | 本地房租水电代扣代缴 |
| tax_art_21_non_employee | 非员工个人所得税 |
| vat_overseas | 反向 VAT（海外费用 VAT 代扣代缴） |
| vat_local | 本地 VAT（如无则为 0） |

### 印尼 Fintopia

| Tax Item | Description |
|----------|-------------|
| pph_23 | 本地费用代扣代缴税 |
| pph_4_2_sewa | 本地房租水电代扣代缴 |
| pph_4_2_pp23 | 本地小微企业费用代扣代缴 |
| pph_4_2_konstruksi | 本地装修费用代扣代缴 |
| pph_21_non_employee | 个人第三方非员工税 |
| pph_21_peserta_kegiatan | 活动参与者代扣税 |
| local_wht | 本地代扣税 |
| pph_26 | 海外费用/利息代扣代缴 |
| pph_25 | 企业所得税预缴 |
| lender_interest_wht | 贷款人利息代扣税 |
| vat_overseas | 反向 VAT（海外费用 VAT 代扣代缴） |

---

## Best Practices

1. **Always verify file paths** before running the tool
2. **Use extract_tax_data** first if you're unsure about the data
3. **Check output file** after generation to ensure accuracy
4. **Keep original files** unchanged for audit purposes
5. **Use descriptive output filenames** (e.g., "YYYY-MM 税务汇总表.xlsx")

---

## Troubleshooting

### File Not Found

Ensure all file paths are correct and files exist. Use absolute paths if relative paths don't work.

### Missing Sheets

The Excel files must contain the required sheets:
- PPh files: `SUMMARY` sheet
- KMG VAT: `PPN JLN KMG Des 2025` sheet
- Fintopia VAT: `PPN JLN IFT Des 2025` sheet
- Lender WHT: `taxInfo  EDITED` sheet

### Incorrect Data

If extracted data seems incorrect:
1. Verify the Excel file format matches expected structure
2. Check if the month/year in the file matches the data you want
3. Use `extract_tax_data` to see raw extracted values

---

## Support

For issues or questions:
- Check the [GitHub repository](https://github.com/your-username/mcp-indonesia-tax-summary)
- Report bugs via GitHub Issues
- Contact: your-email@example.com
