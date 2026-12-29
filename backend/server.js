const sessionRoutes = require("./routes/sessionRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");
const designRoutes = require("./routes/designRoutes");
const adminRoutes = require("./routes/adminRoutes");
const colourRoutes = require("./routes/colourRoutes");
const patternRoutes = require("./routes/patternRoutes");
const adminAnalyticsRoutes = require("./routes/adminAnalyticsRoutes");

require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "15mb" }));

app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/designs", designRoutes);
app.use("/api/sessions", sessionRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/admin/analytics", adminAnalyticsRoutes);

// Public active Patterns API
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

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully!");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB Connection Failed:", error.message);
  });
