import React, { useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import { Chess } from "chess.js";
import { Crown, Swords, Trophy, Users, LogIn, UserPlus, Plus, DoorOpen, Flag, Handshake, Copy, RotateCcw, Zap } from "lucide-react";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";
const socket = io(API, { autoConnect: false });


function AuthTransition() 
{
  return (
    <div className="auth-transition">
      <div className="auth-transition-content">

        <div className="auth-transition-piece">
          ♟
        </div>

        <h1 className="auth-transition-title">
          CHESS ARENA
        </h1>

        <div className="auth-transition-subtitle">
          Enter the arena
        </div>

        <div className="auth-transition-line" />

      </div>
    </div>
  );
}

function App() 
{
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("chess_user") || "null"));
  const [token, setToken] = useState(localStorage.getItem("chess_token") || "");
  const [showAuthTransition, setShowAuthTransition] = useState(false);
  const [page, setPage] = useState("home");
  const [roomId, setRoomId] = useState("");
  const [authMode, setAuthMode] = useState("login");
  

  const logout = () => 
  {
    localStorage.removeItem("chess_user");
    localStorage.removeItem("chess_token");
    setUser(null); setToken("");
    setPage("home");
  };

  if (!user) {
  return (
    <>
      <Auth
        mode={authMode}
        setMode={setAuthMode}
        onAuth={(data) => {
          setShowAuthTransition(true);

          setTimeout(() => {
            setUser(data.user);
            setToken(data.token);

            localStorage.setItem(
              "chess_user",
              JSON.stringify(data.user)
            );

            localStorage.setItem(
              "chess_token",
              data.token
            );

            setShowAuthTransition(false);
          }, 2400);
        }}
      />

      {showAuthTransition && <AuthTransition />}
    </>
  );
}

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand" onClick={() => setPage("home")}><div className="brand-mark">♞</div><span>CHESS<span>ARENA</span></span></div>
        <nav>
          <button className={page==="home"?"active":""} onClick={() => setPage("home")}>Home</button>
          <button className={page==="play"?"active":""} onClick={() => setPage("play")}><Swords size={16}/> Play</button>
          <button className={page==="history"?"active":""} onClick={() => setPage("history")}><Trophy size={16}/> Games</button>
        </nav>
        <div className="profile"><div className="avatar">{user.username[0].toUpperCase()}</div><div><b>{user.username}</b><small>{user.rating} rating</small></div><button onClick={logout}>Logout</button></div>
      </header>
      <main>
        {page==="home" && <Home user={user} goPlay={() => setPage("play")} />}
        {page==="play" && <Lobby user={user} token={token} />}
        {page==="history" && <History token={token} user={user} />}
      </main>
    </div>
  );
}

function Auth({ mode, setMode, onAuth }) 
{
  const [form, setForm] = useState({username:"",email:"",password:""});
  const [error,setError] = useState("");
  const submit = async e => {
    e.preventDefault(); setError("");
    try {
      const endpoint = mode==="login" ? "/api/auth/login" : "/api/auth/register";
      const res = await fetch(API+endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)});
      const data = await res.json();
      if(!res.ok) throw new Error(data.message);
      onAuth(data);
    } catch(e) { setError(e.message); }
  };
  return <div className="auth-page">
    <div className="auth-art"><div className="glow"/><div className="big-knight">♞</div><h1>Chess Arena</h1><p>Think deeper. Move smarter.</p></div>
    <form className="auth-card" onSubmit={submit}>
      <div className="logo-mini">♜</div><h2>{mode==="login"?"Welcome back":"Create your account"}</h2><p className="muted">{mode==="login"?"Enter the arena and continue your games.":"Join the arena and start climbing."}</p>
      {mode==="register" && <input placeholder="Username" value={form.username} onChange={e=>setForm({...form,username:e.target.value})}/>}
      <input type="email" placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
      <input type="password" placeholder="Password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/>
      {error && <div className="error">{error}</div>}
      <button className="primary big" type="submit">{mode==="login"?<><LogIn size={18}/> Sign in</>:<><UserPlus size={18}/> Create account</>}</button>
      <button className="text-button" type="button" onClick={()=>setMode(mode==="login"?"register":"login")}>{mode==="login"?"New here? Create an account":"Already have an account? Sign in"}</button>
    </form>
  </div>
}

