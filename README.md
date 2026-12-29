# Chess Arena — Full-Stack React Chess

A modern online-chess style application built with:

- React JS (Create React App, **no Vite**)
- Node.js + Express
- Socket.IO for real-time games
- MongoDB + Mongoose
- chess.js for legal move validation
- JWT authentication
- Responsive dark UI inspired by modern chess platforms

## Features

- Play vs a local opponent
- Real-time multiplayer room support
- Legal chess move validation
- Check, checkmate, stalemate and draw detection
- Move history
- Clocks
- Resign / draw offer controls
- Register / login
- MongoDB persistence for users and saved games
- Modern dashboard, lobby and board UI

## Requirements

Install these first:

1. Node.js LTS
2. MongoDB Community Server OR a MongoDB Atlas account

Check Node:

```powershell
node --version
npm --version
```

## 1. Configure the server

Copy:

`server/.env.example`

to:

`server/.env`

Example:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/chess_arena
JWT_SECRET=change_this_to_a_long_random_secret
CLIENT_URL=http://localhost:3000
```

For Atlas, replace MONGODB_URI with your Atlas connection string.

## 2. Install

From the project root:

```powershell
npm run install-all
```

## 3. Start development

```powershell
npm run dev
```

Open:

http://localhost:3000

The API runs at:

http://localhost:5000

## Multiplayer

1. Open the site in two browser windows.
2. Register/login with two accounts.
3. Go to Play Online.
4. Create a room in one window.
5. Join the room from the second window using the room code.
6. Moves synchronize through Socket.IO.

## MongoDB

If MongoDB is installed locally, make sure the MongoDB service is running.

For Atlas, allow your development IP in Network Access and use the generated connection string.

## Production

Build the React client:

```powershell
cd client
npm run build
```

Then serve the build from a production server or hosting provider. The Node server can be deployed separately.
