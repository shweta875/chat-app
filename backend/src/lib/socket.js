import { Server } from "socket.io";
import http from "http";
import express from "express";

const app = express();
const server = http.createServer(app);


const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173"],
  },
});

export function getReceiverRoom(userId) {
  return userSocketMap.has(userId) ? userId : undefined;
}

const userSocketMap = new Map();

io.on("connection", (socket) => {
  console.log("A user connected", socket.id);

  const userId = socket.handshake.query.userId?.toString();
  if (userId) {
    socket.join(userId);

    const userSockets = userSocketMap.get(userId) ?? new Set();
    userSockets.add(socket.id);
    userSocketMap.set(userId, userSockets);
  }

  io.emit("getOnlineUsers", [...userSocketMap.keys()]);

  socket.on("disconnect", () => {
    console.log("A user disconnected", socket.id);
    if (userId) {
      const userSockets = userSocketMap.get(userId);
      userSockets?.delete(socket.id);

      if (userSockets?.size === 0) userSocketMap.delete(userId);
    }

    io.emit("getOnlineUsers", [...userSocketMap.keys()]);
  });
});

export { io, app, server };
