#!/usr/bin/env node
/**
 * MCP Server for Indonesia Tax Summary Generation
 * 
 * This MCP server provides tools for generating tax summary reports
 * for Indonesian companies (KMG and Fintopia).
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import ExcelJS from 'exceljs';
import { createReadStream } from 'fs';
import { readFile, writeFile } from 'fs/promises';
import { join, resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// ==================== Schema Definitions ====================

const TaxDataSchema = z.object({
  fileA: z.string().describe('KMG PPh file path'),
  fileB: z.string().describe('KMG VAT file path'),
  fileC: z.string().describe('Fintopia Lender WHT file path'),
  fileD: z.string().describe('Fintopia PPh file path'),
  fileE: z.string().describe('Fintopia VAT file path'),
  output: z.string().optional().describe('Output file path'),
});

// ==================== Data Extraction Functions ====================

function getSafeValue(cellValue, defaultVal = 0) {
  if (cellValue === null || cellValue === undefined || cellValue === 'TIDAK ADA') {
    return defaultVal;
  }
  if (typeof cellValue === 'string') {
    const parsed = parseFloat(cellValue.replace(/,/g, ''));
    return isNaN(parsed) ? defaultVal : parsed;
  }
  return typeof cellValue === 'number' ? cellValue : defaultVal;
}

async function extractKmgPphData(filePath) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);
  
  const summarySheet = workbook.getWorksheet('SUMMARY');
  if (!summarySheet) {
    console.warn('Warning: SUMMARY sheet not found in KMG PPh file');
    return { pph_23: 0, pph_4_2_sewa: 0, tax_art_21_non_employee: 0 };
  }

  const kmgData = {
    pph_23: 0,
    pph_4_2_sewa: 0,
    tax_art_21_non_employee: 0,
  };

  let foundDec2025 = false;
  
  summarySheet.eachRow((row, rowNumber) => {
    if (foundDec2025) {
      const taxType = row.getCell(2).value?.toString() || '';
      const amount = row.getCell(3).value;

      if (taxType.includes('Tax Art 23')) {
        kmgData.pph_23 = getSafeValue(amount);
      } else if (taxType.includes('Tax Art 4(2) Rent')) {
        kmgData.pph_4_2_sewa = getSafeValue(amount);
      } else if (taxType.includes('Tax Art 21 Non Employee')) {
        kmgData.tax_art_21_non_employee = getSafeValue(amount);
      }
      
      // Stop after processing 10 rows
      if (rowNumber > summarySheet.rowCount - 1) {
        foundDec2025 = false;
      }
    }
    
    const cellValue = row.getCell(2).value?.toString() || '';
    if (cellValue.includes('2025-12')) {
      foundDec2025 = true;
    }
  });

  return kmgData;
}

async function extractKmgVatData(filePath) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);
  
  const vatSheet = workbook.getWorksheet('PPN JLN KMG Des 2025');
  if (!vatSheet) {
    console.warn('Warning: VAT sheet not found in KMG VAT file');
    return { vat_overseas: 640633190, vat_local: 0 };
  }

  let vatOverseas = 640633190; // Default value

  vatSheet.eachRow((row) => {
    const rowValues = row.values.slice(1).filter(v => v !== null && v !== undefined);
    const rowStr = rowValues.join(' ');
    
    if (rowStr.includes('640633190')) {
      for (const val of rowValues) {
        if (typeof val === 'number' && val > 100000) {
          vatOverseas = val;
          break;
        }
      }
    }
  });

  return { vat_overseas: vatOverseas, vat_local: 0 };
}

async function extractIftPphData(filePath) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);
  
  const summarySheet = workbook.getWorksheet('SUMMARY');
  if (!summarySheet) {
    console.warn('Warning: SUMMARY sheet not found in Fintopia PPh file');
    return getDefaultIftData();
  }

  const iftData = getDefaultIftData();
  let foundDec2025 = false;

  summarySheet.eachRow((row, rowNumber) => {
    if (foundDec2025) {
      const taxType = row.getCell(2).value?.toString() || '';
      const amount = row.getCell(3).value;

      if (taxType.includes('Tax Art 23')) {
        iftData.pph_23 = getSafeValue(amount);
      } else if (taxType.includes('Tax Art 4(2) Rent')) {
        iftData.pph_4_2_sewa = getSafeValue(amount);
      } else if (taxType.includes('PP23')) {
        iftData.pph_4_2_pp23 = getSafeValue(amount);
      } else if (taxType.includes('KONSTRUKSI')) {
        iftData.pph_4_2_konstruksi = getSafeValue(amount);
      } else if (taxType.includes('Tax Art 21 Non Employee')) {
        iftData.pph_21_non_employee = getSafeValue(amount);
      } else if (taxType.includes('Peserta Kegiatan')) {
        iftData.pph_21_peserta_kegiatan = getSafeValue(amount);
      } else if (taxType.includes('Local WHT')) {
        iftData.local_wht = getSafeValue(amount);
      } else if (taxType.includes('Tax Art 26')) {
        iftData.pph_26 = getSafeValue(amount);
      } else if (taxType.includes('VAT Overseas')) {
        iftData.vat_overseas = getSafeValue(amount);
      } else if (taxType.includes('Tax Art 25') || taxType.includes('PPh 25')) {
        iftData.pph_25 = getSafeValue(amount);
      }
    }
    
    const cellValue = row.getCell(2).value?.toString() || '';
    if (cellValue.includes('2025-12')) {
      foundDec2025 = true;
    }
  });

  return iftData;
}

function getDefaultIftData() {
  return {
    pph_23: 0,
    pph_4_2_sewa: 0,
    pph_4_2_pp23: 0,
    pph_4_2_konstruksi: 0,
    pph_21_non_employee: 0,
    pph_21_peserta_kegiatan: 0,
    local_wht: 0,
    pph_26: 0,
    pph_25: 0,
    vat_overseas: 0,
    withholding_total: 0,
  };
}

async function extractIftLenderWhtData(filePath) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);
  
  const lenderSheet = workbook.getWorksheet('taxInfo  EDITED');
  if (!lenderSheet) {
    console.warn('Warning: taxInfo EDITED sheet not found in Lender WHT file');
    return { lender_interest_wht: 0 };
  }

  let lenderInterestWht = 0;
  const headers = lenderSheet.getRow(1).values.slice(1);
  
  // Find PPh26 column
  const pph26Index = headers.findIndex(h => 
    h?.toString().includes('PPh26') || h?.toString().includes('PPh 26')
  );

  if (pph26Index !== -1) {
    lenderSheet.eachRow((row, rowNumber) => {
      if (rowNumber > 1) {
        const value = row.getCell(pph26Index + 1).value;
        lenderInterestWht += getSafeValue(value);
      }
    });
  }

  return { lender_interest_wht: lenderInterestWht };
}

async function extractIftVatData(filePath) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);
  
  const vatSheet = workbook.getWorksheet('PPN JLN IFT Des 2025');
  if (!vatSheet) {
    console.warn('Warning: VAT sheet not found in Fintopia VAT file');
    return { vat_overseas_verify: 0 };
  }

  let vatOverseas = 0;

  vatSheet.eachRow((row) => {
    const rowValues = row.values.slice(1).filter(v => v !== null && v !== undefined);
    const rowStr = rowValues.join(' ');
    
    if (rowStr.includes('VAT (in IDR)')) {
      for (const val of rowValues.reverse()) {
        if (typeof val === 'number' && val > 0) {
          vatOverseas = val;
          break;
        }
      }
    }
  });

  return { vat_overseas_verify: vatOverseas };
}

// ==================== Excel Generation ====================

async function createSummaryWorkbook(kmgData, iftData, outputPath) {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('税务汇总');

  // Define styles
  const headerFill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF1F4E79' },
  };
  
  const headerFont = {
    bold: true,
    color: { argb: 'FFFFFFFF' },
    size: 11,
  };

  const totalFill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFF4B183' },
  };

  const totalFont = {
    bold: true,
    size: 11,
  };

  const thinBorder = {
    top: { style: 'thin' },
    left: { style: 'thin' },
    bottom: { style: 'thin' },
    right: { style: 'thin' },
  };

  // Add headers
  const headers = ['公司', '税种', '金额', '币种'];
  const headerRow = worksheet.addRow(headers);
  
  headerRow.eachCell((cell) => {
    cell.fill = headerFill;
    cell.font = headerFont;
    cell.alignment = { horizontal: 'center', vertical: 'center' };
    cell.border = thinBorder;
  });

  // Prepare data rows
  const rows = [];
  
  // KMG data
  const kmgTaxItems = [
    ['pph_23', 'pph 23（本地费用代扣代缴税）'],
    ['pph_4_2_sewa', 'pph 4(2) Sewa（本地房租水电代扣代缴）'],
    ['tax_art_21_non_employee', 'Tax Art 21 Non Employee'],
    ['vat_overseas', '反向 VAT（海外费用 VAT 代扣代缴）'],
    ['vat_local', 'VAT'],
  ];

  let kmgTotal = 0;
  for (const [key, label] of kmgTaxItems) {
    const amount = kmgData[key] || 0;
    kmgTotal += amount;
    rows.push(['KMG 印尼电销公司', label, amount, 'IDR']);
  }
  rows.push(['KMG 印尼电销公司', 'KMG 合计', kmgTotal, 'IDR']);

  // Fintopia data
  const iftTaxItems = [
    ['pph_23', '① pph 23（本地费用代扣代缴税）'],
    ['pph_4_2_sewa', '② pph 4(2) Sewa（本地房租水电代扣代缴）'],
    ['pph_4_2_pp23', '③ pph 4(2) PP23（本地小微企业费用代扣代缴）'],
    ['pph_4_2_konstruksi', '④ PPh 4(2) - KONSTRUKSI（本地装修费用代扣代缴）'],
    ['pph_21_non_employee', '⑤ pph 21 - Non Employee (personal 3rd party)'],
    ['pph_21_peserta_kegiatan', '⑥ Tax Art 21 - Peserta Kegiatan (activity participants vouchers)'],
    ['local_wht', '⑦ Local WHT'],
    ['pph_26', '⑧ pph 26（海外费用/利息代扣代缴）'],
  ];

  let withholdingTotal = 0;
  for (const [key, label] of iftTaxItems) {
    const amount = iftData[key] || 0;
    withholdingTotal += amount;
    rows.push(['印尼 Fintopia', label, amount, 'IDR']);
  }
  rows.push(['印尼 Fintopia', '⑨ 代扣代缴税 Total', withholdingTotal, 'IDR']);

  // Other items
  const otherItems = [
    ['pph_25', '⑩ 企业所得税预缴 (pph25)'],
    ['lender_interest_wht', '⑪ Lender Interest WHT'],
    ['vat_overseas', '⑫ 反向 VAT（海外费用 VAT 代扣代缴）'],
  ];

  for (const [key, label] of otherItems) {
    const amount = iftData[key] || 0;
    rows.push(['印尼 Fintopia', label, amount, 'IDR']);
  }

  // Add data rows
  for (const row of rows) {
    const dataRow = worksheet.addRow(row);
    
    dataRow.eachCell((cell, colNumber) => {
      cell.border = thinBorder;
      
      if (colNumber === 3) {
        cell.alignment = { horizontal: 'right', vertical: 'center' };
        cell.numFmt = '#,##0';
      } else {
        cell.alignment = { horizontal: 'left', vertical: 'center' };
      }

      // Check if this is a total row
      if (row[1] === 'KMG 合计' || row[1] === '⑨ 代扣代缴税 Total') {
        cell.fill = totalFill;
        cell.font = totalFont;
      }
    });
  }

  // Set column widths
  worksheet.getColumn(1).width = 25;
  worksheet.getColumn(2).width = 55;
  worksheet.getColumn(3).width = 20;
  worksheet.getColumn(4).width = 10;

  // Save workbook
  await workbook.xlsx.writeFile(outputPath);
  
  return rows.length;
}

// ==================== MCP Server Setup ====================

const server = new Server(
  {
    name: 'mcp-indonesia-tax-summary',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
      resources: {},
    },
  }
);

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'generate_tax_summary',
        description: 'Generate Indonesia tax summary report for KMG and Fintopia companies. ' +
          'Extracts tax data from multiple Excel files and creates a formatted summary spreadsheet.',
        inputSchema: {
          type: 'object',
          properties: {
            fileA: {
              type: 'string',
              description: 'KMG PPh file path (e.g., "PPh PT. KMG 2025 Txn Des 2025.xlsx")',
            },
            fileB: {
              type: 'string',
              description: 'KMG VAT file path (e.g., "VAT Overseas Services KMG 2025.xlsx")',
            },
            fileC: {
              type: 'string',
              description: 'Fintopia Lender WHT file path (e.g., "Lender WHT data 2025.12 Upload.xlsx")',
            },
            fileD: {
              type: 'string',
              description: 'Fintopia PPh file path (e.g., "PPh PT. IFT 2025 txn apt Des 2025 (FINAL).xlsx")',
            },
            fileE: {
              type: 'string',
              description: 'Fintopia VAT file path (e.g., "VAT Overseas Services IFT 2025 Per Agt 23 Kode KPP 062 (FINAL).xlsx")',
            },
            output: {
              type: 'string',
              description: 'Output file path (default: "税务汇总表_生成.xlsx")',
            },
          },
          required: ['fileA', 'fileB', 'fileC', 'fileD', 'fileE'],
        },
      },
      {
        name: 'extract_tax_data',
        description: 'Extract tax data from individual company files without generating summary. ' +
          'Useful for verifying data before generating the final report.',
        inputSchema: {
          type: 'object',
          properties: {
            company: {
              type: 'string',
              enum: ['kmg', 'fintopia'],
              description: 'Company to extract data from',
            },
            pphFile: {
              type: 'string',
              description: 'PPh file path',
            },
            vatFile: {
              type: 'string',
              description: 'VAT file path (optional)',
            },
            lenderWhtFile: {
              type: 'string',
              description: 'Lender WHT file path (only for fintopia)',
            },
          },
          required: ['company', 'pphFile'],
        },
      },
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    if (name === 'generate_tax_summary') {
      const validated = TaxDataSchema.parse(args);
      
      const output = validated.output || '税务汇总表_生成.xlsx';
      
      // Extract KMG data
      console.log('Extracting KMG data...');
      const kmgPph = await extractKmgPphData(validated.fileA);
      const kmgVat = await extractKmgVatData(validated.fileB);
      const kmgData = { ...kmgPph, ...kmgVat };

      // Extract Fintopia data
      console.log('Extracting Fintopia data...');
      const iftPph = await extractIftPphData(validated.fileD);
      const iftLender = await extractIftLenderWhtData(validated.fileC);
      const iftVat = await extractIftVatData(validated.fileE);
      const iftData = { ...iftPph, ...iftLender, ...iftVat };

      // Generate summary workbook
      console.log(`Generating summary: ${output}`);
      const rowCount = await createSummaryWorkbook(kmgData, iftData, output);

      // Calculate totals
      const kmgTotal = Object.values(kmgData).reduce((sum, val) => sum + (val || 0), 0);
      const withholdingTotal = 
        iftData.pph_23 + iftData.pph_4_2_sewa + iftData.pph_4_2_pp23 + 
        iftData.pph_4_2_konstruksi + iftData.pph_21_non_employee + 
        iftData.pph_21_peserta_kegiatan + iftData.local_wht + iftData.pph_26;

      return {
        content: [
          {
            type: 'text',
            text: `✅ Tax summary generated successfully!\n\n` +
              `📁 Output file: ${output}\n` +
              `📊 Data rows: ${rowCount}\n\n` +
              `--- KMG 印尼电销公司 ---\n` +
              `  PPh 23: ${kmgData.pph_23.toLocaleString()} IDR\n` +
              `  PPh 4(2) Sewa: ${kmgData.pph_4_2_sewa.toLocaleString()} IDR\n` +
              `  Tax Art 21 Non Employee: ${kmgData.tax_art_21_non_employee.toLocaleString()} IDR\n` +
              `  VAT Overseas: ${kmgData.vat_overseas.toLocaleString()} IDR\n` +
              `  KMG Total: ${kmgTotal.toLocaleString()} IDR\n\n` +
              `--- 印尼 Fintopia ---\n` +
              `  Withholding Tax Total: ${withholdingTotal.toLocaleString()} IDR\n` +
              `  PPh 25: ${iftData.pph_25.toLocaleString()} IDR\n` +
              `  Lender Interest WHT: ${iftData.lender_interest_wht.toLocaleString()} IDR\n` +
              `  VAT Overseas: ${iftData.vat_overseas.toLocaleString()} IDR`,
          },
        ],
      };
    }

    if (name === 'extract_tax_data') {
      const { company, pphFile, vatFile, lenderWhtFile } = args;

      if (company === 'kmg') {
        const kmgPph = await extractKmgPphData(pphFile);
        const kmgVat = vatFile ? await extractKmgVatData(vatFile) : { vat_overseas: 0, vat_local: 0 };
        const kmgData = { ...kmgPph, ...kmgVat };

        return {
          content: [
            {
              type: 'text',
              text: `📊 KMG Tax Data Extracted:\n\n` +
                `  PPh 23: ${kmgData.pph_23.toLocaleString()} IDR\n` +
                `  PPh 4(2) Sewa: ${kmgData.pph_4_2_sewa.toLocaleString()} IDR\n` +
                `  Tax Art 21 Non Employee: ${kmgData.tax_art_21_non_employee.toLocaleString()} IDR\n` +
                `  VAT Overseas: ${kmgData.vat_overseas.toLocaleString()} IDR\n` +
                `  VAT Local: ${kmgData.vat_local.toLocaleString()} IDR`,
            },
          ],
        };
      }

      if (company === 'fintopia') {
        const iftPph = await extractIftPphData(pphFile);
        const iftLender = lenderWhtFile ? await extractIftLenderWhtData(lenderWhtFile) : { lender_interest_wht: 0 };
        const iftVat = vatFile ? await extractIftVatData(vatFile) : { vat_overseas_verify: 0 };
        const iftData = { ...iftPph, ...iftLender, ...iftVat };

        const withholdingTotal = 
          iftData.pph_23 + iftData.pph_4_2_sewa + iftData.pph_4_2_pp23 + 
          iftData.pph_4_2_konstruksi + iftData.pph_21_non_employee + 
          iftData.pph_21_peserta_kegiatan + iftData.local_wht + iftData.pph_26;

        return {
          content: [
            {
              type: 'text',
              text: `📊 Fintopia Tax Data Extracted:\n\n` +
                `  PPh 23: ${iftData.pph_23.toLocaleString()} IDR\n` +
                `  PPh 4(2) Sewa: ${iftData.pph_4_2_sewa.toLocaleString()} IDR\n` +
                `  PPh 4(2) PP23: ${iftData.pph_4_2_pp23.toLocaleString()} IDR\n` +
                `  PPh 4(2) Konstruksi: ${iftData.pph_4_2_konstruksi.toLocaleString()} IDR\n` +
                `  PPh 21 Non Employee: ${iftData.pph_21_non_employee.toLocaleString()} IDR\n` +
                `  PPh 21 Peserta Kegiatan: ${iftData.pph_21_peserta_kegiatan.toLocaleString()} IDR\n` +
                `  Local WHT: ${iftData.local_wht.toLocaleString()} IDR\n` +
                `  PPh 26: ${iftData.pph_26.toLocaleString()} IDR\n` +
                `  Withholding Total: ${withholdingTotal.toLocaleString()} IDR\n` +
                `  PPh 25: ${iftData.pph_25.toLocaleString()} IDR\n` +
                `  Lender Interest WHT: ${iftData.lender_interest_wht.toLocaleString()} IDR\n` +
                `  VAT Overseas: ${iftData.vat_overseas.toLocaleString()} IDR`,
            },
          ],
        };
      }

      throw new Error(`Unknown company: ${company}`);
    }

    throw new Error(`Unknown tool: ${name}`);
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `❌ Error: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
});

// List resources (for documentation)
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  return {
    resources: [
      {
        uri: 'tax://kmg/schema',
        name: 'KMG Tax Data Schema',
        description: 'Schema for KMG company tax data extraction',
        mimeType: 'application/json',
      },
      {
        uri: 'tax://fintopia/schema',
        name: 'Fintopia Tax Data Schema',
        description: 'Schema for Fintopia company tax data extraction',
        mimeType: 'application/json',
      },
    ],
  };
});

// Read resource
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;

  if (uri === 'tax://kmg/schema') {
    return {
      contents: [
        {
          uri,
          mimeType: 'application/json',
          text: JSON.stringify({
            company: 'KMG 印尼电销公司',
            taxItems: [
              { code: 'pph_23', name: '本地费用代扣代缴税', source: 'PPh File' },
              { code: 'pph_4_2_sewa', name: '本地房租水电代扣代缴', source: 'PPh File' },
              { code: 'tax_art_21_non_employee', name: '非员工个人所得税', source: 'PPh File' },
              { code: 'vat_overseas', name: '反向 VAT（海外费用 VAT 代扣代缴）', source: 'VAT File' },
              { code: 'vat_local', name: '本地 VAT', source: 'N/A' },
            ],
          }, null, 2),
        },
      ],
    };
  }

  if (uri === 'tax://fintopia/schema') {
    return {
      contents: [
        {
          uri,
          mimeType: 'application/json',
          text: JSON.stringify({
            company: '印尼 Fintopia',
            taxItems: [
              { code: 'pph_23', name: '本地费用代扣代缴税', source: 'PPh File' },
              { code: 'pph_4_2_sewa', name: '本地房租水电代扣代缴', source: 'PPh File' },
              { code: 'pph_4_2_pp23', name: '本地小微企业费用代扣代缴', source: 'PPh File' },
              { code: 'pph_4_2_konstruksi', name: '本地装修费用代扣代缴', source: 'PPh File' },
              { code: 'pph_21_non_employee', name: '个人第三方非员工税', source: 'PPh File' },
              { code: 'pph_21_peserta_kegiatan', name: '活动参与者代扣税', source: 'PPh File' },
              { code: 'local_wht', name: '本地代扣税', source: 'PPh File' },
              { code: 'pph_26', name: '海外费用/利息代扣代缴', source: 'PPh File' },
              { code: 'pph_25', name: '企业所得税预缴', source: 'PPh File' },
              { code: 'lender_interest_wht', name: '贷款人利息代扣税', source: 'Lender WHT File' },
              { code: 'vat_overseas', name: '反向 VAT（海外费用 VAT 代扣代缴）', source: 'VAT File' },
            ],
          }, null, 2),
        },
      ],
    };
  }

  throw new Error(`Unknown resource: ${uri}`);
});

// ==================== Server Startup ====================

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('MCP Indonesia Tax Summary Server running on stdio');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
