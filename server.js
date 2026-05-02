require("dotenv").config();
const express = require("express");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const mongoSanitize = require("express-mongo-sanitize");
const xss = require("xss-clean");
const rateLimit = require("express-rate-limit");
const passport = require("passport");

const connectDB = require("./config/database");
const errorHandler = require("./middleware/errorHandler");
const AppError = require("./utils/AppError");

// Load passport config
require("./config/passport");

// Routes
const authRoutes = require("./routes/auth");
const taskRoutes = require("./routes/tasks");

// Connect to database
connectDB();

const app = express();

// Middleware - Security
app.use(helmet()); // Set security HTTP headers

// Middleware - Rate limiting (general)
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});
app.use(generalLimiter);

// Middleware - Body parser
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

// Middleware - Cookie parser
app.use(cookieParser());

// Middleware - Sanitization
app.use(mongoSanitize()); // Data sanitization against NoSQL injection
app.use(xss()); // Data sanitization against XSS

// Middleware - Passport
app.use(passport.initialize());

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running",
  });
});

// Routes
app.use("/auth", authRoutes);
app.use("/tasks", taskRoutes);

// 404 handler
app.use((req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server`, 404));
});

// Error handling middleware
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (err, promise) => {
  console.log(`Error: ${err.message}`);
  server.close(() => process.exit(1));
});
