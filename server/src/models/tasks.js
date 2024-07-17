const prisma = require("../models/prisma");

module.exports.createTask = function createTask(tableName, payload, priority, taskByUser) {
  const rawQuery = "CALL create_task($1, $2, $3, $4)";
  return prisma
    .$queryRaw(rawQuery, [tableName, payload, priority, taskByUser])
    .then(function (result) {
      console.log("Task created", result);
    })
    .catch(function (error) {
      throw error;
    })
    .finally(() => {
      prisma.$disconnect();
    });
};
