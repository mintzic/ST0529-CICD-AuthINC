const prisma = require("../models/prisma");
const model = require("../models/tasks");

// module.exports.createTask = async (req, res) => {
//   const { tableName, pkName, payloadMsg, priorityStatus, taskByUser, siteId, userId } = res.body;

//   return model
//     .createTaskModel(tableName, pkName, payloadMsg, priorityStatus, taskByUser, siteId, userId)
//     .then(() => {
//       next();
//     })
//     .catch((error) => {
//       return res.status(500).json({ error: error.message });
//     });
// };

module.exports.createTaskQueue = async (req, res) => {
  const { notification_user_id_array, site_id, type_name, content, category_type, task_id, status_id } = res.locals;

  return model
    .createTaskQueueModel(notification_user_id_array, site_id, type_name, content, category_type, task_id, status_id)
    .then(() => {
      return res.sendStatus(200);
    })
    .catch((error) => {
      return res.status(500).json({ error: error.message });
    });
};

module.exports.getAllTasks = async (req, res) => {
  return model
    .getAllTaskQueue()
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

module.exports.getAllQueue = async (req, res) => {
  return model
    .getAllTaskQueue()
    .then((tasks) => {
      return res.status(200).json(tasks);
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
