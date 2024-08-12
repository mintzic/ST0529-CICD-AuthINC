const model = require("../models/tasks");
const validator = require("validator");

module.exports.getAllTasks = async (req, res) => {
  const cursor = parseInt(req.query.cursor);
  const take = parseInt(req.query.take);
  const priority = req.query.priority;
  const date = req.query.date;
  const sortBy = req.query.sortBy || 'created_at';
  const sortOrder = req.query.sortOrder || 'desc';

  console.log('Controller: Received query parameters:');
  console.log(`cursor: ${cursor}, take: ${take}, priority: ${priority}, date: ${date}`);
  console.log(`sortBy: ${sortBy}, sortOrder: ${sortOrder}`);

  return model
    .getAllTasks(cursor, take, priority, date, sortBy, sortOrder)
    .then((tasks) => {
      console.log(`Controller: Retrieved ${tasks.tasks.length} tasks`);
      return res.status(200).json(tasks);
    })
    .catch((error) => {
      console.error('Controller: Error occurred:', error.message);
      return res.status(500).json({ error: error.message });
    });
};

module.exports.getTaskById = async (req, res) => {
  const { task_id } = req.query;

  return model
    .getTaskById(parseInt(task_id))
    .then((task) => {
      return res.status(200).json(task);
    })
    .catch((error) => {
      return res.status(500).json({ error: error.message });
    });
};

module.exports.getSitesForUser = async (req, res) => {
  const { user_id } = req.query;

  return model
    .getSitesForUser(parseInt(user_id))
    .then((sites) => {
      return res.status(200).json(sites);
    })
    .catch((error) => {
      return res.status(500).json({ error: error.message });
    });
};

module.exports.deleteTask = async (req, res) => {
  const { task_id, user_id, site_id } = req.body;

  return model
    .deleteTask(parseInt(task_id), parseInt(user_id), parseInt(site_id))
    .then(() => {
      return res.sendStatus(200);
    })
    .catch((error) => {
      return res.status(500).json({ error: error.message });
    });
};

module.exports.getQueueByTaskId = async (req, res) => {
  const { task_id, cursor, take, statusFilter } = req.query;
  console.log('Controller: Received query parameters:', task_id, cursor, take, statusFilter);
  return model
    .getAllTaskQueueByTaskId(parseInt(task_id), parseInt(cursor), parseInt(take), statusFilter)
    .then((task) => {
      return res.status(200).json(task);
    })
    .catch((error) => {
      return res.status(500).json({ error: error.message });
    });
};

module.exports.getTaskLength = async (req, res) => {
  return model
    .getTaskLength()
    .then((taskLength) => {
      return res.status(200).json(taskLength);
    })
    .catch((error) => {
      return res.status(500).json({ error: error.message });
    });
};

module.exports.getQueueByTaskIdAndFilter = async (req, res) => {
  const { task_id, cursor, take, filter } = req.query;

  return model
    .getAllTaskQueueByTaskIdAndFilter(parseInt(task_id), filter, parseInt(cursor), parseInt(take))
    .then((task) => {
      return res.status(200).json(task);
    })
    .catch((error) => {
      return res.status(500).json({ error: error.message });
    });
};
module.exports.getStatusOptions = async (req, res) => {
  try {
    const statuses = await model.getStatusOptions();
    return res.status(200).json(statuses);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