function Home({user,goPlay}) 
{
  return <section className="home">
    <div className="hero">
      <div><div className="eyebrow"><Zap size={15}/> LIVE CHESS PLATFORM</div><h1>Play chess.<br/><em>Stay sharp.</em></h1><p>Real-time games, clean analysis, competitive rooms and a beautiful board built for serious play.</p><button className="primary hero-btn" onClick={goPlay}><Swords/> Play online</button></div>
      <div className="hero-board">
        <BoardMini/>
      </div>
    </div>
    <div className="stat-row">
      <div>
        <strong>{user.rating}</strong>
        <span>Your rating</span>
      </div>
      <div>
        <strong>10+0</strong>
        <span>Popular time control</span>
      </div>
      <div>
        <strong>♞</strong>
        <span>Fair-play focused</span>
      </div>
    </div>
    <div className="feature-grid">
      <Feature icon={<Users/>} title="Live multiplayer" text="Create a private room and invite a friend with a short room code."/>
      <Feature icon={<Crown/>} title="Competitive feel" text="Clocks, ratings, move history and a focused dark interface."/>
      <Feature icon={<Trophy/>} title="Your games" text="Completed online games are stored in MongoDB for your account."/>
    </div>
  </section>
}

function Feature({icon,title,text}) { return <div className="feature"><div className="feature-icon">{icon}</div><h3>{title}</h3><p>{text}</p></div> }

function BoardMini(){
  const pieces = ["♜","","♝","♛","♚","♝","","♜","♟","♟","♟","","♟","♟","♟","♟","","","","","","♞","","","♙","","","","♙","","","","","","","","","","♙","","","♙","♙","♙","♙","♙","♙","♙","♘","♙","♖","","","♕","♔","","♖"];
  return <div className="mini-board">{Array.from({length:64},(_,i)=><div key={i} className={`sq ${(Math.floor(i/8)+i)%2===0?"light":"dark"}`}>{pieces[i]&&<span>{pieces[i]}</span>}</div>)}</div>
}

