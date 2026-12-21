require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const verifyFirebaseToken = require("./middleware/authMiddleware");
const noteRoutes = require("./routes/noteRoutes");

const app = express();

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

app.use(express.json());

// Notes API routes
app.use("/api/notes", noteRoutes);

// Health check route
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "InkSpace backend is running!",
  });
});

// Protected user route
app.get("/api/auth/me", verifyFirebaseToken, (req, res) => {
  res.status(200).json({
    success: true,
    message: "User authenticated successfully!",
    user: {
      uid: req.user.uid,
      email: req.user.email,
      name: req.user.name,
    },
  });
});

// Start server
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`InkSpace server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();