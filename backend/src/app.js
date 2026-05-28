const cors = require("cors");
const express = require("express");

const errorHandler = require("./middleware/errorHandler");
const { optionalAuth } = require("./middleware/authMiddleware");
const apiRoutes = require("./routes");

const app = express();
const allowedOrigins = new Set(
  (process.env.CORS_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
); /* Store unique value frontend */

allowedOrigins.add("http://localhost:5173");
allowedOrigins.add("http://127.0.0.1:5173");

function isAllowedOrigin(origin) {
  if (!origin || allowedOrigins.has("*") || allowedOrigins.has(origin)) {
    return true;
  }

  if (process.env.NODE_ENV !== "production") {
    return /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);
  }

  return false;
}

/* Use Cross Origin Resource Sharing | Before handling routes, allow Express to read JSON request bodies.*/
app.use(
  cors({
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) {
        callback(null, true);
        return;
      }
/* return false if not allowed or redirect not in Set allowedOrigin also includes credentials */
      callback(null, false);
    },
    credentials: true,
  })
);

/* allow the use of json */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(optionalAuth);

app.get("/", (req, res) => {
  res.json({
    name: "sabi-sabi-api",
    status: "ok",
  });
});

app.use("/api", apiRoutes);

/**route */
app.use((req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
});

app.use(errorHandler);

module.exports = app;
