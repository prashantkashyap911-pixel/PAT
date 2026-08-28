import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import confetti from 'canvas-confetti';
import {
  Users,
  Trophy,
  Coins,
  Eye,
  ArrowUpCircle,
  HelpCircle,
  MessageCircle,
  Sparkles,
  RefreshCw,
  Copy,
  Check,
  Flame,
  Clock,
  ShieldCheck,
  ChevronDown
} from 'lucide-react';

const getBackendUrl = () => {
  if (typeof window !== 'undefined' && window.__BACKEND_URL__) {
    return window.__BACKEND_URL__;
  }
  try {
    if (typeof process !== 'undefined' && process.env && (process.env.REACT_APP_SERVER_URL || process.env.VITE_SERVER_URL)) {
      return process.env.REACT_APP_SERVER_URL || process.env.VITE_SERVER_URL;
    }
  } catch (_) {
    // Fallback if process is undefined
  }
  return 'http://localhost:4000';
};

const BACKEND_URL = getBackendUrl();

export default function App() {
  const [socket, setSocket] = useState(null);
  const [inRoom, setInRoom] = useState(false);
  const [roomCode, setRoomCode] = useState('');
  const [playerName, setPlayerName] = useState(localStorage.getItem('tp_name') || '');
  const [avatarSeed, setAvatarSeed] = useState(localStorage.getItem('tp_avatar') || 'Arjun');
  const [gameState, setGameState] = useState(null);
  const [myCards, setMyCards] = useState([]);
  const [logs, setLogs] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [showChat, setShowChat] = useState(false);
  const [showLedger, setShowLedger] = useState(false);
  const [sideShowModal, setSideShowModal] = useState(null);
  const [peekModal, setPeekModal] = useState(null);
  const [copied, setCopied] = useState(false);
  const [systemBanner, setSystemBanner] = useState('');

  const chatEndRef = useRef(null);

  // Initialize Socket.io Connection
  useEffect(() => {
    const s = io(BACKEND_URL, { transports: ['websocket', 'polling'] });
    setSocket(s);

    s.on('connect', () => {
      addLog('Connected to game server.');
    });

    s.on('room_created', ({ roomCode }) => {
      setRoomCode(roomCode);
      setInRoom(true);
      addLog(`Room ${roomCode} created. Share the link with friends!`);
    });

    s.on('room_joined', ({ roomCode }) => {
      setRoomCode(roomCode);
      setInRoom(true);
      addLog(`Joined table ${roomCode}`);
    });

    s.on('my_cards', ({ cards }) => {
      setMyCards(cards);
    });

    s.on('game_state_update', ({ state, systemMessage }) => {
      setGameState(state);
      if (systemMessage) {
        setSystemBanner(systemMessage);
        addLog(systemMessage);
        if (systemMessage.includes('wins') || systemMessage.includes('Winner')) {
          confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
        }
      }
    });

    s.on('sideshow_incoming', (data) => {
      setSideShowModal(data);
    });

    s.on('sideshow_reveal', (data) => {
      setPeekModal(data);
    });

    s.on('chat_broadcast', (msg) => {
      setChatMessages((prev) => [...prev.slice(-30), msg]);
    });

    s.on('error_message', (msg) => {
      alert(msg);
    });

    // Check URL query for auto-join room link
    const urlParams = new URLSearchParams(window.location.search);
    const roomParam = urlParams.get('room');
    if (roomParam) {
      setRoomCode(roomParam.toUpperCase());
    }

    return () => s.disconnect();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const addLog = (text) => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setLogs((prev) => [{ text, time }, ...prev.slice(0, 20)]);
  };

  const handleCreateRoom = () => {
    if (!playerName.trim()) return alert('Please enter your player nickname.');
    localStorage.setItem('tp_name', playerName);
    localStorage.setItem('tp_avatar', avatarSeed);
    socket.emit('create_room', {
      playerName,
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${avatarSeed}`,
      bootAmount: 20
    });
  };

  const handleJoinRoom = () => {
    if (!playerName.trim()) return alert('Please enter your player nickname.');
    localStorage.setItem('tp_name', playerName);
    localStorage.setItem('tp_avatar', avatarSeed);
    socket.emit('join_room', {
      roomCode: roomCode.trim().toUpperCase(),
      playerName,
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${avatarSeed}`
    });
  };

  const copyRoomLink = () => {
    const url = `${window.location.origin}/?room=${roomCode}`;
    document.execCommand('copy');
    navigator.clipboard?.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const sendAction = (action, payload = {}) => {
    socket.emit('player_action', { action, payload });
  };

  const sendChat = (message, emote = null) => {
    if (!message && !emote) return;
    socket.emit('send_chat', { message, emote });
    setChatInput('');
  };

  const myPlayer = gameState?.players.find((p) => p.socketId === socket?.id);
  const isMyTurn = gameState?.currentTurnSocketId === socket?.id;
  const activePlayers = gameState?.players.filter((p) => !p.isFolded && p.isActive) || [];

  return (
    <div className="min-h-screen bg-neutral-950 text-slate-100 flex flex-col font-sans select-none overflow-x-hidden">
      {/* Top Navbar */}
      <header className="bg-neutral-900/80 backdrop-blur border-b border-amber-500/20 px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-600 to-yellow-400 flex items-center justify-center shadow-lg shadow-amber-500/20">
            <Flame className="w-6 h-6 text-black font-bold" />
          </div>
          <div>
            <h1 className="font-black tracking-wider text-lg bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-500 bg-clip-text text-transparent">
              TEEN PATTI ROYAL
            </h1>
            <p className="text-xs text-amber-400/60 font-mono">Sandbox Multi-Peer v2.4</p>
          </div>
        </div>

        {inRoom && (
          <div className="flex items-center gap-2">
            <button
              onClick={copyRoomLink}
              className="flex items-center gap-1.5 bg-neutral-800 hover:bg-neutral-700 text-xs px-3 py-1.5 rounded-lg border border-amber-500/30 transition text-amber-300 font-mono"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {roomCode}
            </button>

            <button
              onClick={() => setShowLedger(!showLedger)}
              className="bg-neutral-800 hover:bg-neutral-700 p-2 rounded-lg border border-neutral-700 text-neutral-300 hover:text-amber-300"
              title="View Table Ledger"
            >
              <Trophy className="w-4 h-4" />
            </button>

            <button
              onClick={() => setShowChat(!showChat)}
              className="bg-neutral-800 hover:bg-neutral-700 p-2 rounded-lg border border-neutral-700 text-neutral-300 hover:text-amber-300 relative"
              title="Live Chat"
            >
              <MessageCircle className="w-4 h-4" />
              {chatMessages.length > 0 && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-500 rounded-full animate-ping" />
              )}
            </button>
          </div>
        )}
      </header>

      {/* Main Container */}
      {!inRoom ? (
        /* LOBBY / JOIN CARD */
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-neutral-900/90 border border-amber-500/30 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
            <h2 className="text-xl font-bold text-center mb-1 text-white flex items-center justify-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" /> Enter Live Table
            </h2>
            <p className="text-xs text-neutral-400 text-center mb-6">Play real-time Indian 3-Card Poker with friends</p>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold uppercase text-neutral-400 tracking-wider">Player Name</label>
                <input
                  type="text"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="e.g. RoyalGambit"
                  className="w-full mt-1.5 px-4 py-2.5 bg-neutral-950 border border-neutral-700 rounded-xl focus:outline-none focus:border-amber-400 text-white font-medium"
                  maxLength={14}
                />
              </div>

              <div>
                <label className="text-xs font-semibold uppercase text-neutral-400 tracking-wider">Choose Avatar Seed</label>
                <div className="flex gap-2 mt-1.5 overflow-x-auto pb-2">
                  {['Arjun', 'Kabir', 'Rhea', 'Pooja', 'Vikram', 'Rani'].map((seed) => (
                    <img
                      key={seed}
                      src={`https://api.dicebear.com/7.x/bottts/svg?seed=${seed}`}
                      alt={seed}
                      onClick={() => setAvatarSeed(seed)}
                      className={`w-12 h-12 rounded-xl bg-neutral-800 p-1 cursor-pointer border-2 transition ${
                        avatarSeed === seed ? 'border-amber-400 scale-105' : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase text-neutral-400 tracking-wider">Room Code (Optional)</label>
                <input
                  type="text"
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  placeholder="Enter 6-char code or leave empty"
                  className="w-full mt-1.5 px-4 py-2.5 bg-neutral-950 border border-neutral-700 rounded-xl focus:outline-none focus:border-amber-400 text-amber-300 font-mono font-bold uppercase tracking-widest text-center"
                  maxLength={6}
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={handleCreateRoom}
                  className="w-full py-3 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-black font-extrabold rounded-xl transition shadow-lg shadow-amber-500/20 active:scale-95"
                >
                  Create Table
                </button>
                <button
                  onClick={handleJoinRoom}
                  className="w-full py-3 bg-neutral-800 hover:bg-neutral-700 text-white font-bold rounded-xl transition border border-neutral-700 active:scale-95"
                >
                  Join Match
                </button>
              </div>
            </div>
          </div>
        </main>
      ) : (
        /* LIVE CASINO TABLE VIEW */
        <main className="flex-1 flex flex-col p-2 md:p-6 relative max-w-7xl mx-auto w-full">
          {/* Notification Banner */}
          {systemBanner && (
            <div className="mb-3 px-4 py-2 bg-gradient-to-r from-amber-500/20 via-yellow-500/20 to-amber-500/20 border border-amber-500/40 rounded-xl text-center text-amber-200 text-xs md:text-sm font-semibold animate-pulse">
              {systemBanner}
            </div>
          )}

          {/* 2.5D Casino Poker Oval Table */}
          <div className="flex-1 relative flex items-center justify-center min-h-[420px] md:min-h-[520px]">
            <div className="w-full h-full max-w-5xl rounded-[90px] md:rounded-[180px] bg-gradient-to-b from-emerald-800 via-emerald-900 to-green-950 border-[12px] md:border-[16px] border-amber-950 shadow-[inset_0_0_80px_rgba(0,0,0,0.8),0_20px_50px_rgba(0,0,0,0.9)] relative flex flex-col items-center justify-center p-6 overflow-hidden">
              {/* Table Pattern Overlay */}
              <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

              {/* Center Pot & Stakes */}
              <div className="z-10 text-center bg-black/60 backdrop-blur-md px-6 py-3 rounded-2xl border border-amber-500/40 shadow-2xl flex flex-col items-center animate-fade-in">
                <span className="text-[10px] md:text-xs tracking-widest text-amber-400/80 font-bold uppercase flex items-center gap-1">
                  <Coins className="w-3.5 h-3.5 text-amber-400" /> MAIN POT
                </span>
                <span className="text-2xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 font-mono">
                  ₹{gameState?.pot || 0}
                </span>
                <div className="flex items-center gap-3 text-[11px] text-neutral-300 mt-1 font-mono">
                  <span>Current Stake: <strong className="text-yellow-400">₹{gameState?.currentStake}</strong></span>
                  <span>•</span>
                  <span>Round #{gameState?.roundCount || 1}</span>
                </div>
              </div>

              {/* Players Positioned Around Table */}
              <div className="absolute inset-0 pointer-events-none">
                {gameState?.players.map((player, idx) => {
                  const total = gameState.players.length;
                  const angle = (idx / total) * 2 * Math.PI - Math.PI / 2;
                  // Calculate elliptic coordinates
                  const radiusX = 40; // in percent
                  const radiusY = 38;
                  const left = 50 + radiusX * Math.cos(angle);
                  const top = 50 + radiusY * Math.sin(angle);

                  const isCurrentTurn = gameState.currentTurnSocketId === player.socketId;
                  const isSelf = player.socketId === socket?.id;

                  return (
                    <div
                      key={player.socketId}
                      style={{ left: `${left}%`, top: `${top}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto flex flex-col items-center transition-all duration-300 z-20"
                    >
                      {/* Avatar Bubble */}
                      <div className="relative">
                        <img
                          src={player.avatar}
                          alt={player.name}
                          className={`w-14 h-14 md:w-16 md:h-16 rounded-full bg-neutral-900 border-2 p-1 transition ${
                            player.isFolded
                              ? 'border-neutral-700 opacity-40 grayscale'
                              : isCurrentTurn
                              ? 'border-amber-400 shadow-[0_0_20px_#f59e0b] scale-110'
                              : 'border-emerald-400/50'
                          }`}
                        />
                        {isCurrentTurn && (
                          <div className="absolute -top-2 -right-2 bg-amber-500 text-black text-[10px] font-black px-1.5 py-0.5 rounded-full flex items-center gap-0.5 animate-bounce">
                            <Clock className="w-2.5 h-2.5" />
                            {gameState.timeRemaining}s
                          </div>
                        )}
                        {player.isSeen && !player.isFolded && (
                          <div className="absolute -bottom-1 -right-1 bg-sky-500 text-white text-[9px] font-bold px-1 rounded-md">
                            SEEN
                          </div>
                        )}
                      </div>

                      {/* Name & Balance Card */}
                      <div className="mt-1 bg-neutral-900/90 border border-neutral-700 px-2.5 py-1 rounded-lg text-center shadow-lg min-w-[84px]">
                        <p className="text-[11px] font-bold text-white truncate max-w-[90px]">
                          {player.name} {isSelf && '(You)'}
                        </p>
                        <p className="text-[10px] font-mono font-semibold text-amber-400">
                          ₹{player.chips}
                        </p>
                      </div>

                      {/* Opponent Masked / Revealed Cards */}
                      {!isSelf && !player.isFolded && (
                        <div className="flex gap-1 mt-1">
                          {[0, 1, 2].map((cIdx) => (
                            <div
                              key={cIdx}
                              className={`w-5 h-7 rounded border text-[9px] font-bold flex items-center justify-center shadow ${
                                player.cards && player.cards[cIdx]
                                  ? 'bg-white text-black border-neutral-300'
                                  : 'bg-red-800 border-red-950 text-white'
                              }`}
                            >
                              {player.cards && player.cards[cIdx]
                                ? `${player.cards[cIdx].rank}${renderSuitSymbol(player.cards[cIdx].suit)}`
                                : '🂠'}
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Hand evaluation text on game end */}
                      {player.handEvaluation && (
                        <span className="text-[9px] bg-amber-500/90 text-black px-1 rounded font-bold mt-0.5">
                          {player.handEvaluation.name}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Controls / Player HUD */}
          <div className="mt-4 bg-neutral-900/90 border border-amber-500/20 rounded-2xl p-4 shadow-xl">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              {/* My Hand Display */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  {myPlayer?.isFolded ? (
                    <div className="px-6 py-4 rounded-xl bg-neutral-800/80 border border-neutral-700 text-neutral-400 text-xs font-semibold">
                      You have folded this round
                    </div>
                  ) : myPlayer?.isSeen && myCards.length === 3 ? (
                    <div className="flex gap-2 animate-fade-in">
                      {myCards.map((c, i) => (
                        <CardView key={i} card={c} />
                      ))}
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      {[0, 1, 2].map((i) => (
                        <div
                          key={i}
                          className="w-16 h-24 rounded-xl bg-gradient-to-br from-red-800 to-red-950 border-2 border-red-900 flex flex-col items-center justify-center shadow-lg relative"
                        >
                          <div className="w-12 h-20 border border-red-600/30 rounded-lg flex items-center justify-center">
                            <span className="text-xl">🂠</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {!myPlayer?.isSeen && !myPlayer?.isFolded && gameState?.status === 'PLAYING' && (
                  <button
                    onClick={() => sendAction('SEEN')}
                    className="flex items-center gap-1.5 px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl text-xs shadow-lg transition active:scale-95"
                  >
                    <Eye className="w-4 h-4" /> See Cards
                  </button>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-2 w-full md:w-auto">
                <button
                  disabled={!isMyTurn || myPlayer?.isFolded}
                  onClick={() => sendAction('FOLD')}
                  className="px-5 py-2.5 bg-red-900/60 hover:bg-red-800 border border-red-700/60 text-red-200 font-bold rounded-xl text-xs md:text-sm disabled:opacity-40 transition active:scale-95"
                >
                  Pack / Fold
                </button>

                <button
                  disabled={!isMyTurn || myPlayer?.isFolded}
                  onClick={() => sendAction('CHAAL')}
                  className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-extrabold rounded-xl text-xs md:text-sm shadow-lg shadow-emerald-600/20 disabled:opacity-40 transition active:scale-95"
                >
                  Chaal (₹{(gameState?.currentStake || 0) * (myPlayer?.isSeen ? 2 : 1)})
                </button>

                <button
                  disabled={!isMyTurn || myPlayer?.isFolded || (gameState?.currentStake * 2 > gameState?.maxStake)}
                  onClick={() => sendAction('RAISE')}
                  className="px-5 py-2.5 bg-amber-600 hover:bg-amber-500 text-black font-extrabold rounded-xl text-xs md:text-sm shadow-lg shadow-amber-600/20 disabled:opacity-40 transition active:scale-95 flex items-center gap-1"
                >
                  <ArrowUpCircle className="w-4 h-4" /> 2x Raise
                </button>

                {gameState?.canRequestSideShow && (
                  <button
                    disabled={!isMyTurn}
                    onClick={() => sendAction('SIDESHOW_REQUEST')}
                    className="px-4 py-2.5 bg-purple-700 hover:bg-purple-600 text-white font-bold rounded-xl text-xs md:text-sm transition active:scale-95"
                  >
                    Side Show
                  </button>
                )}

                {gameState?.canShow && (
                  <button
                    disabled={!isMyTurn}
                    onClick={() => sendAction('SHOW')}
                    className="px-6 py-2.5 bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-black font-black rounded-xl text-xs md:text-sm shadow-xl shadow-yellow-500/30 transition active:scale-95"
                  >
                    Show / Showdown
                  </button>
                )}
              </div>
            </div>
          </div>
        </main>
      )}

      {/* Side Show Incoming Modal */}
      {sideShowModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-purple-500/40 rounded-2xl p-6 max-w-sm w-full text-center shadow-2xl">
            <HelpCircle className="w-12 h-12 text-purple-400 mx-auto mb-2 animate-pulse" />
            <h3 className="text-lg font-bold text-white">Side Show Request</h3>
            <p className="text-xs text-neutral-300 mt-2">
              <strong className="text-purple-300">{sideShowModal.fromName}</strong> has asked to compare cards with you.
            </p>
            <div className="grid grid-cols-2 gap-3 mt-6">
              <button
                onClick={() => {
                  socket.emit('sideshow_response', { accepted: false });
                  setSideShowModal(null);
                }}
                className="py-2.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-bold rounded-xl text-xs"
              >
                Deny
              </button>
              <button
                onClick={() => {
                  socket.emit('sideshow_response', { accepted: true });
                  setSideShowModal(null);
                }}
                className="py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl text-xs"
              >
                Accept
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Side Show Peek Modal */}
      {peekModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-amber-500/40 rounded-2xl p-6 max-w-sm w-full text-center shadow-2xl">
            <Eye className="w-10 h-10 text-amber-400 mx-auto mb-2" />
            <h3 className="text-base font-bold text-white">Side Show Cards: {peekModal.opponentName}</h3>
            <div className="flex justify-center gap-2 my-4">
              {peekModal.opponentCards?.map((c, i) => (
                <CardView key={i} card={c} />
              ))}
            </div>
            <button
              onClick={() => setPeekModal(null)}
              className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-xl text-xs mt-2"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Ledger Modal */}
      {showLedger && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-700 rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-400" /> Table Ledger History
              </h3>
              <button onClick={() => setShowLedger(false)} className="text-neutral-400 hover:text-white text-sm">✕</button>
            </div>
            <div className="mt-4 max-h-64 overflow-y-auto space-y-2">
              {gameState?.ledger?.length === 0 ? (
                <p className="text-xs text-neutral-500 text-center py-4">No completed rounds yet.</p>
              ) : (
                gameState?.ledger?.map((item, idx) => (
                  <div key={idx} className="bg-neutral-950 p-2.5 rounded-xl border border-neutral-800 flex justify-between items-center text-xs">
                    <div>
                      <span className="text-neutral-400">Round #{item.round}</span>
                      <p className="font-bold text-amber-300">{item.winner}</p>
                    </div>
                    <div className="text-right font-mono">
                      <span className="text-emerald-400 font-bold">+₹{item.amount}</span>
                      {item.hand && <p className="text-[10px] text-neutral-400">{item.hand}</p>}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Live Chat Drawer */}
      {showChat && (
        <div className="fixed bottom-20 right-4 w-80 bg-neutral-900/95 backdrop-blur-md border border-neutral-700 rounded-2xl shadow-2xl z-50 flex flex-col h-96 overflow-hidden">
          <div className="p-3 bg-neutral-800 border-b border-neutral-700 flex justify-between items-center">
            <span className="text-xs font-bold text-white flex items-center gap-1.5">
              <MessageCircle className="w-3.5 h-3.5 text-amber-400" /> Table Chat
            </span>
            <button onClick={() => setShowChat(false)} className="text-neutral-400 hover:text-white text-xs">✕</button>
          </div>
          <div className="flex-1 p-3 overflow-y-auto space-y-2 text-xs">
            {chatMessages.map((c, i) => (
              <div key={i} className="bg-neutral-950/80 p-2 rounded-lg border border-neutral-800">
                <span className="font-bold text-amber-400">{c.senderName}: </span>
                <span className="text-neutral-200">{c.message || c.emote}</span>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>
          <div className="p-2 border-t border-neutral-800 bg-neutral-950 flex gap-1">
            {['🔥', '😎', '🃏', '💰'].map((em) => (
              <button
                key={em}
                onClick={() => sendChat('', em)}
                className="p-1 hover:bg-neutral-800 rounded text-sm"
              >
                {em}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendChat(chatInput);
            }}
            className="p-2 bg-neutral-950 flex gap-2 border-t border-neutral-800"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Send quick text..."
              className="flex-1 bg-neutral-900 border border-neutral-700 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none"
            />
            <button type="submit" className="bg-amber-500 hover:bg-amber-400 text-black px-3 py-1 rounded-lg text-xs font-bold">
              Send
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

// 2.5D Single Card Component
function CardView({ card }) {
  if (!card) return null;
  const isRed = card.suit === 'H' || card.suit === 'D';

  return (
    <div className="w-16 h-24 md:w-20 md:h-28 bg-white rounded-xl border-2 border-neutral-200 shadow-xl flex flex-col justify-between p-1.5 transform hover:-translate-y-2 transition duration-200 cursor-pointer select-none">
      <div className={`text-xs md:text-sm font-black leading-none ${isRed ? 'text-red-600' : 'text-neutral-900'}`}>
        {card.rank}
        <div className="text-[10px] md:text-xs">{renderSuitSymbol(card.suit)}</div>
      </div>
      <div className={`text-center text-xl md:text-2xl ${isRed ? 'text-red-600' : 'text-neutral-900'}`}>
        {renderSuitSymbol(card.suit)}
      </div>
      <div className={`text-xs md:text-sm font-black leading-none rotate-180 self-end ${isRed ? 'text-red-600' : 'text-neutral-900'}`}>
        {card.rank}
        <div className="text-[10px] md:text-xs">{renderSuitSymbol(card.suit)}</div>
      </div>
    </div>
  );
}

function renderSuitSymbol(suit) {
  switch (suit) {
    case 'S': return '♠';
    case 'H': return '♥';
    case 'D': return '♦';
    case 'C': return '♣';
    default: return '';
  }
}