function Lobby({ user, token })
{
  const [mode, setMode] = useState("menu");
  const [roomId, setRoomId] = useState("");
  const [time, setTime] = useState(10);
  const [increment, setIncrement] = useState(0);

  const timeControls = [
    {
      time: 3,
      increment: 2,
      title: "Blitz",
      subtitle: "3 + 2",
      icon: "⚡"
    },
    {
      time: 5,
      increment: 0,
      title: "Blitz",
      subtitle: "5 + 0",
      icon: "🔥"
    },
    {
      time: 10,
      increment: 0,
      title: "Rapid",
      subtitle: "10 + 0",
      icon: "♟"
    },
    {
      time: 15,
      increment: 10,
      title: "Classical",
      subtitle: "15 + 10",
      icon: "🏆"
    }
  ];

  const selectedControl = timeControls.find(
    c => c.time === time && c.increment === increment
  );

  if (mode === "game")
  {
    return (
      <Game
        token={token}
        user={user}
        roomId={roomId}
        time={time}
        increment={increment}
        onExit={() => setMode("menu")}
      />
    );
  }

  const startGame = () =>
  {
    setRoomId("");
    setMode("game");
  };

  const joinGame = () =>
  {
    if (!roomId.trim())
    {
      alert("Please enter a room code.");
      return;
    }

    setRoomId(roomId.trim().toUpperCase());
    setMode("game");
  };

  return (
    <div className="lobby-page">

      <div className="lobby-hero">

        <div className="lobby-badge">
          <span className="live-dot"></span>
          ONLINE CHESS
        </div>

        <h1>
          Play Chess.
          <span> Your Way.</span>
        </h1>

        <p>
          Challenge a friend, choose your time control,
          and start playing instantly.
        </p>

      </div>


      <div className="lobby-grid">

        {/* CREATE GAME */}

        <div className="lobby-card create-card">

          <div className="card-icon create-icon">
            ♟
          </div>

          <div className="card-heading">
            <h2>Start a Game</h2>
            <p>Create a private chess room and invite your opponent.</p>
          </div>


          <div className="section-label">
            TIME CONTROL
          </div>


          <div className="time-controls">

            {timeControls.map(control => (

              <button
                key={`${control.time}-${control.increment}`}
                className={`time-card ${
                  time === control.time &&
                  increment === control.increment
                    ? "selected"
                    : ""
                }`}
                onClick={() =>
                {
                  setTime(control.time);
                  setIncrement(control.increment);
                }}
              >

                <span className="time-icon">
                  {control.icon}
                </span>

                <span className="time-name">
                  {control.title}
                </span>

                <strong>
                  {control.subtitle}
                </strong>

              </button>

            ))}

          </div>


          {selectedControl && (

            <div className="selected-control">

              <div>
                <span>Selected</span>
                <strong>
                  {selectedControl.title}
                </strong>
              </div>

              <b>
                {selectedControl.subtitle}
              </b>

            </div>

          )}


          <button
            className="primary-lobby-button"
            onClick={startGame}
          >
            <span>♟</span>
            Create New Game
          </button>

        </div>


        {/* JOIN GAME */}

        <div className="lobby-card join-card">

          <div className="card-icon join-icon">
            🔗
          </div>

          <div className="card-heading">
            <h2>Join a Game</h2>
            <p>
              Enter a room code to join an existing chess game.
            </p>
          </div>


          <div className="section-label">
            ROOM CODE
          </div>


          <div className="room-input-wrap">

            <input
              value={roomId}
              onChange={e =>
                setRoomId(e.target.value.toUpperCase())
              }
              onKeyDown={e =>
              {
                if (e.key === "Enter")
                {
                  joinGame();
                }
              }}
              placeholder="ABC123"
              maxLength={6}
              autoComplete="off"
            />

            <span>
              {roomId.length}/6
            </span>

          </div>


          <button
            className="join-lobby-button"
            onClick={joinGame}
          >
            <span>→</span>
            Join Game
          </button>


          <div className="join-divider">
            <span>OR</span>
          </div>


          <div className="quick-info">

            <div>
              <span>⚡</span>
              <p>
                <b>Fast matchmaking</b>
                <small>Connect instantly</small>
              </p>
            </div>

            <div>
              <span>🔒</span>
              <p>
                <b>Private rooms</b>
                <small>Play with your friend</small>
              </p>
            </div>

          </div>

        </div>

      </div>


      <div className="lobby-footer">

        <span>
          ♟ Chess Arena
        </span>

        <span>
          Choose your game • Make your move • Have fun
        </span>

      </div>

    </div>
  );
}

