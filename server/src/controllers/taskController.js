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

// module.exports.getQueueByTaskId = async (req, res) => {
//   const { task_id, cursor, take } = req.query;

//   return model
//     .getAllTaskQueueByTaskId(parseInt(task_id), parseInt(cursor), parseInt(take))
//     .then((task) => {
//       return res.status(200).json(task);
//     })
//     .catch((error) => {
//       return res.status(500).json({ error: error.message });
//     });
// };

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

module.exports.getQueueByTaskId = async (req, res) => {
  const { id, cursor, take, status } = req.query;

  return model
    .getAllTaskQueueByTaskId(cursor, parseInt(take), parseInt(id), status ? parseInt(status) : undefined)
    .then((task) => {
      return res.status(200).json(task);
    })
    .catch((error) => {
      return res.status(500).json({ error: error.message });
    });
};