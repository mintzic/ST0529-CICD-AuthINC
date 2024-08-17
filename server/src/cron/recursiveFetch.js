const prisma = require("../models/prisma");

async function fetchUserDataFromRelatedTables(
  tableName,
  primaryKey,
  primaryKeyValue,
  visitedTables = new Set(),
) {
  if (visitedTables.has(tableName)) {
    return;
  }

  visitedTables.add(tableName);

  // Fetch the data from the current table
  const tableData = await prisma.$queryRawUnsafe(
    `
    SELECT * FROM "${tableName}" WHERE "${primaryKey}" = $1
  `,
    primaryKeyValue,
  );

  // Get the relations for the current table
  const relations = await prisma.$queryRawUnsafe(
    `
    SELECT
      tc.table_name AS "tableName",
      kcu.column_name AS "columnName",
      ccu.table_name AS "referencedTableName",
      ccu.column_name AS "referencedColumnName"
    FROM
      information_schema.table_constraints AS tc
      JOIN information_schema.key_column_usage AS kcu
        ON tc.constraint_name = kcu.constraint_name
      JOIN information_schema.constraint_column_usage AS ccu
        ON ccu.constraint_name = tc.constraint_name
    WHERE
      tc.constraint_type = 'FOREIGN KEY'
      AND tc.table_name = $1
  `,
    tableName,
  );

  // Process related tables
  for (const relation of relations) {
    const relatedTableName = relation.referencedTableName; // The table that is related
    const relatedColumnName = relation.referencedColumnName; // The column in the related table

    // Fetch related data
    const relatedData = await prisma.$queryRawUnsafe(
      `
      SELECT * FROM "${relatedTableName}" WHERE "${relatedColumnName}" = $1
    `,
      primaryKeyValue,
    );

    // Check if the related table is `um_user` or if it contains `user_id`
    if (relatedTableName === "um_user") {
      // Fetch user data from `um_user`
      const userData = await prisma.$queryRawUnsafe(
        `
        SELECT * FROM "um_user" WHERE "user_id" = $1
      `,
        primaryKeyValue,
      );

      //   console.log("User Data:", userData);
      return userData;
    }

    // Recursively fetch data from related tables
    for (const row of relatedData) {
      await fetchUserDataFromRelatedTables(
        relatedTableName,
        relatedColumnName,
        row[relatedColumnName],
        visitedTables,
      );
    }
  }

  return tableData;
}

module.exports = fetchUserDataFromRelatedTables;

// // Example usage
// fetchUserDataFromRelatedTables("um_user", "user_id", 1)
//   .then((data) => {
//     console.log(data);
//   })
//   .catch((err) => {
//     console.error(err);
//   });