function Game({token,user,roomId,time,increment,onExit}) 
{
  const [state,setState]=useState(null);
  const [error,setError]=useState("");
  const [selected,setSelected]=useState(null);
  const [showGameStart, setShowGameStart] = useState(false);
  const [drawOffered,setDrawOffered]=useState(false);

  const [created,setCreated]=useState(false);
  const [flipped,setFlipped]=useState(false);

  const [displayClocks, setDisplayClocks] = useState({
    w: time * 60 * 1000,
    b: time * 60 * 1000
  });
  const [clockSync, setClockSync] = useState(null);


  useEffect(() => 
  {
    if (state?.status === "active") 
    {
      setShowGameStart(true);

      const timer = setTimeout(() => 
      {  
        setShowGameStart(false);
      }, 1600);

      return () => clearTimeout(timer);
    }
  }, [state?.status]);


  // 1. SOCKET CONNECTION
  useEffect(() =>
  {
    socket.connect();

    const onCreated = (s) =>
    {
      setState(s);
      setCreated(true);
    };

    const onState = (s) =>
    {
      setState(s);
    };

    const onError = (e) =>
    {
      setError(e);

      setTimeout(() =>
      {
        setError("");
      }, 2500);
    };

    const onDraw = () =>
    {
      setDrawOffered(true);
    };


    socket.on("room_created", onCreated);
    socket.on("game_state", onState);
    socket.on("game_error", onError);
    socket.on("draw_offer", onDraw);


    if(roomId)
    {
      socket.emit("join_room", {
        token,
        roomId
      });
    }
    else
    {
      socket.emit("create_room", {
        token,
        time: time * 60,
        increment
      });
    }


    return () =>
    {
      socket.off("room_created", onCreated);
      socket.off("game_state", onState);
      socket.off("game_error", onError);
      socket.off("draw_offer", onDraw);
      socket.disconnect();
    };

  }, []);


  // 2. SYNC CLOCKS FROM SERVER
  useEffect(() =>
{
  if (!state?.clocks) return;

  const now = Date.now();

  setDisplayClocks({
    w: state.clocks.w ?? time * 60 * 1000,
    b: state.clocks.b ?? time * 60 * 1000
  });

  setClockSync({
    receivedAt: now,
    clocks: {
      w: state.clocks.w ?? time * 60 * 1000,
      b: state.clocks.b ?? time * 60 * 1000
    },
    turn: state.turn
  });

}, [
  state?.clocks?.w,
  state?.clocks?.b,
  state?.turn,
  time
]);


  // 3. LOCAL CLOCK COUNTDOWN
  useEffect(() =>
{
  if (!state || state.status !== "active" || !clockSync) return;

  const timer = setInterval(() =>
  {
    if (!clockSync) return;

    const elapsed = Date.now() - clockSync.receivedAt;

    setDisplayClocks(() =>
    {
      const next = {
        w: clockSync.clocks.w,
        b: clockSync.clocks.b
      };

      if (clockSync.turn === "w")
      {
        next.w = Math.max(
          0,
          clockSync.clocks.w - elapsed
        );
      }
      else if (clockSync.turn === "b")
      {
        next.b = Math.max(
          0,
          clockSync.clocks.b - elapsed
        );
      }

      return next;
    });

  }, 100);

  return () =>
  {
    clearInterval(timer);
  };

}, [state?.status, clockSync]);


  const me = state?.players?.find(
   p => p.username === user.username
  );

  const myColor = me?.color;

  const isMyTurn =
    state?.status === "active" &&
    state?.turn === myColor;

  // TEMPORARY DEBUG
console.log("MY USER:", user);
console.log("PLAYERS:", state?.players);
console.log("MY PLAYER:", me);
console.log("MY COLOR:", myColor);
console.log("TURN:", state?.turn);


  const board = useMemo(
    () => state ? new Chess(state.fen) : null,
    [state]
  );


  const makeMove = (from,to) =>
  {
    console.log("MOVING:", from, "TO:", to);
    socket.emit("move", {
      roomId: state.roomId,
      from,
      to
    });

    setSelected(null);
  };


  const clickSquare = (sq) =>
  {
    if(!state || state.status !== "active") return;

    setError("");

    if(!selected)
    {
      const piece = board.get(sq);

      if(
        piece &&
        piece.color === myColor &&
        isMyTurn
      )
      {
         setSelected(sq);
      }
    }
    else
    {
      if(selected === sq)
      {
        setSelected(null);
        return;
      }

      makeMove(selected,sq);
    }
  };


  if(!state)
  {
    return (
      <div className="waiting">
        <div className="spinner"></div>

        <h2>Setting up your game…</h2>

        <p>
          {error || "Connecting to the arena"}
        </p>

        <button
          className="text-button"
          onClick={onExit}
        >
          Back to lobby
        </button>
      </div>
    );
  }

  return (
  <section className="game-page">

    {showGameStart && (
      <div className="game-start-overlay">
        <div className="game-start-content">

          <div className="game-start-icon">
            ♟
          </div>

          <div className="game-start-label">
            MATCH FOUND
          </div>

          <h1>GAME START</h1>

          <div className="game-start-vs">
            <span>♔</span>
            <b>VS</b>
            <span>♚</span>
          </div>

          <div className="game-start-line" />

        </div>
      </div>
    )}

    {state.status === "finished" && (
      <div className="game-over-banner">
      <div className="game-over-icon">♛</div>

      <div className="game-over-content">
        <h2>GAME OVER</h2>

        <p>
  {state.endReason === "resignation"
    ? `${state.resignedBy === "w" ? "White" : "Black"} resigned`
    : state.endReason === "checkmate"
    ? "Checkmate"
    : state.endReason === "disconnect"
    ? "Opponent disconnected"
    : state.endReason === "draw"
    ? "Draw"
    : "The game has ended"}
</p>

<strong>
  {state.result === "1-0"
    ? "White wins"
    : state.result === "0-1"
    ? "Black wins"
    : "Draw"}
</strong>
      </div>

      <button onClick={onExit}>
        Back to Lobby
      </button>
      </div>
    )}
    <div className="game-top"><button className="back" onClick={onExit}>← Lobby</button><div className="room-pill">ROOM <b>{state.roomId}</b>{created&&<button onClick={()=>navigator.clipboard?.writeText(state.roomId)}><Copy size={14}/></button>}</div><div className="game-status">{state.status==="waiting"?"WAITING FOR OPPONENT":state.status==="active"?"LIVE GAME":"GAME OVER"}</div></div>
    <div className="game-layout">
     <div className={`board-wrap ${flipped ? "board-flipped" : ""}`}>

  {/* TOP PLAYER */}
  <div className="player-strip">

    <div className="avatar">
      {(
        state.players.find(
          p => p.color === (flipped ? "w" : "b")
        )?.username || "…"
      )[0]}
    </div>

    <div>
      <b>
        {
          state.players.find(
            p => p.color === (flipped ? "w" : "b")
          )?.username ||
          (flipped ? user.username : "Waiting for player…")
        }
      </b>

      <small>
        {
          state.players.find(
            p => p.color === (flipped ? "w" : "b")
          )?.rating || ""
        }
      </small>
    </div>

    <div
      className={`clock ${
        state.turn === (flipped ? "w" : "b") ? "clock-active" : ""
      }`}
    >
      {formatClock(
        displayClocks[flipped ? "w" : "b"]
      )}
    </div>

  </div>

  {/* BOARD */}
  <ChessBoard
    chess={board}
    selected={selected}
    onClick={clickSquare}
    flipped={flipped}
  />

  {/* BOTTOM PLAYER */}
  <div className="player-strip bottom">

    <div className="avatar">
      {(
        state.players.find(
          p => p.color === (flipped ? "b" : "w")
        )?.username ||
        user.username
      )[0]}
    </div>

    <div>
      <b>
        {
          state.players.find(
            p => p.color === (flipped ? "b" : "w")
          )?.username ||
          user.username
        }
      </b>

      <small>
        {
          state.players.find(
            p => p.color === (flipped ? "b" : "w")
          )?.rating ||
          user.rating ||
          ""
        }
      </small>
    </div>

    <div
      className={`clock ${
        state.turn === (flipped ? "b" : "w") ? "clock-active" : ""
      }`}
    >
      {formatClock(
        displayClocks[flipped ? "b" : "w"]
      )}
    </div>

  </div>

</div>
      <aside className="game-side">
        <div className="moves-panel"><div className="panel-title">Moves <span>{state.history.length}</span></div><div className="moves">{state.history.length===0?<div className="empty">Your first move starts the battle.</div>:Array.from({length:Math.ceil(state.history.length/2)},(_,i)=><div className="move-row" key={i}><span>{i+1}.</span><b>{state.history[i*2]}</b><b>{state.history[i*2+1]||""}</b></div>)}</div></div>
        {drawOffered && <div className="draw-box"><b>Draw offered</b><div><button className="primary" onClick={()=>socket.emit("accept_draw",{roomId:state.roomId})}>Accept</button><button className="secondary" onClick={()=>setDrawOffered(false)}>Decline</button></div></div>}
        <div className="controls">

  <button onClick={()=>setFlipped(v=>!v)}>
    <RotateCcw size={17}/>
    Flip Board
  </button>

  {state.status==="active" && (
    <>
      <button
        onClick={()=>socket.emit("offer_draw",{roomId:state.roomId})}
      >
        <Handshake size={17}/>
        Offer draw
      </button>

      <button
        className="danger"
        onClick={()=>socket.emit("resign",{roomId:state.roomId})}
      >
        <Flag size={17}/>
        Resign
      </button>
    </>
  )}

  {state.status==="finished" && (
    <button onClick={onExit}>
      <RotateCcw size={17}/>
      Back to Lobby
    </button>
  )}

</div>
        {error&&<div className="error">{error}</div>}
      </aside>
    </div>
  </section>
)};

