const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const authRoutes = require("./routes/auth"); // your auth routes
const bodyParser = require("body-parser");

dotenv.config();

const app = express();
const server = http.createServer(app);

// -------- MIDDLEWARE --------
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(bodyParser.json()); // parse JSON bodies

// -------- MONGO CONNECTION --------
// const mongoose = require("mongoose");

mongoose.connect(process.env.MONGO_URI) // just this
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log("MongoDB error:", err));


// -------- ROUTES --------
app.use("/api/auth", authRoutes); // login/register routes
// app.use("/api/messages", messageRoutes); // optional if you have messages API

// -------- SOCKET.IO --------
const io = new Server(server, {
  cors: { origin: "http://localhost:5173" },
});

const users = {}; // socketId -> username

io.on("connection", (socket) => {
  console.log("🟢 Connected:", socket.id);

  // Register online user
  socket.on("registerUser", (username) => {
    users[socket.id] = username;
    io.emit("onlineUsers", users);
  });

  // Private message
  socket.on("privateMessage", ({ to, message }) => {
    io.to(to).emit("receivePrivate", {
      from: socket.id,
      user: users[socket.id],
      message,
      seen: false,
    });

    socket.emit("sentStatus", { message, status: "sent" });
  });

  // Message seen
  socket.on("messageSeen", ({ to }) => {
    io.to(to).emit("seenUpdate", { from: socket.id });
  });

  // Disconnect
  socket.on("disconnect", () => {
    delete users[socket.id];
    io.emit("onlineUsers", users);
    console.log("🔴 Disconnected:", socket.id);
  });
});

// -------- START SERVER --------
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
