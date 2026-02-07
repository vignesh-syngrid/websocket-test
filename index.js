const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors")

// import * as express from "express";
// import * as http from "http";
// import {Server } from "socket.io";
// import * as cors from "cors";

const app = express();
const server = http.createServer(app);

// socket.io setup
const io = new Server(server, {
  cors: {
    origin: "*", // allow all for testing
  },
});

app.use(cors("*"))

app.use(express.json());

/**
 * Express API
 * POST /api/send
 */

app.get("/", (req, res) => {
    res.send("Ok")
})
app.post("/api/send", (req, res) => {
  const { message } = req.body;

  // emit message to all connected socket clients
  io.emit("new-message", message);

  res.json({
    success: true,
    sent: message,
  });
});

/**
 * Socket.io connection
 */
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  // listen from client
  socket.on("client-message", (data) => {
    console.log("Received from client:", data);

    // send back to that client
    socket.emit("server-response", {
      reply: "Message received",
      data,
    });
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

const PORT = 8081;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
