const model = require("../models/tasks");
const validator = require("validator");

module.exports.getAllTasks = async (req, res) => {
  const cursor = req.query.cursor;
  const take = parseInt(req.query.take);
  const priority = req.query.priority;
  const date = req.query.date;
  const sortBy = req.query.sortBy || "created_at";
  const sortOrder = req.query.sortOrder || "desc";
  const status = req.query.status;
  const page = parseInt(req.query.page);

  console.log('Cursor:', cursor);
  try {
    let result;
    if (page) {
      result = await model.getTasksForPage(page, take, priority, date, sortBy, sortOrder, status);
    } else {
      result = await model.getAllTasks(cursor, take, priority, date, sortBy, sortOrder, status);
    }
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

module.exports.getTaskById = async (req, res) => {
  const task_id = parseInt(req.query.task_id);
  if (isNaN(task_id) || task_id <= 0) {
    return res.status(400).json({ error: "Invalid task_id" });
  }

  return model
    .getTaskById(task_id)
    .then((task) => {
      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }
      return res.status(200).json(task);
    })
    .catch((error) => {
      console.error("Error in getTaskById:", error);
      return res
        .status(500)
        .json({ error: "An error occurred while fetching the task" });
    });
};

module.exports.getSitesForUser = async (req, res) => {
  const user_id = parseInt(req.query.user_id);
  if (isNaN(user_id) || user_id <= 0) {
    return res.status(400).json({ error: "Invalid user_id" });
  }

  return model
    .getSitesForUser(user_id)
    .then((sites) => {
      return res.status(200).json(sites);
    })
    .catch((error) => {
      console.error("Error in getSitesForUser:", error);
      return res
        .status(500)
        .json({ error: "An error occurred while fetching sites" });
    });
};

module.exports.deleteTask = async (req, res) => {
  const task_id = parseInt(req.body.task_id);
  const user_id = parseInt(req.body.user_id);
  const site_id = parseInt(req.body.site_id);

  if (
    isNaN(task_id) ||
    isNaN(user_id) ||
    isNaN(site_id) ||
    task_id <= 0 ||
    user_id <= 0 ||
    site_id <= 0
  ) {
    return res.status(400).json({ error: "Invalid input parameters" });
  }

  return model
    .deleteTask(task_id, user_id, site_id)
    .then(() => {
      return res.sendStatus(200);
    })
    .catch((error) => {
      console.error("Error in deleteTask:", error);
      return res
        .status(500)
        .json({ error: "An error occurred while deleting the task" });
    });
};

module.exports.getQueueByTaskId = async (req, res) => {
  const task_id = parseInt(req.query.task_id);
  const cursor = parseInt(req.query.cursor);
  const take = parseInt(req.query.take);
  const statusFilter = validator.escape(req.query.statusFilter || "");

  if (isNaN(task_id) || task_id <= 0) {
    return res.status(400).json({ error: "Invalid task_id" });
  }

  return model
    .getAllTaskQueueByTaskId(task_id, cursor, take, statusFilter)
    .then((task) => {
      return res.status(200).json(task);
    })
    .catch((error) => {
      console.error("Error in getQueueByTaskId:", error);
      return res
        .status(500)
        .json({ error: "An error occurred while fetching the task queue" });
    });
};

module.exports.getTaskLength = async (req, res) => {
  return model
    .getTaskLength()
    .then((taskLength) => {
      return res.status(200).json(taskLength);
    })
    .catch((error) => {
      console.error("Error in getTaskLength:", error);
      return res
        .status(500)
        .json({ error: "An error occurred while fetching task length" });
    });
};

module.exports.getTaskPages = async (req, res) => {
  return model
    .getTaskLength()
    .then((taskLength) => {
      const taskPages = Math.ceil(taskLength / 10);
      return res.status(200).json(taskPages);
    })
    .catch((error) => {
      console.error("Error in getTaskLength:", error);
      return res
        .status(500)
        .json({ error: "An error occurred while fetching task length" });
    });
};

module.exports.getQueueByTaskIdAndFilter = async (req, res) => {
  const task_id = parseInt(req.query.task_id);
  const cursor = parseInt(req.query.cursor);
  const take = parseInt(req.query.take);
  const filter = validator.escape(req.query.filter || "");

  if (isNaN(task_id) || task_id <= 0) {
    return res.status(400).json({ error: "Invalid task_id" });
  }

  return model
    .getAllTaskQueueByTaskIdAndFilter(task_id, filter, cursor, take)
    .then((task) => {
      return res.status(200).json(task);
    })
    .catch((error) => {
      console.error("Error in getQueueByTaskIdAndFilter:", error);
      return res.status(500).json({
        error: "An error occurred while fetching the filtered task queue",
      });
    });
};

module.exports.getStatusOptions = async (req, res) => {
  try {
    const statuses = await model.getStatusOptions();
    return res.status(200).json(statuses);
  } catch (error) {
    console.error("Error in getStatusOptions:", error);
    return res
      .status(500)
      .json({ error: "An error occurred while fetching status options" });
  }
};
