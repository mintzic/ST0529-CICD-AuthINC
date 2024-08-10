const model = require("../models/tasks");
const validator = require("validator");

module.exports.getAllTasks = async (req, res) => {
  const cursor = parseInt(req.query.cursor);
  const take = parseInt(req.query.take);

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
  const { id } = req.query;

  return model
    .getTaskById(parseInt(id))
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
    .deleteTask(parseInt(id))
    .then(() => {
      return res.sendStatus(200);
    })
    .catch((error) => {
      return res.status(500).json({ error: error.message });
    });
};

module.exports.getQueueByTaskId = async (req, res) => {
  const { id, cursor, take } = req.query;

  return model
    .getAllTaskQueueByTaskId(parseInt(cursor), parseInt(take), parseInt(id))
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
  const { id, cursor, take, filter } = req.query;

  return model
    .getAllTaskQueueByTaskIdAndFilter(parseInt(cursor), parseInt(take), parseInt(id), filter)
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
