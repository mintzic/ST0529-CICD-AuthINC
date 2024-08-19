require("dotenv").config();
const express = require("express");
const createHttpError = require("http-errors");
const cors = require("cors");
const cron = require("node-cron");
const helmet = require("helmet");
const jwt = require("jsonwebtoken");
const rateLimit = require("express-rate-limit");

const secret = process.env.JWT_ACCESS_SECRET_KEY;
const { cronjob } = require("./cron/cron");
const mainRoute = require("./routes/mainRoutes");
const {
  analyzeFailedLogins,
  getFailedLoginsFromLastHour,
  getLoginsForLast12Hours,
  analyzeDifferentIPLogins,
} = require("./monitoring/AnalyzeLogins");
const { sendAlertEmailTask } = require("./controllers/mailController");

const app = express();
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
});

app.use(limiter);
const corsOptions = {
  origin: [
    process.env.LOCAL_FRONTEND_URL,
    process.env.RENDER_FRONTEND_URL,
    process.env.CUSTOM_DOMAN_FRONTEND_URL,
  ],
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "site-api-key",
    "Set-Cookie",
    "X-Requested-With",
    "Access-Control-Allow-Origin"
  ],
  credentials: true,
  maxAge: 600,
  optionsSuccessStatus: 204, // Some legacy browsers choke on 204
};
app.use(cors(corsOptions));
// Helmet with Content Security Policy (CSP)
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'"],
        imgSrc: ["'self'", "data:"],
        fontSrc: ["'self'"],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: [],
        blockAllMixedContent: [],
        frameAncestors: ["'none'"],
      },
    },
    referrerPolicy: { policy: "no-referrer" },
    hidePoweredBy: true,
    frameguard: { action: "deny" },
    xssFilter: true,
    noSniff: true,
  }),
);
app.use(express.json()); // to process JSON in request body
app.use(express.static("public"));

// Middleware to attach log data and extract JWT information
app.use((req, res, next) => {
  req.logData = {
    request_method: req.method,
    api_requested: req.originalUrl,
    user_ip: req.headers["x-forwarded-for"] || req.ip,
    user_os: req.get("User-Agent") || "UNKNOWN_USER_OS",
    headers: req.headers,
    body: req.body,
  };

  // Extract and decode JWT
  const token = req.headers["authorization"]?.split(" ")[1];
  if (token) {
    try {
      const decoded = jwt.verify(token, secret);
      req.user_id = decoded.user_id || "UNKNOWN_USER_ID";
      req.site_id = decoded.site_id || "UNKNOWN_SITE_ID";
    } catch (error) {
      console.error("Invalid token:", error.message);
      req.user_id = "UNKNOWN_USER_ID";
      req.site_id = "UNKNOWN_SITE_ID";
    }
  }

  next();
});

app.use("/api", mainRoute);

app.use(function (req, res, next) {
  return next(
    createHttpError(404, `Unknown Resource ${req.method} ${req.originalUrl}`),
  );
});

// eslint-disable-next-line no-unused-vars
app.use(function (err, req, res, next) {
  return res
    .status(err.status || 500)
    .json({ error: err.message || "Unknown Server Error!" });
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
      console.log("Suspicious activities detected:", suspiciousActivities);
      await sendAlertEmailTask(suspiciousActivities);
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
      console.log("Suspicious activities detected:", suspiciousActivities);
      await sendAlertEmailTask(suspiciousActivities);
    }
  } catch (error) {
    console.error("Error monitoring failed logins:", error);
  }
});

module.exports = app;