function ChessBoard({chess,selected,onClick,flipped}) {
  if(!chess) return null;

  const board = chess.board();

  const displayBoard = flipped
    ? [...board].reverse().map(row => [...row].reverse())
    : board;

  return (
    <div className={`chess-board ${flipped ? "flipped" : ""}`}>
      {displayBoard.map((row,r) =>
        row.map((piece,c) => {

          const actualRow = flipped ? 7-r : r;
          const actualCol = flipped ? 7-c : c;

          const sq =
            String.fromCharCode(97 + actualCol) +
            (8 - actualRow);

          const isSelected = sq === selected;

          return (
            <button
              key={sq}
              onClick={() => onClick(sq)}
              className={`board-square ${
                (r+c)%2===0 ? "light" : "dark"
              } ${isSelected ? "selected" : ""}`}
            >
              <span className={`piece p-${piece?.color||"x"}`}>
                {piece ? unicodePiece(piece.type,piece.color) : ""}
              </span>

              {c===0 && (
                <i className="rank">
                  {8-actualRow}
                </i>
              )}

              {r===7 && (
                <i className="file">
                  {String.fromCharCode(97+actualCol)}
                </i>
              )}
            </button>
          );
        })
      )}
    </div>
  );
}
function unicodePiece(type,color){return ({p:color==="w"?"♙":"♟",r:color==="w"?"♖":"♜",n:color==="w"?"♘":"♞",b:color==="w"?"♗":"♝",q:color==="w"?"♕":"♛",k:color==="w"?"♔":"♚"})[type]}
function formatClock(ms){const total=Math.max(0,Math.floor(ms/1000));return `${String(Math.floor(total/60)).padStart(2,"0")}:${String(total%60).padStart(2,"0")}`}

