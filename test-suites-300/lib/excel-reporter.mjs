import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

function loadExcelJS() {
  const candidates = [
    "exceljs",
    path.resolve(__dirname, "../../load-tests/node_modules/exceljs"),
    path.resolve(__dirname, "../../selenium-tests/node_modules/exceljs"),
    path.resolve(__dirname, "../../appium-tests/node_modules/exceljs"),
  ];
  for (const candidate of candidates) {
    try {
      return require(candidate);
    } catch {
      // try next
    }
  }
  throw new Error("Could not locate exceljs module.");
}

export const CATEGORIES = [
  "1. Functional Testing",
  "2. UI/UX Testing",
  "3. Compatibility Testing",
  "4. Performance Testing",
  "5. Security Testing",
  "6. API Testing",
  "7. Database Testing",
  "8. Accessibility Testing",
  "9. Mobile-Specific Testing",
  "10. Regression Testing",
  "11. End-to-End (E2E) Testing",
];

/**
 * Distributes 300 test cases across the 11 categories (28 in first 3, 27 in remaining 8 = 300).
 */
export function build300TestCases(prefix, categoryGenerators) {
  const cases = [];
  let counter = 1;

  CATEGORIES.forEach((category, idx) => {
    const count = idx < 3 ? 28 : 27; // 28*3 + 27*8 = 84 + 216 = 300
    const specs = categoryGenerators[category] || [];
    for (let i = 0; i < count; i++) {
      const base = specs[i % specs.length] || {
        title: `${category} Check #${i + 1}`,
        target: "PDD-APP",
        expected: "Operation completes as expected",
      };
      const variantSuffix = i >= specs.length ? ` (Variant ${Math.floor(i / specs.length) + 1})` : "";
      const id = `${prefix}-${String(counter).padStart(3, "0")}`;
      cases.push({
        id,
        category,
        title: `${base.title}${variantSuffix}`,
        target: base.target,
        expected: base.expected,
        run: base.run,
      });
      counter++;
    }
  });

  return cases;
}

export async function generateExcelReport({
  outputPath,
  suiteName,
  targetInfo,
  results,
  extraMetrics = [],
}) {
  const ExcelJS = loadExcelJS();
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "PDD-APP QA Automation";
  workbook.created = new Date();

  const total = results.length;
  const passed = results.filter((r) => r.status === "PASS").length;
  const failed = results.filter((r) => r.status === "FAIL").length;
  const skipped = results.filter((r) => r.status === "SKIPPED").length;
  const passRate = total > 0 ? Number(((passed / total) * 100).toFixed(2)) : 0;

  // Sheet 1: Executive Summary
  const summarySheet = workbook.addWorksheet("Executive Summary");
  summarySheet.columns = [
    { header: "Metric", key: "metric", width: 34 },
    { header: "Value", key: "value", width: 52 },
  ];
  summarySheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  summarySheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1E3A8A" } };

  const summaryRows = [
    { metric: "Suite Name", value: suiteName },
    { metric: "Target Environment", value: targetInfo },
    { metric: "Generated At (UTC)", value: new Date().toISOString() },
    { metric: "Total Test Cases", value: total },
    { metric: "Passed", value: passed },
    { metric: "Failed", value: failed },
    { metric: "Skipped / Env Unavailable", value: skipped },
    { metric: "Pass Rate (%)", value: `${passRate}%` },
    ...extraMetrics,
  ];
  summaryRows.forEach((row) => summarySheet.addRow(row));

  // Sheet 2: Category Analysis
  const catSheet = workbook.addWorksheet("Category Analysis");
  catSheet.columns = [
    { header: "Category", key: "category", width: 32 },
    { header: "Total", key: "total", width: 10 },
    { header: "Passed", key: "passed", width: 10 },
    { header: "Failed", key: "failed", width: 10 },
    { header: "Skipped", key: "skipped", width: 10 },
    { header: "Pass Rate (%)", key: "passRate", width: 14 },
    { header: "Avg Duration (ms)", key: "avgMs", width: 18 },
  ];
  catSheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  catSheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0F766E" } };

  for (const cat of CATEGORIES) {
    const catResults = results.filter((r) => r.category === cat);
    const cTotal = catResults.length;
    const cPass = catResults.filter((r) => r.status === "PASS").length;
    const cFail = catResults.filter((r) => r.status === "FAIL").length;
    const cSkip = catResults.filter((r) => r.status === "SKIPPED").length;
    const cRate = cTotal > 0 ? Number(((cPass / cTotal) * 100).toFixed(2)) : 0;
    const cAvg =
      cTotal > 0
        ? Number((catResults.reduce((acc, r) => acc + (r.durationMs || 0), 0) / cTotal).toFixed(2))
        : 0;
    catSheet.addRow({
      category: cat,
      total: cTotal,
      passed: cPass,
      failed: cFail,
      skipped: cSkip,
      passRate: `${cRate}%`,
      avgMs: cAvg,
    });
  }

  // Sheet 3: All 300 Test Cases
  const detailSheet = workbook.addWorksheet("All 300 Test Cases");
  detailSheet.columns = [
    { header: "Test ID", key: "id", width: 14 },
    { header: "Category", key: "category", width: 28 },
    { header: "Test Case Title", key: "title", width: 44 },
    { header: "Target / Screen / Endpoint", key: "target", width: 30 },
    { header: "Expected Result", key: "expected", width: 38 },
    { header: "Actual Result", key: "actual", width: 44 },
    { header: "Status", key: "status", width: 12 },
    { header: "Duration (ms)", key: "durationMs", width: 14 },
  ];
  detailSheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  detailSheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF312E81" } };

  for (const r of results) {
    const row = detailSheet.addRow(r);
    const statusCell = row.getCell("status");
    if (r.status === "PASS") {
      statusCell.font = { bold: true, color: { argb: "FF166534" } };
    } else if (r.status === "FAIL") {
      statusCell.font = { bold: true, color: { argb: "FF991B1B" } };
    } else {
      statusCell.font = { bold: true, color: { argb: "FF92400E" } };
    }
  }

  await workbook.xlsx.writeFile(outputPath);
  return { total, passed, failed, skipped, passRate, outputPath };
}
