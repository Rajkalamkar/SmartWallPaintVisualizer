const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");

require("dotenv").config({
  path: path.join(__dirname, ".env")
});

const sessionRoutes = require("./routes/sessionRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");
const designRoutes = require("./routes/designRoutes");
const adminRoutes = require("./routes/adminRoutes");
const colourRoutes = require("./routes/colourRoutes");
const patternRoutes = require("./routes/patternRoutes");
const adminAnalyticsRoutes = require("./routes/adminAnalyticsRoutes");

const app = express();

app.use(cors());
app.use(express.json({ limit: "15mb" }));

// MongoDB connection cache
let dbConnectionPromise = null;

const connectToDatabase = async () => {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI environment variable is missing");
  }

  if (!dbConnectionPromise) {
    dbConnectionPromise = mongoose.connect(process.env.MONGO_URI)
      .catch((error) => {
        dbConnectionPromise = null;
        throw error;
      });
  }

  await dbConnectionPromise;
};

// Ensure MongoDB is connected before handling API requests
app.use(async (req, res, next) => {
  try {
    await connectToDatabase();
    next();
  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);

    res.status(500).json({
      message: "Database connection failed"
    });
  }
});

// API Routes
app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/designs", designRoutes);
app.use("/api/sessions", sessionRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/admin/analytics", adminAnalyticsRoutes);

// Public Patterns API
app.use("/api/patterns", patternRoutes);

// Admin API
app.use("/api/admin", adminRoutes);

// Colour Management API
app.use("/api/colours", colourRoutes);

// Home Route
app.get("/", (req, res) => {
  res.json({
    message: "Smart Wall Paint Visualizer API is running!"
  });
});

const PORT = process.env.PORT || 5000;

// Local development only
if (require.main === module) {
  connectToDatabase()
    .then(() => {
      console.log("MongoDB Connected Successfully!");

      app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
      });
    })
    .catch((error) => {
      console.error("MongoDB Connection Failed:", error.message);
      process.exit(1);
    });
}

// Export Express app for Vercel
module.exports = app;
