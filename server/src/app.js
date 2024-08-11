const express = require("express");
const createHttpError = require("http-errors");
const cors = require("cors");
const helmet = require("helmet");

const cron = require("node-cron");
const { cronjob } = require("./cron/cron");

const mainRoute = require("./routes/mainRoutes");

const app = express();
app.use(express.json()); // to process JSON in request body

app.use(helmet()); 
app.use(express.static("public"));

app.use(cors());
app.use("/api", mainRoute);

app.use(function (req, res, next) {
  return next(createHttpError(404, `Unknown Resource ${req.method} ${req.originalUrl}`));
});

// eslint-disable-next-line no-unused-vars
app.use(function (err, req, res, next) {
  return res.status(err.status || 500).json({ error: err.message || "Unknown Server Error!" });
});

cron.schedule("*/5 * * * * *", function () {
  cronjob(4);
});

module.exports = app;
