const prisma = require("../models/prisma");
const model = require("../models/tasks");
const validator = require("validator");
const { sendInvite, sendResetPassword, sendVerification } = require("./mailController");

module.exports.getAllTasks = async (req, res) => {
  const cursor = req.body.cursor;
  const take = req.body.take;

  return model
    .getAllTasks(cursor, take)
    .then((tasks) => {
      return res.status(200).json(tasks);
    })
    .catch((error) => {
      return res.status(500).json({ error: error.message });
    });
};

module.exports.getTaskById = async (req, res) => {
  const { id } = req.body;

  return model
    .getTaskQueueById(id)
    .then((task) => {
      return res.status(200).json(task);
    })
    .catch((error) => {
      return res.status(500).json({ error: error.message });
    });
};

module.exports.deleteTask = async (req, res) => {
  const { id } = req.body;

  return model
    .deleteTask(id)
    .then(() => {
      return res.sendStatus(200);
    })
    .catch((error) => {
      return res.status(500).json({ error: error.message });
    });
};

module.exports.getQueueByTaskId = async (req, res) => {
  const { id } = req.body;

  return model
    .getTaskQueueByTaskId(id)
    .then((task) => {
      return res.status(200).json(task);
    })
    .catch((error) => {
      return res.status(500).json({ error: error.message });
    });
};

module.exports.deleteQueue = async (req, res) => {
  const { id } = req.body;

  return model
    .deleteTaskQueue(id)
    .then(() => {
      return res.sendStatus(200);
    })
    .catch((error) => {
      return res.status(500).json({ error: error.message });
    });
};
