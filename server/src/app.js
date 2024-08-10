const express = require("express");
const createHttpError = require("http-errors");
const cors = require("cors");

const cron = require("node-cron");
const { cronjob } = require("./cron/cron");

const mainRoute = require("./routes/mainRoutes");
const {
  analyzeFailedLogins,
  getFailedLoginsFromLastHour,
  getLoginsForLast12Hours,
  analyzeDifferentIPLogins,
} = require("./monitoring/AnalyzeLogins");

const app = express();
app.use(express.json()); // to process JSON in request body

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

// Schedule this function to run every 5 seconds
cron.schedule("*/5 * * * * *", function () {
  cronjob(4);
});

// Schedule this function to run every 12 hours
cron.schedule("0 */12 * * *", async () => {
  try {
    const logs = await getLoginsForLast12Hours();
    const suspiciousActivities = analyzeDifferentIPLogins(logs);

    if (suspiciousActivities.length > 0) {
      sendAlertEmail(suspiciousActivities);
    }
  } catch (error) {
    console.error("Error monitoring IP address changes:", error);
  }
});

// Schedule this function to run every hour
cron.schedule("0 * * * *", async () => {
  try {
    const failedLogins = await getFailedLoginsFromLastHour();
    const suspiciousActivities = analyzeFailedLogins(failedLogins);

    if (suspiciousActivities.length > 0) {
      sendAlertEmail(suspiciousActivities);
    }
  } catch (error) {
    console.error("Error monitoring failed logins:", error);
  }
});

module.exports = app;
