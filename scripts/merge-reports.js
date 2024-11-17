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
    return files.filter((file) => file.endsWith(".html") || file.endsWith(".json"));
  } catch {
    return [];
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

  // Find valid report directories
  const validDirs = [];

  if (existsSync(playwrightDir)) {
    const playwrightFiles = await findReportFiles(playwrightDir);
    if (playwrightFiles.length > 0) {
      console.log(`Found Playwright reports in: ${playwrightDir}`);
      validDirs.push(playwrightDir);
    }
  }

  if (existsSync(jestDir)) {
    const jestFiles = await findReportFiles(jestDir);
    if (jestFiles.length > 0) {
      console.log(`Found Jest reports in: ${jestDir}`);
      validDirs.push(jestDir);
    }
  }

  if (validDirs.length === 0) {
    console.log("No test reports found. Please run the tests first:");
    console.log("1. npm run test:client  - for frontend tests");
    console.log("2. npm run test:server  - for backend tests");
    return;
  }

  try {
    console.log("Merging reports from:", validDirs);
    console.log("Output directory:", combinedDir);

    await mergeHTMLReports({
      inputDirectories: validDirs,
      outputDirectory: combinedDir,
    });

    // Copy coverage reports if they exist
    const combinedCoverageDir = join(combinedDir, "coverage");
    if (!existsSync(combinedCoverageDir)) {
      mkdirSync(combinedCoverageDir, { recursive: true });
    }

    // Copy Playwright coverage if it exists
    const playwrightCoverage = join(playwrightDir, "coverage");
    if (existsSync(playwrightCoverage)) {
      console.log("Copying Playwright coverage reports...");
      await fs.cp(playwrightCoverage, join(combinedCoverageDir, "frontend"), { recursive: true });
    }

    // Copy Jest coverage if it exists
    const jestCoverage = join(jestDir, "coverage");
    if (existsSync(jestCoverage)) {
      console.log("Copying Jest coverage reports...");
      await fs.cp(jestCoverage, join(combinedCoverageDir, "backend"), { recursive: true });
    }

    console.log("\nReports merged successfully! 🎉");
    console.log(`View the combined report by running: npm run test:view`);
    console.log(`Or open: ${join(combinedDir, "index.html")}`);
  } catch (error) {
    console.error("Error merging reports:", error);
    process.exit(1);
  }
}

mergeReports().catch((error) => {
  console.error("Unexpected error:", error);
  process.exit(1);
});