function History({token, user}) {
  const [games, setGames] = useState([]);
  const [selectedGame, setSelectedGame] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);

    fetch(API + "/api/games/mine", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then(r => r.json())
      .then(data => {
        setGames(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        setGames([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [token]);

  const getResult = (game) => {
    const result = String(game.result || "").toLowerCase();

    const isWhite =
      game.white?.username?.toLowerCase() ===
      user.username?.toLowerCase();

    const isBlack =
      game.black?.username?.toLowerCase() ===
      user.username?.toLowerCase();

    // Draw
    if (
      result === "1/2-1/2" ||
      result === "draw" ||
      result.includes("draw")
    ) {
      return {
        label: "DRAW",
        className: "draw"
      };
    }

    // White won
    if (
      result === "1-0" ||
      result === "white" ||
      result.includes("white won") ||
      result.includes("white wins")
    ) {
      return isWhite
        ? { label: "WIN", className: "win" }
        : { label: "LOSS", className: "loss" };
    }

    // Black won
    if (
      result === "0-1" ||
      result === "black" ||
      result.includes("black won") ||
      result.includes("black wins")
    ) {
      return isBlack
        ? { label: "WIN", className: "win" }
        : { label: "LOSS", className: "loss" };
    }

    // Fallback for already-user-specific results
    if (result.includes("win")) {
      return {
        label: "WIN",
        className: "win"
      };
    }

    if (result.includes("loss") || result.includes("lose")) {
      return {
        label: "LOSS",
        className: "loss"
      };
    }

    return {
      label: "DRAW",
      className: "draw"
    };
  };

  return (
    <section className="history page">

      <div className="page-heading">
        <div>
          <div className="eyebrow">YOUR ARCHIVE</div>

          <h1>Game History</h1>

          <p>
            Review your completed multiplayer games and their moves.
          </p>
        </div>

        <div className="history-count">
          {games.length} {games.length === 1 ? "GAME" : "GAMES"}
        </div>
      </div>

      <div className="history-card">

        {loading ? (
          <div className="empty large">
            Loading your games...
          </div>
        ) : games.length === 0 ? (
          <div className="empty large">
            No saved games yet. Play your first online game.
          </div>
        ) : (
          games.map(game => {

            const result = getResult(game);

            const opponent =
              game.white?.username?.toLowerCase() ===
              user.username?.toLowerCase()
                ? game.black?.username || "Black"
                : game.white?.username || "White";

            return (
              <div className="history-row" key={game._id}>

                <div className={`result-dot ${result.className}`}>
                  {result.className === "win"
                    ? "✓"
                    : result.className === "loss"
                    ? "×"
                    : "—"}
                </div>

                <div className="history-game-info">

                  <b>
                    vs {opponent}
                  </b>

                  <small>
                    {new Date(game.createdAt).toLocaleString()}
                  </small>

                  <span className="history-moves-count">
                    {game.moves?.length || 0} moves
                  </span>

                </div>

                <strong className={`history-result ${result.className}`}>
                  {result.label}
                </strong>

                <button
                  className="view-game-btn"
                  onClick={() => setSelectedGame(game)}
                >
                  View Game
                </button>

              </div>
            );
          })
        )}

      </div>

      {selectedGame && (
        <div
          className="game-history-modal"
          onClick={() => setSelectedGame(null)}
        >

          <div
            className="game-history-modal-card"
            onClick={e => e.stopPropagation()}
          >

            <div className="game-history-modal-header">

              <div>
                <div className="eyebrow">
                  COMPLETE GAME
                </div>

                <h2>
                  {selectedGame.white?.username || "White"}
                  {" "}
                  vs
                  {" "}
                  {selectedGame.black?.username || "Black"}
                </h2>

                <small>
                  {new Date(
                    selectedGame.createdAt
                  ).toLocaleString()}
                </small>
              </div>

              <button
                className="close-history"
                onClick={() => setSelectedGame(null)}
              >
                ×
              </button>

            </div>

            <div className="game-history-result">
              <span>RESULT</span>

              <strong
                className={`history-result ${
                  getResult(selectedGame).className
                }`}
              >
                {getResult(selectedGame).label}
              </strong>

              <span>
                {selectedGame.moves?.length || 0} moves
              </span>
            </div>

            <div className="complete-moves">

              <div className="complete-moves-title">
                <b>Move History</b>
                <span>
                  {selectedGame.moves?.length || 0} total moves
                </span>
              </div>

              {!selectedGame.moves ||
              selectedGame.moves.length === 0 ? (

                <div className="empty">
                  No moves were saved for this game.
                </div>

              ) : (

                <div className="complete-moves-list">

                  {Array.from(
                    {
                      length: Math.ceil(
                        selectedGame.moves.length / 2
                      )
                    },
                    (_, i) => (

                      <div
                        className="complete-move-row"
                        key={i}
                      >

                        <span className="move-number">
                          {i + 1}.
                        </span>

                        <b>
                          {selectedGame.moves[i * 2] || ""}
                        </b>

                        <b>
                          {selectedGame.moves[i * 2 + 1] || ""}
                        </b>

                      </div>

                    )
                  )}

                </div>

              )}

            </div>

          </div>

        </div>
      )}

    </section>
  );
}

export default App;
