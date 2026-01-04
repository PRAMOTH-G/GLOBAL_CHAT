const express = require("express");
const http = require("http");
const cors = require("cors");
const mongoose = require("mongoose");
const { Server } = require("socket.io");
const authRoutes = require("./routes/auth");
const messageRoutes = require("./routes/messages");
const Message = require("./models/Message");

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);

// Create HTTP server
const server = http.createServer(app);

// Socket.IO
const io = new Server(server, {
  cors: { origin: "*" },
});

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("sendMessage", async (data) => {
    const newMessage = new Message({ sender: data.sender, text: data.text, room: data.room });
    await newMessage.save();
    io.emit("receiveMessage", data);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // Join a room
  socket.on("joinRoom", (room) => {
    socket.join(room);
    console.log(`Socket ${socket.id} joined room ${room}`);
  });

  // Send message to a room
  socket.on("sendMessage", async (data) => {
    const { sender, text, room } = data;

    const newMessage = new Message({ sender, text, room });
    await newMessage.save();

    // Emit only to that room
    io.to(room).emit("receiveMessage", data);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});


// MongoDB
mongoose
  .connect("mongodb://127.0.0.1:27017/chatDB")
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

server.listen(5000, () => console.log("Server running on http://localhost:5000"));
