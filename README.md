# ♟️ Chess Arena — Full-Stack Online Chess Platform

\<p align="center">
&#x20; \<strong>Your move. Your strategy. Your arena.\</strong>
\</p>

\<p align="center">   A modern, responsive chess application built with React, Node.js, Express, MongoDB and Socket.IO. \</p>

\<p align="center">   \<img src="[https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB](https://img.shields.io/badge/React-20232A?style=for-the-badge\&logo=react\&logoColor=61DAFB)" alt="React" />   \<img src="[https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white](https://img.shields.io/badge/Node.js-339933?style=for-the-badge\&logo=nodedotjs\&logoColor=white)" alt="Node.js" />   \<img src="[https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white](https://img.shields.io/badge/Express-000000?style=for-the-badge\&logo=express\&logoColor=white)" alt="Express" />   \<img src="[https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge\&logo=mongodb\&logoColor=white)" alt="MongoDB" />   \<img src="[https://img.shields.io/badge/Socket.IO-010101?style=for-the-badge&logo=socketdotio&logoColor=white](https://img.shields.io/badge/Socket.IO-010101?style=for-the-badge\&logo=socketdotio\&logoColor=white)" alt="Socket.IO" />   \<img src="[https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge\&logo=javascript\&logoColor=black)" alt="JavaScript" /> \</p>

---

## 📖 About the Project

Chess Arena is a full-stack chess application designed to provide an engaging online chess experience. Players can choose their preferred game style and time control, access their game history, and participate in multiplayer matches.

The application combines a React frontend with a Node.js and Express backend, MongoDB persistence, and Socket.IO for real-time communication.

## 📸 Application Screenshots

### 🏠 Home Page

![Chess Arena Home Page](screenshots/home.png)

### 🎮 Play — Choose Game Style and Time

![Chess Arena Play Page](screenshots/play.png)

### 📜 Game History

![Chess Arena Game History](screenshots/game-history.png)

### 🔐 Login and Registration

![Chess Arena Authentication](screenshots/authentication.png)

### ⏳ Waiting Room

![Chess Arena Waiting Room](screenshots/waiting-room.png)

### 🏆 Game Over

![Chess Arena Game Over](screenshots/game-over.png)

---

## ✨ Features

- ♟️ Chess gameplay with legal move validation
- 🌐 Multiplayer room support using Socket.IO
- 🎮 Game style and time control selection
- ⏱️ Chess clocks
- 📜 Move history
- 🏆 Checkmate, stalemate and draw detection
- 👤 User registration and login
- 💾 MongoDB persistence for users and saved games
- 📊 Game history
- 🔄 Resign and draw offer controls
- 📱 Responsive interface with a modern dark theme

## 🛠️ Technology Stack

| Technology | Purpose                             |
| ---------- | ----------------------------------- |
| React.js   | Frontend user interface             |
| Node.js    | Backend runtime                     |
| Express.js | REST API and server                 |
| Socket.IO  | Real-time multiplayer communication |
| MongoDB    | Database                            |
| Mongoose   | Database modelling                  |
| chess.js   | Chess rules and move validation     |
| JWT        | Authentication                      |
| CSS        | Responsive styling                  |

## 🏗️ Application Architecture

```text
                 CHESS ARENA
                      |
          +-----------+-----------+
          |                       |
     React Client             Express Server
          |                       |
     User Interface          REST API
          |                       |
          +------ Socket.IO ------+
                                  |
                         +--------+--------+
                         |                 |
                      MongoDB        Authentication
                         |
                    Users & Games
```

## ⚙️ Getting Started

Follow these instructions to run Chess Arena locally.

### Prerequisites

Install the following:

- Node.js LTS
- npm
- MongoDB Community Server or MongoDB Atlas account
- Git

Check your Node.js and npm versions:

```bash
node --version
npm --version
```

### 1. Clone the Repository

```bash
git clone https://github.com/TanayLumbhani/chess-arena-fullstack.git
cd chess-arena-fullstack
```

### 2. Configure Environment Variables

Create a `.env` file inside the `server` directory.

Use the following configuration:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:3000
```

For MongoDB Atlas, replace the database URI with your Atlas connection string.

**Important:** Never upload your actual `.env` file or database credentials to GitHub.

### 3. Install Dependencies

From the project root, run:

```bash
npm run install-all
```

### 4. Start the Application

Run:

```bash
npm run dev
```

Open the application:

- **Frontend:** [http://localhost:3000](http://localhost:3000)
- **Backend:** [http://localhost:5000](http://localhost:5000)

## 🌐 Multiplayer Gameplay

To test multiplayer functionality:

1. Open Chess Arena in two separate browser windows.
2. Register or log in with two accounts.
3. Navigate to the online play section.
4. Create a multiplayer room in one window.
5. Join the room from the second window using its room code.
6. Play and test real-time move synchronization.

## 🗄️ Database

Chess Arena uses MongoDB with Mongoose for data modelling and persistence.

The application stores user information and saved game data in the database.

For local development, ensure MongoDB is running. For Atlas, configure your connection string and allow your development IP in Network Access.

## 🚀 Future Improvements

- Enhanced player profiles and statistics
- Player rankings and leaderboards
- Improved matchmaking
- Additional chess themes and board customization
- Tournament and competitive game modes

## 👨‍💻 Author

**Tanay Lumbhani**

- GitHub: [@TanayLumbhani](https://github.com/TanayLumbhani)
- Repository: [Chess Arena — Full Stack](https://github.com/TanayLumbhani/chess-arena-fullstack)

---

\<p align="center">
&#x20; \<strong>♟️ Chess Arena — Your move. Your strategy. Your arena.\</strong>
\</p>
