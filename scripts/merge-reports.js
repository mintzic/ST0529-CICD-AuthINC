import { mergeHTMLReports } from "playwright-merge-html-reports";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import fs from "fs/promises";
import { existsSync, mkdirSync } from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function findReportFiles(directory) {
  try {
    const files = await fs.readdir(directory, { recursive: true });
    const reportFiles = files.filter((file) => {
      return file === "index.html" || file.endsWith(".html") || file.endsWith(".json") || file === "results.json";
    });

    if (reportFiles.length > 0) {
      console.log(`Found ${reportFiles.length} report files in ${directory}:`);
      reportFiles.forEach((file) => console.log(` - ${file}`));
      return true;
    }
    return false;
  } catch (error) {
    console.error(`Error scanning directory ${directory}:`, error);
    return false;
  }
}

async function copyDirectory(src, dest) {
  try {
    if (!existsSync(dest)) {
      mkdirSync(dest, { recursive: true });
    }
    await fs.cp(src, dest, { recursive: true });
    return true;
  } catch (error) {
    console.error(`Error copying directory from ${src} to ${dest}:`, error);
    return false;
  }
}

async function mergeReports() {
  console.log("Starting report merge process...");

  // Setup directories
  const reportsDir = join(__dirname, "../test-reports");
  const playwrightDir = join(reportsDir, "playwright");
  const jestDir = join(reportsDir, "jest");
  const combinedDir = join(reportsDir, "combined");

  // Create directories if they don't exist
  [reportsDir, playwrightDir, jestDir, combinedDir].forEach((dir) => {
    if (!existsSync(dir)) {
      console.log(`Creating directory: ${dir}`);
      mkdirSync(dir, { recursive: true });
    }
  });

  // Create separate directories in combined for each type of report
  const combinedPlaywrightDir = join(combinedDir, "playwright");
  const combinedJestDir = join(combinedDir, "jest");

  try {
    // Clear the combined directory first
    if (existsSync(combinedDir)) {
      await fs.rm(combinedDir, { recursive: true, force: true });
    }
    mkdirSync(combinedDir);
    mkdirSync(combinedPlaywrightDir);
    mkdirSync(combinedJestDir);

    let hasPlaywright = false;
    let hasJest = false;

    // Copy Playwright reports if they exist
    if (existsSync(playwrightDir) && (await findReportFiles(playwrightDir))) {
      console.log("Copying Playwright reports...");
      await copyDirectory(playwrightDir, combinedPlaywrightDir);
      hasPlaywright = true;
    }

    // Copy Jest reports if they exist
    if (existsSync(jestDir) && (await findReportFiles(jestDir))) {
      console.log("Copying Jest reports...");
      await copyDirectory(jestDir, combinedJestDir);
      hasJest = true;
    }

    if (!hasPlaywright && !hasJest) {
      console.log("No test reports found. Please run the tests first:");
      console.log("1. npm run test:client  - for frontend tests");
      console.log("2. npm run test:server  - for backend tests");
      return;
    }

    // Create an index.html in the combined directory that links to both reports
    const indexHtml = `
<!DOCTYPE html>
<html>
<head>
    <title>Combined Test Reports</title>
    <style>
        body { font-family: Arial, sans-serif; max-width: 800px; margin: 40px auto; padding: 0 20px; }
        h1 { color: #333; }
        .report-link { 
            display: block; 
            margin: 20px 0; 
            padding: 15px; 
            background: #f5f5f5; 
            border-radius: 5px; 
            text-decoration: none;
            color: #333;
        }
        .report-link:hover { background: #e5e5e5; }
    </style>
</head>
<body>
    <h1>Combined Test Reports</h1>
    ${
      hasPlaywright
        ? '<a class="report-link" href="./playwright/index.html">View Frontend (Playwright) Test Report</a>'
        : ""
    }
    ${hasJest ? '<a class="report-link" href="./jest/index.html">View Backend (Jest) Test Report</a>' : ""}
</body>
</html>`;

    await fs.writeFile(join(combinedDir, "index.html"), indexHtml);

    console.log("\nReports processed successfully! 🎉");
    console.log(`View the combined reports at: ${join(combinedDir, "index.html")}`);
  } catch (error) {
    console.error("Error processing reports:", error);
    process.exit(1);
  }
}

mergeReports().catch((error) => {
  console.error("Unexpected error:", error);
  process.exit(1);
});
