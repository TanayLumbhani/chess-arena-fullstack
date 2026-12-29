require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const mongoose = require("mongoose");
const { Server } = require("socket.io");
const { Chess } = require("chess.js");
const jwt = require("jsonwebtoken");
const Game = require("./models/Game");
const User = require("./models/User");

const app = express();
const server = http.createServer(app);
const io = new Server(server, 
{
  cors: { origin: process.env.CLIENT_URL || "http://localhost:3000", methods: ["GET", "POST"] }
});

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3000" }));
app.use(express.json());
app.get("/api/health", (_, res) => res.json({ ok: true, service: "chess-arena" }));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/games", require("./routes/games"));

const rooms = new Map();

function safeState(room) 
{
  return {
    fen: room.chess.fen(),
    pgn: room.chess.pgn(),
    history: room.chess.history(),
    turn: room.chess.turn(),
    status: room.status,
    result: room.result,
    endReason: room.endReason,
    resignedBy: room.resignedBy,
    players: room.players,
    clocks: room.clocks,
    roomId: room.roomId
  };
}

function updateClock(room) 
{
  if (room.status !== "active") return false;

  const now = Date.now();
  const elapsed = now - room.lastTick;

  room.clocks[room.chess.turn()] -= elapsed;
  room.lastTick = now;

  if (room.clocks[room.chess.turn()] <= 0) 
  {
    room.clocks[room.chess.turn()] = 0;

    const expiredColor = room.chess.turn();

    room.status = "finished";
    room.result = expiredColor === "w" ? "0-1" : "1-0";
    room.endReason = "timeout";

    return true;
  }

  return false;
}

async function persist(room) 
{
  if (!room.gameId) return;
  await Game.findByIdAndUpdate(room.gameId, 
  {
    moves: room.chess.history(),
    result: room.result || "*",
    status: room.status,
    endedAt: room.status === "active" ? undefined : new Date()
  });
}

setInterval(async () => 
{
  for (const room of rooms.values())
  {
    if (room.status !== "active") continue;

    const timedOut = updateClock(room);

    if (timedOut) 
    {
      await persist(room);
      io.to(room.roomId).emit("game_state", safeState(room));
    }
  }
}, 250);

io.on("connection", socket => 
{
  socket.on("create_room", async ({ token, time = 600, increment = 0 }) => 
  {
    try 
    {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(payload.id);
      if (!user) throw new Error("User not found");

      const roomId = Math.random().toString(36).slice(2, 8).toUpperCase();
      const chess = new Chess();
      const room = 
      {
        roomId,
        chess,
        host: socket.id,
        players: [{ socketId: socket.id, userId: user._id.toString(), username: user.username, color: "w", rating: user.rating }],
        clocks: { w: time * 1000, b: time * 1000 },
        increment: increment * 1000,
        lastTick: Date.now(),
        status: "waiting",
        result: null,
        endReason: null,
        resignedBy: null,
        gameId: null
      };
      rooms.set(roomId, room);
      socket.join(roomId);
      socket.emit("room_created", safeState(room));
    } 
    catch (e) 
    {
      socket.emit("game_error", e.message);
    }
  });

  socket.on("join_room", async ({ token, roomId }) => 
  {
    try 
    {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(payload.id);
      const room = rooms.get(roomId?.toUpperCase());
      if (!user || !room) throw new Error("Room not found");
      if (room.players.length >= 2) throw new Error("Room is full");
      if (room.players.some(p => p.userId === user._id.toString())) throw new Error("You are already in this room");

      room.players.push(
      { 
        socketId: socket.id, 
        userId: user._id.toString(), 
        username: user.username, 
        color: "b",
        rating: user.rating 
      });
      room.status = "active";
      room.lastTick = Date.now();
      room.gameId = (await Game.create(
      {
        roomId: room.roomId,
        white: room.players[0].userId,
        black: room.players[1].userId
      }))._id;

      socket.join(room.roomId);
      io.to(room.roomId).emit("game_state", safeState(room));
    } 
    catch (e) 
    {
      socket.emit("game_error", e.message);
    }
  });

  socket.on("move", async ({ roomId, from, to, promotion = "q" }) => 
  {
    const room = rooms.get(roomId);
    if (!room || room.status !== "active") return;

    const player = room.players.find(p => p.socketId === socket.id);
    if (!player || room.chess.turn() !== player.color) return socket.emit("game_error", "It is not your turn");

    try 
    {
      const timedOut = updateClock(room);

      if (timedOut) 
      {
        await persist(room);
        io.to(room.roomId).emit("game_state", safeState(room));
        return;
      }

      room.chess.move({ from, to, promotion });

      room.clocks[player.color] += room.increment;

      console.log(
  "CLOCK:",
  player.color,
  room.clocks[player.color],
  "INCREMENT:",
  room.increment
);

      room.lastTick = Date.now();

      if (room.chess.isGameOver()) 
      {
        room.status = "finished";

        if (room.chess.isCheckmate()) 
        {
            room.result = player.color === "w" ? "1-0" : "0-1";
            room.endReason = "checkmate";
        } 
        else 
        {
            room.result = "1/2-1/2";
            room.endReason = "draw";
        }
      }
      await persist(room);
      io.to(room.roomId).emit("game_state", safeState(room));
    } 
    catch 
    {
      socket.emit("game_error", "Illegal move");
    }
  });

  socket.on("resign", async ({ roomId }) => 
  {
    const room = rooms.get(roomId);
    if (!room || room.status !== "active") return;

    const player = room.players.find(p => p.socketId === socket.id);
    if (!player) return;

    const timedOut = updateClock(room);

    if (timedOut) 
    {
      await persist(room);
      io.to(room.roomId).emit("game_state", safeState(room));
      return;
    }

    room.status = "finished";
    room.result = player.color === "w" ? "0-1" : "1-0";
    room.endReason = "resignation";
    room.resignedBy = player.color;

    await persist(room);

    io.to(room.roomId).emit("game_state", safeState(room));
  });
  
  socket.on("offer_draw", ({ roomId }) => 
  {
    const room = rooms.get(roomId);
    if (room) socket.to(roomId).emit("draw_offer");
  });

  socket.on("accept_draw", async ({ roomId }) => 
  {
    const room = rooms.get(roomId);

    if (!room || room.status !== "active") return;

    const timedOut = updateClock(room);

    if (timedOut) 
    {
      await persist(room);
      io.to(room.roomId).emit("game_state", safeState(room));
      return;
    }

    room.status = "finished";
    room.result = "1/2-1/2";
    room.endReason = "draw";

    await persist(room);

    io.to(room.roomId).emit("game_state", safeState(room));
  });

  socket.on("disconnect", () => 
  {
    for (const [id, room] of rooms) 
    {
      const player = room.players.find(p => p.socketId === socket.id);

      if (player && room.status === "active") 
      {
        updateClock(room);

        if (room.status === "finished") 
        {
          persist(room).catch(() => {});
          io.to(id).emit("game_state", safeState(room));
          continue;
        } 

        room.status = "finished";
        room.result = player.color === "w" ? "0-1" : "1-0";
        room.endReason = "disconnect";
        room.resignedBy = null;

        persist(room).catch(() => {});

        io.to(id).emit("game_state", safeState(room));
      }
    }
  });
});

mongoose.connect(process.env.MONGODB_URI)
  .then(() => server.listen(process.env.PORT || 5000, () => console.log(`API listening on ${process.env.PORT || 5000}`)))
  .catch(err => 
  {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });
