const fs = require("fs").promises;
const path = require("path");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

/**
 * Recursively retrieves all .sql files from a given directory.
 *
 * @param {string} directory - The directory to search for .sql files.
 * @returns {Promise<string[]>} A promise that resolves to an array of file paths.
 */
async function getFilesRecursively(directory) {
  let results = [];
  const entries = await fs.readdir(directory, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(await getFilesRecursively(fullPath));
    } else if (path.extname(fullPath) === ".sql") {
      results.push(fullPath);
    }
  }

  return results;
}

/**
 * Executes an SQL file using the provided file path.
 *
 * @async
 * @function executeSqlFile
 * @param {string} filePath - The path to the SQL file to be executed.
 * @returns {Promise<void>} - A promise that resolves when the SQL file has been successfully executed.
 * @throws {Error} - Throws an error if there is an issue reading the file or executing the SQL content.
 */
async function executeSqlFile(filePath) {
  console.log(`➡️ Executing file: ${filePath}`);
  try {
    const sqlContent = await fs.readFile(filePath, "utf8");
    await prisma.$executeRawUnsafe(sqlContent);
    console.log(`✅ Successfully executed: ${path.basename(filePath)}\n`);
  } catch (error) {
    console.error(`❌ Error executing ${path.basename(filePath)}:`, error);
    throw error;
  }
}

async function main() {
  const storedProcedureDir = path.join(__dirname, "../storedprocedures");

  try {
    const sqlFiles = await getFilesRecursively(storedProcedureDir);
    sqlFiles.sort();

    console.log(`Found ${sqlFiles.length} SQL 💉 files. Starting execution...`);
    console.log("--------------------------------------------------------");

    for (const file of sqlFiles) {
      await executeSqlFile(file);
    }

    console.log("All SQL files executed successfully 😀");
  } catch (error) {
    console.error("Error during execution:", error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
