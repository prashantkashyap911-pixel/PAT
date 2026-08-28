const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const crypto = require('crypto');

const app = express();
app.use(cors({ origin: '*' }));

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  },
  pingTimeout: 30000,
  pingInterval: 10000
});

const PORT = process.env.PORT || 4000;

// ==========================================
// 1. TEEN PATTI RULES & HAND EVALUATOR
// ==========================================

const SUITS = ['S', 'H', 'D', 'C']; // Spades, Hearts, Diamonds, Clubs
const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', 'T', 'J', 'Q', 'K', 'A'];
const RANK_VALUES = {
  '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7,
  '8': 8, '9': 9, 'T': 10, 'J': 11, 'Q': 12, 'K': 13, 'A': 14
};

// Hand Tier Constants
const HAND_TIERS = {
  TRAIL: 6,         // 3 of a kind
  PURE_SEQUENCE: 5, // Straight flush (A-2-3, A-K-Q, etc.)
  SEQUENCE: 4,      // Straight
  FLUSH: 3,         // Color
  PAIR: 2,          // Two cards of same rank
  HIGH_CARD: 1      // Highest card
};

function createFreshDeck() {
  const deck = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ suit, rank, value: RANK_VALUES[rank] });
    }
  }
  return deck;
}

// Cryptographically secure Fisher-Yates shuffle
function shuffleDeck(deck) {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Evaluates a 3-card hand and returns score vector for comparison
 * Pure Sequence ranking in Teen Patti: A-2-3 (Highest), followed by A-K-Q, K-Q-J ... 4-3-2 (Lowest)
 */
function evaluateHand(cards) {
  if (!cards || cards.length !== 3) return { tier: 0, ranks: [0, 0, 0], name: 'Invalid' };

  const sorted = [...cards].sort((a, b) => b.value - a.value);
  const v1 = sorted[0].value;
  const v2 = sorted[1].value;
  const v3 = sorted[2].value;

  const isFlush = (sorted[0].suit === sorted[1].suit && sorted[1].suit === sorted[2].suit);

  // Check Sequence / Straight
  let isSequence = false;
  let sequenceRanks = [];

  // Special A-2-3 check (In Teen Patti, A-2-3 is considered the highest sequence)
  if (v1 === 14 && v2 === 3 && v3 === 2) {
    isSequence = true;
    sequenceRanks = [15, 3, 2]; // 15 represents highest A-2-3
  } else if (v1 === 14 && v2 === 13 && v3 === 12) {
    isSequence = true;
    sequenceRanks = [14, 13, 12]; // A-K-Q second highest
  } else if (v1 - v2 === 1 && v2 - v3 === 1) {
    isSequence = true;
    sequenceRanks = [v1, v2, v3];
  }

  // 1. Trio / Trail (AAA, KKK, etc.)
  if (v1 === v2 && v2 === v3) {
    return {
      tier: HAND_TIERS.TRAIL,
      ranks: [v1, v2, v3],
      name: `Trail of ${sorted[0].rank}s`
    };
  }

  // 2. Pure Sequence (Straight Flush)
  if (isSequence && isFlush) {
    return {
      tier: HAND_TIERS.PURE_SEQUENCE,
      ranks: sequenceRanks,
      name: `Pure Sequence (${sorted.map(c => c.rank).join('-')})`
    };
  }

  // 3. Normal Sequence (Straight)
  if (isSequence) {
    return {
      tier: HAND_TIERS.SEQUENCE,
      ranks: sequenceRanks,
      name: `Sequence (${sorted.map(c => c.rank).join('-')})`
    };
  }

  // 4. Color / Flush
  if (isFlush) {
    return {
      tier: HAND_TIERS.FLUSH,
      ranks: [v1, v2, v3],
      name: `Color (${sorted[0].rank} High)`
    };
  }

  // 5. Pair
  if (v1 === v2) {
    return {
      tier: HAND_TIERS.PAIR,
      ranks: [v1, v2, v3],
      name: `Pair of ${sorted[0].rank}s`
    };
  }
  if (v2 === v3) {
    return {
      tier: HAND_TIERS.PAIR,
      ranks: [v2, v3, v1], // Pair rank first, kicker last
      name: `Pair of ${sorted[1].rank}s`
    };
  }
  if (v1 === v3) {
    return {
      tier: HAND_TIERS.PAIR,
      ranks: [v1, v3, v2],
      name: `Pair of ${sorted[0].rank}s`
    };
  }

  // 6. High Card
  return {
    tier: HAND_TIERS.HIGH_CARD,
    ranks: [v1, v2, v3],
    name: `High Card ${sorted[0].rank}`
  };
}

/**
 * Compare two hands. Returns:
 * 1 if Hand A wins
 * -1 if Hand B wins
 * 0 if exact tie
 */
function compareHands(cardsA, cardsB) {
  const evalA = evaluateHand(cardsA);
  const evalB = evaluateHand(cardsB);

  if (evalA.tier > evalB.tier) return 1;
  if (evalA.tier < evalB.tier) return -1;

  for (let i = 0; i < evalA.ranks.length; i++) {
    if (evalA.ranks[i] > evalB.ranks[i]) return 1;
    if (evalA.ranks[i] < evalB.ranks[i]) return -1;
  }
  return 0;
}

// ==========================================
// 2. ROOM & GAME STATE ENGINE
// ==========================================

const rooms = new Map();

class GameRoom {
  constructor(roomCode, isPublic = false, bootAmount = 10) {
    this.roomCode = roomCode;
    this.isPublic = isPublic;
    this.bootAmount = bootAmount;
    this.maxStake = bootAmount * 128;
    this.currentStake = bootAmount; // Base bet unit (1x)
    this.pot = 0;
    this.players = []; // Array of Player objects
    this.dealerIndex = 0;
    this.currentTurnIndex = -1;
    this.status = 'WAITING'; // 'WAITING', 'PLAYING', 'SHOWDOWN', 'ROUND_OVER'
    this.deck = [];
    this.turnTimer = null;
    this.timeRemaining = 25;
    this.sideShowRequest = null; // { fromId, toId }
    this.ledger = []; // [{ round: 1, winner: 'Alice', amount: 300, timestamp: '' }]
    this.roundCount = 0;
  }

  addPlayer(socketId, name, avatar) {
    const existingIndex = this.players.findIndex(p => p.socketId === socketId);
    if (existingIndex !== -1) return this.players[existingIndex];

    const player = {
      socketId,
      name: name.trim().slice(0, 14) || `Player-${socketId.slice(0, 4)}`,
      avatar: avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${socketId}`,
      chips: 2000,
      cards: [],
      isSeen: false,
      isFolded: false,
      isActive: true, // connected
      lastAction: 'Joined table',
      disconnectTimer: null,
      sideShowAvailable: false
    };

    this.players.push(player);
    return player;
  }

  removePlayer(socketId) {
    const index = this.players.findIndex(p => p.socketId === socketId);
    if (index === -1) return;

    const player = this.players[index];
    if (player.disconnectTimer) clearTimeout(player.disconnectTimer);

    if (this.status === 'PLAYING') {
      player.isFolded = true;
      player.isActive = false;
      if (this.currentTurnIndex === index) {
        this.nextTurn();
      }
      this.checkRoundEnd();
    } else {
      this.players.splice(index, 1);
    }
  }

  startNewRound() {
    const activePlayers = this.players.filter(p => p.chips >= this.bootAmount && p.isActive);
    if (activePlayers.length < 2) {
      this.status = 'WAITING';
      this.broadcastState('Not enough players with minimum balance to start.');
      return;
    }

    this.roundCount++;
    this.status = 'PLAYING';
    this.pot = 0;
    this.currentStake = this.bootAmount;
    this.sideShowRequest = null;
    this.deck = shuffleDeck(createFreshDeck());

    // Deduct boot amount from participating players
    this.players.forEach(p => {
      if (p.chips >= this.bootAmount && p.isActive) {
        p.chips -= this.bootAmount;
        this.pot += this.bootAmount;
        p.cards = [this.deck.pop(), this.deck.pop(), this.deck.pop()];
        p.isSeen = false;
        p.isFolded = false;
        p.lastAction = 'Boot Collected';
      } else {
        p.cards = [];
        p.isFolded = true;
        p.lastAction = 'Sitting Out';
      }
    });

    // Advance dealer
    this.dealerIndex = (this.dealerIndex + 1) % this.players.length;
    // Turn starts with player next to dealer
    this.currentTurnIndex = (this.dealerIndex + 1) % this.players.length;
    while (this.players[this.currentTurnIndex].isFolded) {
      this.currentTurnIndex = (this.currentTurnIndex + 1) % this.players.length;
    }

    this.resetTurnTimer();
    this.broadcastState('Cards dealt! Round started.');
  }

  resetTurnTimer() {
    if (this.turnTimer) clearInterval(this.turnTimer);
    this.timeRemaining = 25;

    this.turnTimer = setInterval(() => {
      this.timeRemaining--;
      io.to(this.roomCode).emit('timer_tick', {
        timeRemaining: this.timeRemaining,
        currentTurnSocketId: this.players[this.currentTurnIndex]?.socketId
      });

      if (this.timeRemaining <= 0) {
        clearInterval(this.turnTimer);
        const currentPlayer = this.players[this.currentTurnIndex];
        if (currentPlayer) {
          currentPlayer.isFolded = true;
          currentPlayer.lastAction = 'Auto Folded (Time Out)';
          this.nextTurn();
        }
      }
    }, 1000);
  }

  getActivePlayers() {
    return this.players.filter(p => !p.isFolded && p.isActive);
  }

  getPreviousActivePlayerIndex() {
    let index = (this.currentTurnIndex - 1 + this.players.length) % this.players.length;
    while (this.players[index].isFolded || !this.players[index].isActive) {
      index = (index - 1 + this.players.length) % this.players.length;
      if (index === this.currentTurnIndex) return -1;
    }
    return index;
  }

  handlePlayerAction(socketId, action, payload = {}) {
    const playerIndex = this.players.findIndex(p => p.socketId === socketId);
    if (playerIndex === -1) return { error: 'Player not in room.' };

    const player = this.players[playerIndex];

    // Seen Action is allowed at any time during active play
    if (action === 'SEEN') {
      if (!player.isSeen && !player.isFolded) {
        player.isSeen = true;
        player.lastAction = 'Saw Cards';
        this.emitPrivateCards(player);
        this.broadcastState(`${player.name} saw their cards.`);
        return { success: true };
      }
      return { error: 'Invalid seen action.' };
    }

    // All other actions must be on player's active turn
    if (this.currentTurnIndex !== playerIndex) {
      return { error: 'Not your turn.' };
    }

    // 1. FOLD
    if (action === 'FOLD') {
      player.isFolded = true;
      player.lastAction = 'Folded';
      this.broadcastState(`${player.name} folded.`);
      this.nextTurn();
      return { success: true };
    }

    // 2. CHAAL (BET / CALL)
    if (action === 'CHAAL') {
      const multiplier = player.isSeen ? 2 : 1;
      const requiredAmount = this.currentStake * multiplier;

      if (player.chips < requiredAmount) {
        return { error: 'Insufficient chips to make Chaal.' };
      }

      player.chips -= requiredAmount;
      this.pot += requiredAmount;
      player.lastAction = `Chaal: ₹${requiredAmount} (${player.isSeen ? 'Seen' : 'Blind'})`;
      this.broadcastState(`${player.name} played Chaal ₹${requiredAmount}`);
      this.nextTurn();
      return { success: true };
    }

    // 3. RAISE (INCREASE STAKE)
    if (action === 'RAISE') {
      const newBaseStake = this.currentStake * 2;
      if (newBaseStake > this.maxStake) {
        return { error: 'Maximum stake limit reached.' };
      }

      const multiplier = player.isSeen ? 2 : 1;
      const requiredAmount = newBaseStake * multiplier;

      if (player.chips < requiredAmount) {
        return { error: 'Insufficient chips to raise stake.' };
      }

      this.currentStake = newBaseStake;
      player.chips -= requiredAmount;
      this.pot += requiredAmount;
      player.lastAction = `Raised to ₹${requiredAmount}`;
      this.broadcastState(`${player.name} doubled the stake to ₹${newBaseStake}!`);
      this.nextTurn();
      return { success: true };
    }

    // 4. SIDE SHOW (REQUEST TO PREVIOUS PLAYER)
    if (action === 'SIDESHOW_REQUEST') {
      const prevIndex = this.getPreviousActivePlayerIndex();
      if (prevIndex === -1) return { error: 'No previous player available for Side Show.' };

      const prevPlayer = this.players[prevIndex];
      if (!player.isSeen || !prevPlayer.isSeen) {
        return { error: 'Both players must be SEEN to initiate a Side Show.' };
      }

      const requiredAmount = this.currentStake * 2;
      if (player.chips < requiredAmount) {
        return { error: 'Insufficient chips for Side Show.' };
      }

      // Deduct bet for side show
      player.chips -= requiredAmount;
      this.pot += requiredAmount;

      this.sideShowRequest = {
        requesterId: player.socketId,
        targetId: prevPlayer.socketId
      };

      if (this.turnTimer) clearInterval(this.turnTimer);

      io.to(prevPlayer.socketId).emit('sideshow_incoming', {
        fromName: player.name,
        fromSocketId: player.socketId
      });

      this.broadcastState(`${player.name} requested a Side Show from ${prevPlayer.name}.`);
      return { success: true };
    }

    // 5. SHOW / SHOWDOWN (Allowed when only 2 active players remain)
    if (action === 'SHOW') {
      const active = this.getActivePlayers();
      if (active.length !== 2) {
        return { error: 'Show is only allowed when exactly 2 players remain.' };
      }

      const multiplier = player.isSeen ? 2 : 1;
      const requiredAmount = this.currentStake * multiplier;

      if (player.chips < requiredAmount) {
        return { error: 'Insufficient chips for Show.' };
      }

      player.chips -= requiredAmount;
      this.pot += requiredAmount;
      player.lastAction = 'Requested Showdown';

      this.executeShowdown();
      return { success: true };
    }

    return { error: 'Unknown action.' };
  }

  handleSideShowResponse(targetSocketId, accepted) {
    if (!this.sideShowRequest || this.sideShowRequest.targetId !== targetSocketId) {
      return { error: 'No pending side show request.' };
    }

    const requester = this.players.find(p => p.socketId === this.sideShowRequest.requesterId);
    const target = this.players.find(p => p.socketId === this.sideShowRequest.targetId);
    this.sideShowRequest = null;

    if (!requester || !target) {
      this.nextTurn();
      return;
    }

    if (!accepted) {
      this.broadcastState(`${target.name} declined the Side Show request.`);
      this.nextTurn();
      return;
    }

    // Side Show Accepted: Compare hands privately
    const result = compareHands(requester.cards, target.cards);
    if (result === 1) {
      // Requester won, Target must fold
      target.isFolded = true;
      target.lastAction = 'Lost Side Show (Folded)';
      this.broadcastState(`${target.name} lost the Side Show to ${requester.name} and folded.`);
    } else {
      // Target won or exact tie -> Requester folds
      requester.isFolded = true;
      requester.lastAction = 'Lost Side Show (Folded)';
      this.broadcastState(`${requester.name} lost the Side Show to ${target.name} and folded.`);
    }

    // Send private peek of each other's cards to the two involved sockets
    io.to(requester.socketId).emit('sideshow_reveal', {
      opponentName: target.name,
      opponentCards: target.cards
    });
    io.to(target.socketId).emit('sideshow_reveal', {
      opponentName: requester.name,
      opponentCards: requester.cards
    });

    this.checkRoundEnd();
    if (this.status === 'PLAYING') {
      this.nextTurn();
    }
  }

  nextTurn() {
    this.checkRoundEnd();
    if (this.status !== 'PLAYING') return;

    let attempts = 0;
    do {
      this.currentTurnIndex = (this.currentTurnIndex + 1) % this.players.length;
      attempts++;
    } while ((this.players[this.currentTurnIndex].isFolded || !this.players[this.currentTurnIndex].isActive) && attempts <= this.players.length);

    this.resetTurnTimer();
    this.broadcastState();
  }

  checkRoundEnd() {
    const activePlayers = this.getActivePlayers();
    if (activePlayers.length === 1) {
      if (this.turnTimer) clearInterval(this.turnTimer);
      const winner = activePlayers[0];
      winner.chips += this.pot;
      winner.lastAction = `Winner! Won ₹${this.pot}`;

      this.status = 'ROUND_OVER';
      this.ledger.unshift({
        round: this.roundCount,
        winner: winner.name,
        amount: this.pot,
        reason: 'All opponents folded'
      });

      this.broadcastState(`${winner.name} wins ₹${this.pot} by default!`, true);
      this.scheduleNextRound();
    }
  }

  executeShowdown() {
    if (this.turnTimer) clearInterval(this.turnTimer);
    this.status = 'SHOWDOWN';

    const activePlayers = this.getActivePlayers();
    if (activePlayers.length < 2) {
      this.checkRoundEnd();
      return;
    }

    const p1 = activePlayers[0];
    const p2 = activePlayers[1];
    const result = compareHands(p1.cards, p2.cards);

    let winnerMessage = '';
    if (result === 1) {
      p1.chips += this.pot;
      p1.lastAction = `Won ₹${this.pot} with ${evaluateHand(p1.cards).name}`;
      p2.lastAction = `Lost Showdown (${evaluateHand(p2.cards).name})`;
      winnerMessage = `${p1.name} wins ₹${this.pot} with ${evaluateHand(p1.cards).name}!`;
      this.ledger.unshift({ round: this.roundCount, winner: p1.name, amount: this.pot, hand: evaluateHand(p1.cards).name });
    } else if (result === -1) {
      p2.chips += this.pot;
      p2.lastAction = `Won ₹${this.pot} with ${evaluateHand(p2.cards).name}`;
      p1.lastAction = `Lost Showdown (${evaluateHand(p1.cards).name})`;
      winnerMessage = `${p2.name} wins ₹${this.pot} with ${evaluateHand(p2.cards).name}!`;
      this.ledger.unshift({ round: this.roundCount, winner: p2.name, amount: this.pot, hand: evaluateHand(p2.cards).name });
    } else {
      // Exact Tie: Split pot
      const split = Math.floor(this.pot / 2);
      p1.chips += split;
      p2.chips += split;
      p1.lastAction = `Split Pot ₹${split}`;
      p2.lastAction = `Split Pot ₹${split}`;
      winnerMessage = `Exact Tie! Pot split (₹${split} each).`;
      this.ledger.unshift({ round: this.roundCount, winner: `${p1.name} & ${p2.name} (Tie)`, amount: this.pot, hand: 'Tie' });
    }

    this.broadcastState(winnerMessage, true);
    this.scheduleNextRound();
  }

  scheduleNextRound() {
    setTimeout(() => {
      if (this.players.filter(p => p.isActive).length >= 2) {
        this.startNewRound();
      } else {
        this.status = 'WAITING';
        this.broadcastState('Waiting for players to continue...');
      }
    }, 8000);
  }

  emitPrivateCards(player) {
    io.to(player.socketId).emit('my_cards', { cards: player.cards });
  }

  /**
   * Anti-Cheat Blind Client State Masking:
   * Masks opponent cards unless game is in Showdown or Round Over state.
   */
  getSanitizedState(targetSocketId, revealAll = false) {
    const isOver = revealAll || this.status === 'SHOWDOWN' || this.status === 'ROUND_OVER';

    const sanitizedPlayers = this.players.map(p => {
      const isTarget = p.socketId === targetSocketId;
      const showActualCards = isOver || (isTarget && p.isSeen);

      return {
        socketId: p.socketId,
        name: p.name,
        avatar: p.avatar,
        chips: p.chips,
        isSeen: p.isSeen,
        isFolded: p.isFolded,
        isActive: p.isActive,
        lastAction: p.lastAction,
        cardCount: p.cards.length,
        cards: showActualCards ? p.cards : null,
        handEvaluation: (isOver && !p.isFolded) ? evaluateHand(p.cards) : null
      };
    });

    const activePlayers = this.getActivePlayers();
    const canRequestSideShow = this.status === 'PLAYING' &&
      this.currentTurnIndex >= 0 &&
      this.players[this.currentTurnIndex]?.socketId === targetSocketId &&
      this.players[this.currentTurnIndex]?.isSeen &&
      activePlayers.length > 2;

    const canShow = this.status === 'PLAYING' &&
      this.currentTurnIndex >= 0 &&
      this.players[this.currentTurnIndex]?.socketId === targetSocketId &&
      activePlayers.length === 2;

    return {
      roomCode: this.roomCode,
      status: this.status,
      pot: this.pot,
      currentStake: this.currentStake,
      bootAmount: this.bootAmount,
      maxStake: this.maxStake,
      dealerIndex: this.dealerIndex,
      currentTurnSocketId: this.players[this.currentTurnIndex]?.socketId || null,
      timeRemaining: this.timeRemaining,
      players: sanitizedPlayers,
      canRequestSideShow,
      canShow,
      ledger: this.ledger.slice(0, 10),
      roundCount: this.roundCount
    };
  }

  broadcastState(systemMessage = null, revealAll = false) {
    for (const p of this.players) {
      if (p.isActive) {
        const state = this.getSanitizedState(p.socketId, revealAll);
        io.to(p.socketId).emit('game_state_update', {
          state,
          systemMessage
        });
      }
    }
  }
}

// ==========================================
// 3. SOCKET.IO EVENT ROUTER
// ==========================================

io.on('connection', (socket) => {
  console.log(`[Socket Connected] ${socket.id}`);

  // 1. Create Room
  socket.on('create_room', ({ playerName, avatar, bootAmount = 10, isPublic = true }) => {
    const roomCode = crypto.randomBytes(3).toString('hex').toUpperCase();
    const room = new GameRoom(roomCode, isPublic, bootAmount);
    rooms.set(roomCode, room);

    socket.join(roomCode);
    socket.data.roomCode = roomCode;
    room.addPlayer(socket.id, playerName, avatar);

    socket.emit('room_created', { roomCode });
    room.broadcastState(`${playerName} created table ${roomCode}`);
  });

  // 2. Join Room (By code or public match)
  socket.on('join_room', ({ roomCode, playerName, avatar }) => {
    let targetCode = roomCode ? roomCode.toUpperCase().trim() : null;

    if (!targetCode) {
      // Find open public room
      for (const [code, r] of rooms.entries()) {
        if (r.isPublic && r.players.length < 6) {
          targetCode = code;
          break;
        }
      }
    }

    if (!targetCode || !rooms.has(targetCode)) {
      socket.emit('error_message', 'Room not found or table is unavailable.');
      return;
    }

    const room = rooms.get(targetCode);
    if (room.players.length >= 6) {
      socket.emit('error_message', 'Table is full (Maximum 6 players).');
      return;
    }

    socket.join(targetCode);
    socket.data.roomCode = targetCode;
    room.addPlayer(socket.id, playerName, avatar);

    socket.emit('room_joined', { roomCode: targetCode });
    room.broadcastState(`${playerName} joined the table.`);

    // If waiting and table reaches 2+ players, auto-start
    if (room.status === 'WAITING' && room.players.filter(p => p.isActive).length >= 2) {
      setTimeout(() => room.startNewRound(), 2000);
    }
  });

  // 3. Game Actions (Seen, Chaal, Raise, Fold, Show, SideShow)
  socket.on('player_action', ({ action, payload }) => {
    const roomCode = socket.data.roomCode;
    if (!roomCode || !rooms.has(roomCode)) return;

    const room = rooms.get(roomCode);
    const result = room.handlePlayerAction(socket.id, action, payload);
    if (result.error) {
      socket.emit('error_message', result.error);
    }
  });

  // 4. Side Show Agreement
  socket.on('sideshow_response', ({ accepted }) => {
    const roomCode = socket.data.roomCode;
    if (!roomCode || !rooms.has(roomCode)) return;

    const room = rooms.get(roomCode);
    room.handleSideShowResponse(socket.id, accepted);
  });

  // 5. Send Emote / Quick Chat
  socket.on('send_chat', ({ message, emote }) => {
    const roomCode = socket.data.roomCode;
    if (!roomCode || !rooms.has(roomCode)) return;

    const room = rooms.get(roomCode);
    const sender = room.players.find(p => p.socketId === socket.id);
    if (sender) {
      io.to(roomCode).emit('chat_broadcast', {
        senderId: socket.id,
        senderName: sender.name,
        message,
        emote,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
    }
  });

  // 6. Manual Start / Ready Request
  socket.on('request_start', () => {
    const roomCode = socket.data.roomCode;
    if (!roomCode || !rooms.has(roomCode)) return;
    const room = rooms.get(roomCode);
    if (room.status === 'WAITING' || room.status === 'ROUND_OVER') {
      room.startNewRound();
    }
  });

  // 7. Disconnect with Grace Period
  socket.on('disconnect', () => {
    console.log(`[Socket Disconnected] ${socket.id}`);
    const roomCode = socket.data.roomCode;
    if (!roomCode || !rooms.has(roomCode)) return;

    const room = rooms.get(roomCode);
    const player = room.players.find(p => p.socketId === socket.id);
    if (!player) return;

    player.isActive = false;
    player.lastAction = 'Disconnected (Grace Period)';

    // 15-Second Grace period before folding & cleanup
    player.disconnectTimer = setTimeout(() => {
      room.removePlayer(socket.id);
      if (room.players.every(p => !p.isActive)) {
        rooms.delete(roomCode);
        console.log(`[Room Cleaned] Room ${roomCode} removed.`);
      } else {
        room.broadcastState(`${player.name} left the match.`);
      }
    }, 15000);

    room.broadcastState(`${player.name} disconnected. 15s reconnection grace active.`);
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    activeRooms: rooms.size,
    timestamp: new Date().toISOString()
  });
});

server.listen(PORT, () => {
  console.log(`♠️ Teen Patti Game Server listening on port ${PORT}`);
});