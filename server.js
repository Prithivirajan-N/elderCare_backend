
require("dotenv").config();

const express = require("express");
const http = require("http");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const { Server } = require("socket.io");

const connectDB = require("./config/db");
const User = require("./models/User");

const app = express();
const server = http.createServer(app);

const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

// CORS configuration
const corsOptions = {
  origin: CLIENT_URL.split(",").map(url => url.trim()),
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
app.use(express.json());

// Socket.IO setup
const io = new Server(server, {
  cors: corsOptions,
});

app.set("io", io);

// Socket authentication
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error("Authentication token missing"));
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const user = await User.findById(decoded.id);

    if (!user || !user.isActive) {
      return next(new Error("Unauthorized user"));
    }

    socket.user = user;
    next();

  } catch (error) {
    console.error("Socket authentication error:", error.message);
    next(new Error("Invalid socket authentication"));
  }
});

// Personal notification room
io.on("connection", (socket) => {
  const userRoom = `user:${socket.user._id.toString()}`;

  socket.join(userRoom);

  console.log(
    `${socket.user.name} connected to Socket.IO`
  );

  console.log(`Joined room: ${userRoom}`);

  socket.on("disconnect", () => {
    console.log(
      `${socket.user.name} disconnected from Socket.IO`
    );
  });
});

// API routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/medicines", require("./routes/medicineRoutes"));
app.use("/api/appointments", require("./routes/appointmentRoutes"));
app.use("/api/sos", require("./routes/sosRoutes"));
app.use("/api/notifications", require("./routes/notificationRoutes"));

// Root route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "ElderCare Connect API is running",
  });
});

// Invalid route handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

// Start server
const PORT = process.env.PORT || 8004;

const startServer = async () => {
  try {
    await connectDB();

    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error(
      "Server startup failed:",
      error.message
    );

    process.exit(1);
  }
};

startServer();
