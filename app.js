// ==================== APP STATE ====================
const state = {
  user: null,
  profile: {
    uid: "804219",
    email: "Guest Player",
    balance: 1000.0,
    inviteCode: "RAJA7788"
  },
  currentTab: "home",
  currentGame: "wingo",
  gameModeSec: 30,
  multiplier: 1,
  betSelection: null, // { type, value, color }
  baseAmount: 1,
  qty: 1,
  historyTab: "game",
  slideIndex: 0,
  wheelDeg: 0,
  authMode: "login",
  walletMode: "deposit",
  favorites: new Set(JSON.parse(localStorage.getItem("raja_favs") || "[]")),
  gameHistory: [],
  myBets: JSON.parse(localStorage.getItem("raja_bets") || "[]"),
  transactions: JSON.parse(localStorage.getItem("raja_txs") || "[]")
};

const MINI_GAMES = [
  { id: "aviator", name: "Aviator", rtp: "97% RTP", emoji: "✈️", bg: "linear-gradient(135deg,#7f1d1d,#dc2626)" },
  { id: "squid", name: "SQUID GAMBLER", rtp: "97.5% RTP", emoji: "🎭", bg: "linear-gradient(135deg,#0f172a,#be185d)" },
  { id: "gorush", name: "GoRush", rtp: "98% RTP", emoji: "🚀", bg: "linear-gradient(135deg,#1e3a8a,#3b82f6)" },
  { id: "pubg", name: "PUBG", rtp: "97% RTP", emoji: "🪖", bg: "linear-gradient(135deg,#422006,#a16207)" },
  { id: "ballonix", name: "BALLONIX", rtp: "97.5% RTP", emoji: "🎈", bg: "linear-gradient(135deg,#1d4ed8,#0ea5e9)" },
  { id: "twistxmas", name: "TWIST X-MAS", rtp: "98% RTP", emoji: "🎄", bg: "linear-gradient(135deg,#064e3b,#0284c7)" }
];

const POPULAR_GAMES = [
  { name: "Aviator", emoji: "✈️", bg: "#991b1b" },
  { name: "Go Rush", emoji: "🚀", bg: "#2563eb" },
  { name: "Aviator", emoji: "🛫", bg: "#7f1d1d" },
  { name: "Cricket", emoji: "🏏", bg: "#0284c7" },
  { name: "Fortune Gems", emoji: "💎", bg: "#b45309" },
  { name: "Fortune Tiger", emoji: "🐯", bg: "#dc2626" },
  { name: "Twist", emoji: "🌀", bg: "#1e293b" },
  { name: "Aviator", emoji: "🛩️", bg: "#be123c" },
  { name: "Money Coming", emoji: "💵", bg: "#15803d" },
  { name: "Mines", emoji: "💣", bg: "#ca8a04" },
  { name: "Super Ace", emoji: "🃏", bg: "#ea580c" },
  { name: "Cricket", emoji: "🏆", bg: "#0369a1" }
];

const SLOT_PROVIDERS = [
  { name: "JILI NEW", emoji: "🤴", bg: "linear-gradient(135deg,#4338ca,#7c3aed)" },
  { name: "JDB", emoji: "👑", bg: "linear-gradient(135deg,#1d4ed8,#9333ea)" },
  { name: "JILI", emoji: "🧞", bg: "linear-gradient(135deg,#4f46e5,#a855f7)" },
  { name: "SPRIBE", emoji: "🎰", bg: "linear-gradient(135deg,#6d28d9,#db2777)" },
  { name: "INOUT", emoji: "🐉", bg: "linear-gradient(135deg,#312e81,#7c3aed)" },
  { name: "PP NEW", emoji: "⚡", bg: "linear-gradient(135deg,#0284c7,#6366f1)" }
];

const RECOMMEND_GAMES = [
  { name: "Olympus 1000", emoji: "⚡", bg: "linear-gradient(135deg,#1e3a8a,#f59e0b)" },
  { name: "Starlight 1000", emoji: "🌟", bg: "linear-gradient(135deg,#0ea5e9,#ec4899)" },
  { name: "Go Labubu!", emoji: "🧸", bg: "linear-gradient(135deg,#f472b6,#a855f7)" },
  { name: "Chicken Road", emoji: "🐔", bg: "linear-gradient(135deg,#f59e0b,#ef4444)" },
  { name: "Chicken Road 2", emoji: "🐣", bg: "linear-gradient(135deg,#dc2626,#b91c1c)" },
  { name: "Lucky Lady", emoji: "👸", bg: "linear-gradient(135deg,#9333ea,#ec4899)" }
];

const FISH_GAMES = [
  { name: "Turn You On", emoji: "🐠", bg: "linear-gradient(135deg,#0284c7,#f59e0b)" },
  { name: "OneShot Fishing", emoji: "🐉", bg: "linear-gradient(135deg,#2563eb,#10b981)" },
  { name: "Lucky Fishing", emoji: "🐡", bg: "linear-gradient(135deg,#0ea5e9,#6366f1)" },
  { name: "Hero Fishing", emoji: "🐙", bg: "linear-gradient(135deg,#dc2626,#0284c7)" },
  { name: "Royal Fishing", emoji: "🐳", bg: "linear-gradient(135deg,#0369a1,#22d3ee)" },
  { name: "All-Star Fishing", emoji: "🦈", bg: "linear-gradient(135deg,#ea580c,#7c3aed)" },
  { name: "Bombing Fishing", emoji: "💥", bg: "linear-gradient(135deg,#4f46e5,#ec4899)" },
  { name: "Dinosaur Tycoon", emoji: "🦖", bg: "linear-gradient(135deg,#b45309,#dc2626)" },
  { name: "Jackpot Fishing", emoji: "🐟", bg: "linear-gradient(135deg,#1d4ed8,#06b6d4)" }
];

// ==================== INITIALIZATION ====================
document.addEventListener("DOMContentLoaded", async () => {
  captureInviteFromUrl();
  renderEntryServers();
  initCarousel();
  renderMiniGames();
  renderHomeSections();
  startWinningFeed();
  renderDailyRewardGrid();
  renderNumberBalls();
  seedInitialHistory();
  startCountdownLoop();
  await initAuth();
  updateUI();
});

// ==================== HERO CAROUSEL ====================
function initCarousel() {
  setInterval(() => {
    state.slideIndex = (state.slideIndex + 1) % 3;
    goToSlide(state.slideIndex);
  }, 4500);
}

function goToSlide(idx) {
  state.slideIndex = idx;
  const slides = document.getElementById("hero-slides");
  if (slides) slides.style.transform = `translateX(-${idx * 100}%)`;
  document.querySelectorAll("#carousel-dots .dot").forEach((d, i) => {
    d.classList.toggle("active", i === idx);
  });
}

// ==================== NAVIGATION & CATEGORIES ====================
function navigateTo(tab) {
  state.currentTab = tab;
  document.querySelectorAll(".page-view").forEach(v => v.classList.remove("active"));
  const target = document.getElementById(`view-${tab}`);
  if (target) target.classList.add("active");

  const navTab = tab === "team-report" ? "promote" : tab;
  document.querySelectorAll(".bottom-nav .nav-item").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.tab === navTab);
  });

  const header = document.getElementById("main-header");
  header.style.display = tab === "game" || tab === "team-report" ? "none" : "flex";
  if (tab === "promote") loadPromotionSummary();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function selectCategory(cat, el) {
  document.querySelectorAll(".cat-tab").forEach(t => t.classList.remove("active"));
  if (el) el.classList.add("active");

  const lotterySec = document.getElementById("section-lottery");
  const dragonBan = document.querySelector(".dragon-banner");
  const miniSec = document.getElementById("section-minigames");

  if (cat === "lobby") {
    lotterySec.style.display = "block";
    dragonBan.style.display = "flex";
    miniSec.style.display = "block";
  } else if (cat === "minigames") {
    lotterySec.style.display = "none";
    dragonBan.style.display = "none";
    miniSec.style.display = "block";
  } else {
    lotterySec.style.display = "block";
    dragonBan.style.display = "none";
    miniSec.style.display = "block";
    showToast(`Showing ${cat.toUpperCase()} games`);
  }
}

function reloadLobby() {
  renderMiniGames();
  showToast("Lobby games refreshed!");
}

// ==================== MINI GAMES ====================
function renderMiniGames() {
  const grid = document.getElementById("minigames-grid");
  if (!grid) return;
  grid.innerHTML = MINI_GAMES.map(g => {
    const liked = state.favorites.has(g.id);
    return `
      <div class="mini-card" style="background:${g.bg}" onclick="playMiniGame('${g.id}')">
        <button class="mini-fav ${liked ? "liked" : ""}" onclick="event.stopPropagation();toggleFav('${g.id}')">♥</button>
        <div class="mini-emoji">${g.emoji}</div>
        <div>
          <div class="mini-name">${g.name}</div>
          <div class="mini-rtp">${g.rtp}</div>
        </div>
      </div>
    `;
  }).join("");
}

function toggleFav(id) {
  if (state.favorites.has(id)) state.favorites.delete(id);
  else state.favorites.add(id);
  localStorage.setItem("raja_favs", JSON.stringify([...state.favorites]));
  renderMiniGames();
}

function playMiniGame(id) {
  const g = MINI_GAMES.find(x => x.id === id);
  if (id === "wheel") {
    navigateTo("money");
    return;
  }
  showToast(`Launching ${g ? g.name : id}... Opening fast Win Go arena!`);
  openGame("wingo");
}

function renderHomeSections() {
  const popEl = document.getElementById("popular-4grid");
  if (popEl) {
    popEl.innerHTML = POPULAR_GAMES.map((g, idx) => `
      <div class="pop-card" onclick="openGame('wingo')">
        ${idx < 3 ? `<span class="pop-rank r${idx + 1}">${idx + 1}</span>` : ""}
        <div class="pop-art" style="background:${g.bg}">${g.emoji}</div>
        <div class="pop-footer">${g.name}</div>
      </div>
    `).join("");
  }

  const renderSlotGrid = (elId, items) => {
    const el = document.getElementById(elId);
    if (!el) return;
    el.innerHTML = items.map(item => `
      <div class="slot-card" onclick="openGame('wingo')">
        <div class="slot-art" style="background:${item.bg}">${item.emoji}</div>
        <div class="slot-footer">${item.name}</div>
      </div>
    `).join("");
  };

  renderSlotGrid("slot-3grid", SLOT_PROVIDERS);
  renderSlotGrid("recommend-3grid", RECOMMEND_GAMES);
  renderSlotGrid("fish-3grid", FISH_GAMES);
}

function startWinningFeed() {
  const names = ["Me***EM", "Me***FB", "B***", "Me***3I", "Me***ZI", "Me***FW", "Ra***9K", "Ak***2P"];
  const games = ["K3", "Win Go", "EVO Live", "Aviator", "5D"];
  const avatars = ["👩🏻‍💼", "🧔🏻", "👩🏻", "👨🏻‍💻", "🧑🏽‍🚀"];

  const renderFeed = () => {
    const feed = document.getElementById("winning-feed");
    if (!feed) return;
    let html = "";
    for (let i = 0; i < 5; i++) {
      const n = names[Math.floor(Math.random() * names.length)];
      const g = games[Math.floor(Math.random() * games.length)];
      const av = avatars[Math.floor(Math.random() * avatars.length)];
      const amt = (Math.random() * 500 + 18).toFixed(2);
      html += `
        <div class="win-row">
          <div class="win-user"><span class="win-av">${av}</span><span>${n}</span></div>
          <div class="win-right">
            <span class="win-game-badge">${g}</span>
            <div class="win-amt-col">
              <div class="win-got">Got ₹${amt}</div>
              <div class="win-lbl">total winnings</div>
            </div>
          </div>
        </div>
      `;
    }
    feed.innerHTML = html;
  };

  renderFeed();
  setInterval(renderFeed, 4000);
}

// ==================== LOTTERY GAME ENGINE ====================
function openGame(gameKey) {
  state.currentGame = gameKey;
  const titles = { wingo: "Win Go", k3: "K3 Lotre", "5d": "5D Lotre", trx: "Trx Win" };
  document.getElementById("game-header-title").textContent = titles[gameKey] || "Win Go";
  updatePeriodLabel();
  navigateTo("game");
  renderGameHistory();
}

function switchGameMode(sec, el) {
  state.gameModeSec = sec;
  document.querySelectorAll(".mode-tab").forEach(b => b.classList.remove("active"));
  if (el) el.classList.add("active");
  updatePeriodLabel();
}

function updatePeriodLabel() {
  const names = { wingo: "Win Go", k3: "K3", "5d": "5D", trx: "Trx Win" };
  const suffix = state.gameModeSec === 30 ? "30s" : `${state.gameModeSec / 60}Min`;
  document.getElementById("period-game-label").textContent = `${names[state.currentGame] || "Win Go"} ${suffix}`;
}

function renderNumberBalls() {
  const grid = document.getElementById("number-balls-grid");
  if (!grid) return;
  let html = "";
  for (let n = 0; n <= 9; n++) {
    let cls = n === 0 ? "ball-0" : n === 5 ? "ball-5" : n % 2 === 1 ? "ball-green" : "ball-red";
    const colorHex = n === 0 || n % 2 === 0 ? "#dc2626" : "#16a34a";
    html += `<button class="num-ball-btn ${cls}" onclick="openBetSheet('Number', '${n}', '${colorHex}')">${n}</button>`;
  }
  grid.innerHTML = html;
}

function getNumberColor(n) {
  if (n === 0) return ["red", "violet"];
  if (n === 5) return ["green", "violet"];
  return n % 2 === 1 ? ["green"] : ["red"];
}

function getCurrentPeriodId() {
  const now = new Date();
  const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const secOfDay = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const roundIdx = Math.floor(secOfDay / state.gameModeSec) + 1;
  return `${ymd}100${String(roundIdx).padStart(4, "0")}`;
}

function seedInitialHistory() {
  const base = parseInt(getCurrentPeriodId().slice(-4), 10);
  const ymd = getCurrentPeriodId().slice(0, 11);
  state.gameHistory = [];
  for (let i = 1; i <= 10; i++) {
    const num = Math.floor(Math.random() * 10);
    state.gameHistory.push({
      period: `${ymd}${String(Math.max(1, base - i)).padStart(4, "0")}`,
      number: num,
      size: num >= 5 ? "Big" : "Small",
      colors: getNumberColor(num)
    });
  }
}

let lastSettledPeriod = "";

function startCountdownLoop() {
  setInterval(() => {
    const nowSec = Math.floor(Date.now() / 1000);
    const rem = state.gameModeSec - (nowSec % state.gameModeSec);
    const periodId = getCurrentPeriodId();

    const mins = String(Math.floor(rem / 60)).padStart(2, "0");
    const secs = String(rem % 60).padStart(2, "0");
    const digitsEl = document.getElementById("countdown-digits");
    if (digitsEl) {
      digitsEl.innerHTML = `<span>${mins[0]}</span><span>${mins[1]}</span>:<span>${secs[0]}</span><span>${secs[1]}</span>`;
    }
    const pidEl = document.getElementById("period-id-text");
    if (pidEl) pidEl.textContent = periodId;

    const lockEl = document.getElementById("lock-overlay");
    const lockNum = document.getElementById("lock-countdown");
    if (rem <= 5 && rem > 0) {
      lockEl.classList.add("active");
      lockNum.textContent = rem;
    } else {
      lockEl.classList.remove("active");
    }

    if (rem === state.gameModeSec && lastSettledPeriod !== periodId) {
      lastSettledPeriod = periodId;
      settleRound(periodId);
    }
  }, 1000);
}

async function settleRound(newPeriodId) {
  const prevNum = Math.floor(Math.random() * 10);
  const prevColors = getNumberColor(prevNum);
  const prevSize = prevNum >= 5 ? "Big" : "Small";
  const settledPeriod = state.gameHistory[0]
    ? String(BigInt(newPeriodId) - 1n)
    : newPeriodId;

  state.gameHistory.unshift({
    period: settledPeriod,
    number: prevNum,
    size: prevSize,
    colors: prevColors
  });
  if (state.gameHistory.length > 20) state.gameHistory.pop();

  // Check user bets for settledPeriod
  let totalWon = 0;
  let hadBet = false;
  state.myBets.forEach(b => {
    if (b.status === "Pending") {
      hadBet = true;
      let won = false;
      let mult = 0;
      if (b.type === "Number" && Number(b.value) === prevNum) { won = true; mult = 9; }
      else if (b.type === "Size" && b.value === prevSize) { won = true; mult = 2; }
      else if (b.type === "Color" && prevColors.includes(b.value.toLowerCase())) {
        won = true;
        mult = b.value === "Violet" ? 4.5 : 1.96;
      }
      b.status = won ? "Win" : "Lose";
      b.payout = won ? +(b.amount * mult).toFixed(2) : 0;
      totalWon += b.payout;
    }
  });

  if (hadBet) {
    if (totalWon > 0) {
      await updateBalance(totalWon, `Win Go Payout (+₹${totalWon})`);
      showToast(`🎉 Congratulations! You won ₹${totalWon.toFixed(2)}!`);
    } else {
      showToast(`Round result: ${prevNum} (${prevSize}). Better luck next round!`);
    }
    localStorage.setItem("raja_bets", JSON.stringify(state.myBets));
  }

  renderGameHistory();
}

function switchHistoryTab(tab, el) {
  state.historyTab = tab;
  document.querySelectorAll(".hist-tab").forEach(b => b.classList.remove("active"));
  if (el) el.classList.add("active");
  renderGameHistory();
}

function renderGameHistory() {
  // Update recent 5 balls strip
  const strip = document.getElementById("recent-balls-strip");
  if (strip) {
    strip.innerHTML = state.gameHistory.slice(0, 5).map(r => {
      const bg = r.colors.includes("green") ? "#16a34a" : "#dc2626";
      return `<span class="mini-res-ball" style="background:${bg}">${r.number}</span>`;
    }).join("");
  }

  const wrap = document.getElementById("game-history-table");
  if (!wrap) return;

  if (state.historyTab === "game") {
    wrap.innerHTML = `
      <table class="hist-table">
        <thead><tr><th>Period</th><th>Number</th><th>Big/Small</th><th>Color</th></tr></thead>
        <tbody>
          ${state.gameHistory.slice(0, 10).map(r => `
            <tr>
              <td>${r.period}</td>
              <td><strong style="color:${r.colors.includes("green") ? "#16a34a" : "#dc2626"};font-size:15px">${r.number}</strong></td>
              <td>${r.size}</td>
              <td><div class="dot-cell">${r.colors.map(c => `<span class="res-dot" style="background:${c === "green" ? "#16a34a" : c === "violet" ? "#9333ea" : "#dc2626"}"></span>`).join("")}</div></td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;
  } else {
    if (!state.myBets.length) {
      wrap.innerHTML = `<div style="padding:24px;text-align:center;color:#6b7280;font-size:13px;">No bets placed yet.</div>`;
      return;
    }
    wrap.innerHTML = `
      <table class="hist-table">
        <thead><tr><th>Period</th><th>Select</th><th>Amount</th><th>Status</th></tr></thead>
        <tbody>
          ${state.myBets.slice(0, 15).map(b => `
            <tr>
              <td>${b.period.slice(-6)}</td>
              <td><strong>${b.value}</strong></td>
              <td>₹${b.amount}</td>
              <td style="font-weight:800;color:${b.status === "Win" ? "#16a34a" : b.status === "Lose" ? "#dc2626" : "#f59e0b"}">
                ${b.status === "Win" ? `+₹${b.payout}` : b.status}
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;
  }
}

// ==================== BETTING SHEET ====================
function setMultiplier(mult, el) {
  state.multiplier = mult;
  document.querySelectorAll(".mult-pill").forEach(p => p.classList.remove("active"));
  if (el) el.classList.add("active");
}

function randomPick() {
  const n = Math.floor(Math.random() * 10);
  openBetSheet("Number", String(n), n % 2 === 1 ? "#16a34a" : "#dc2626");
}

function openBetSheet(type, value, color) {
  state.betSelection = { type, value, color };
  state.qty = state.multiplier;
  document.getElementById("bet-sheet-header").style.background = color;
  document.getElementById("bs-confirm-btn").style.background = color;
  document.getElementById("bs-title").textContent = document.getElementById("period-game-label").textContent;
  document.getElementById("bs-selection").textContent = `Select: ${value}`;
  updateBetTotal();
  document.getElementById("bet-sheet-backdrop").classList.add("active");
}

function closeBetSheet() {
  document.getElementById("bet-sheet-backdrop").classList.remove("active");
}

function setBaseAmount(amt, el) {
  state.baseAmount = amt;
  document.querySelectorAll(".amt-chip").forEach(c => c.classList.remove("active"));
  if (el) el.classList.add("active");
  updateBetTotal();
}

function changeQty(delta) {
  state.qty = Math.max(1, state.qty + delta);
  updateBetTotal();
}

function updateBetTotal() {
  document.getElementById("bs-qty").textContent = state.qty;
  const total = (state.baseAmount * state.qty).toFixed(2);
  document.getElementById("bs-confirm-btn").textContent = `Total amount ₹${total}`;
}

async function confirmBet() {
  const total = state.baseAmount * state.qty;
  if (total > state.profile.balance) {
    showToast("Insufficient balance! Please deposit first.");
    return;
  }
  const period = getCurrentPeriodId();
  await updateBalance(-total, `Bet on ${state.betSelection.value} (${period})`);

  const betObj = {
    user_id: state.user?.id || state.profile.uid,
    user_email: state.profile.email,
    period,
    game: state.currentGame,
    type: state.betSelection.type,
    value: state.betSelection.value,
    amount: total,
    status: "Pending",
    payout: 0,
    created_at: new Date().toISOString()
  };
  state.myBets.unshift(betObj);
  localStorage.setItem("raja_bets", JSON.stringify(state.myBets));

  if (window.sbClient && state.user) {
    await window.sbClient.from("bets").insert({
      user_id: state.user.id,
      period,
      game: state.currentGame,
      bet_type: state.betSelection.type,
      bet_value: state.betSelection.value,
      amount: total,
      status: "Pending"
    });
  }

  closeBetSheet();
  renderGameHistory();
  showToast(`Bet placed: ₹${total} on ${state.betSelection.value}`);
}

// ==================== LUCKY WHEEL & ACTIVITY ====================
let spinPoolAmount = 477.2;
let spinsLeft = 1;

function spinWheel() {
  if (spinsLeft <= 0) {
    showToast("No free spins left! Invite friends to earn more spins.");
    return;
  }
  const btn = document.getElementById("spin-now-btn");
  btn.disabled = true;
  spinsLeft -= 1;
  document.getElementById("gm-spins-left").textContent = spinsLeft;

  const prizes = [600, 8, 5, 8, 10, 300];
  const idx = Math.floor(Math.random() * prizes.length);
  state.wheelDeg += 1440 + idx * 60;
  document.getElementById("lucky-wheel").style.transform = `rotate(${state.wheelDeg}deg)`;

  setTimeout(() => {
    const win = prizes[idx];
    spinPoolAmount = +(spinPoolAmount + win).toFixed(2);
    document.getElementById("gm-pool-val").textContent = spinPoolAmount.toFixed(2);

    const histBox = document.getElementById("gm-spin-history");
    if (histBox) {
      const nowStr = new Date().toISOString().slice(0, 19).replace("T", " ");
      histBox.insertAdjacentHTML("afterbegin", `<div class="gm-hist-row"><span>${nowStr}</span><strong>${win.toFixed(2)}</strong></div>`);
    }
    showToast(`🎡 Won ₹${win.toFixed(2)}! Tap Claim to move to wallet.`);
    btn.disabled = false;
  }, 3300);
}

async function claimSpinPool() {
  if (spinPoolAmount <= 0) {
    showToast("Spin the wheel first to earn cash!");
    return;
  }
  const amt = spinPoolAmount;
  spinPoolAmount = 0;
  document.getElementById("gm-pool-val").textContent = "0.00";
  await updateBalance(amt, `Get Money Spin Claim (+₹${amt.toFixed(2)})`);
  showToast(`🎉 Claimed ₹${amt.toFixed(2)} into your wallet!`);
}

function renderDailyRewardGrid() {
  const grid = document.getElementById("dr-days-grid");
  if (!grid) return;
  const amounts = [1.07, 1.27, 1.57, 1.67, 1.77, 1.87, 1.97, 2.07, 2.17, 2.27, 2.37, 2.47, 2.57, 2.67, 2.77];
  grid.innerHTML = amounts.map((amt, i) => {
    const day = i + 1;
    if (day < 8) {
      return `<div class="dr-day past"><span>${day}</span><span class="dr-mk">Makeup</span><span>₹${amt}</span></div>`;
    }
    if (day === 8) {
      return `<div class="dr-day today" onclick="claimDailyRewardPopup()"><span>8</span><span>👆</span><span>₹${amt}</span></div>`;
    }
    return `<div class="dr-day future"><span>${day}</span><span>🎁</span><span>₹${amt}</span></div>`;
  }).join("");
}

async function claimDailyRewardPopup() {
  const today = new Date().toDateString();
  if (localStorage.getItem("raja_checkin") === today) {
    showToast("Today's Daily Reward already claimed!");
    closeModal("daily-reward-modal");
    return;
  }
  localStorage.setItem("raja_checkin", today);
  await updateBalance(2.07, "Daily Reward Check-In (+₹2.07)");
  closeModal("daily-reward-modal");
  showToast("🎉 Daily Reward ₹2.07 added to your wallet!");
}

async function claimDailyBonus() {
  openModal("daily-reward-modal");
}

function captureInviteFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const inv = (params.get("invite") || "").trim();
    if (inv) {
      localStorage.setItem("raja_pending_invite", inv);
    }
    const saved = localStorage.getItem("raja_pending_invite") || "";
    const eaInv = document.getElementById("ea-invite");
    const authInv = document.getElementById("auth-invite");
    if (eaInv && (inv || (saved && !eaInv.value))) eaInv.value = inv || saved;
    if (authInv && (inv || (saved && !authInv.value))) authInv.value = inv || saved;
  } catch (_e) {}
}

function copyInviteCode() {
  navigator.clipboard?.writeText(state.profile.inviteCode);
  showToast(`Invitation code ${state.profile.inviteCode} copied!`);
}

function copyInviteLink() {
  const link = `${window.location.origin}/?invite=${encodeURIComponent(state.profile.inviteCode)}`;
  navigator.clipboard?.writeText(link);
  showToast("Invitation link copied to clipboard!");
}

function shareInvite(platform) {
  const link = `${window.location.origin}/?invite=${encodeURIComponent(state.profile.inviteCode)}`;
  const text = encodeURIComponent(`Join RajaLuck & win daily bonuses! Use code ${state.profile.inviteCode}: ${link}`);
  if (platform === "whatsapp") window.open(`https://wa.me/?text=${text}`, "_blank");
  else if (platform === "telegram") window.open(`https://t.me/share/url?url=${encodeURIComponent(link)}&text=${text}`, "_blank");
}

let teamReportRows = [];

async function fetchTeamReportRows(dateStr = null) {
  if (window.sbClient && state.user) {
    const { data, error } = await window.sbClient.rpc("get_team_report", {
      p_date: dateStr || null
    });
    if (error) {
      showToast(`Team report error: ${error.message}`);
      return [];
    }
    return (data || []).map(r => ({
      uid: r.uid,
      level: Number(r.level || 1),
      deposit_amount: Number(r.deposit_amount || 0),
      first_deposit_amount: Number(r.first_deposit_amount || 0),
      bet_amount: Number(r.bet_amount || 0),
      commission: Number(r.commission || 0),
      joined_date: r.joined_date || ""
    }));
  }

  // Demo Mode local computation (up to 3 levels)
  const users = getDemoUsers();
  const bets = JSON.parse(localStorage.getItem("raja_bets") || "[]");
  const txs = JSON.parse(localStorage.getItem("raja_txs") || "[]");
  const myCode = String(state.profile.inviteCode || "").toUpperCase();
  const myUid = String(state.profile.uid || "").toUpperCase();

  const matchesRef = (u, parent) => {
    const ref = String(u.referred_by || "").trim().toUpperCase();
    if (!ref) return false;
    return ref === String(parent.invite_code || "").toUpperCase() || ref === String(parent.uid || "").toUpperCase();
  };

  const meObj = { invite_code: myCode, uid: myUid };
  const l1 = users.filter(u => String(u.uid) !== String(state.profile.uid) && matchesRef(u, meObj));
  const l2 = users.filter(u => l1.some(p => matchesRef(u, p)) && String(u.uid) !== String(state.profile.uid));
  const l3 = users.filter(u => l2.some(p => matchesRef(u, p)) && String(u.uid) !== String(state.profile.uid));

  const tagged = [
    ...l1.map(u => ({ user: u, level: 1 })),
    ...l2.map(u => ({ user: u, level: 2 })),
    ...l3.map(u => ({ user: u, level: 3 }))
  ];

  const toLocalYmd = (iso) => {
    if (!iso) return "";
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso).slice(0, 10);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  const out = [];
  tagged.forEach(({ user: u, level }) => {
    const joinedDate = toLocalYmd(u.created_at);
    const userTxs = txs.filter(t =>
      (String(t.user_id) === String(u.id) || String(t.user_id) === String(u.uid) || (t.user_email && t.user_email === u.email)) &&
      String(t.type) === "credit" &&
      String(t.reason || t.description || "").toLowerCase().startsWith("deposit")
    );
    const firstDep = userTxs.length ? userTxs[userTxs.length - 1] : null;
    const depAmt = userTxs
      .filter(t => !dateStr || toLocalYmd(t.created_at) === dateStr)
      .reduce((s, t) => s + Math.abs(Number(t.amount || 0)), 0);
    const firstDepAmt = firstDep && (!dateStr || toLocalYmd(firstDep.created_at) === dateStr)
      ? Math.abs(Number(firstDep.amount || 0))
      : 0;

    const betAmt = bets
      .filter(b =>
        (String(b.user_id) === String(u.id) || String(b.user_id) === String(u.uid) || (b.user_email && b.user_email === u.email)) &&
        (!dateStr || toLocalYmd(b.created_at) === dateStr)
      )
      .reduce((s, b) => s + Number(b.amount || 0), 0);

    if (!dateStr || joinedDate === dateStr || depAmt > 0 || betAmt > 0) {
      const rate = level === 1 ? 0.005 : level === 2 ? 0.002 : 0.001;
      out.push({
        uid: u.uid,
        level,
        deposit_amount: +depAmt.toFixed(2),
        first_deposit_amount: +firstDepAmt.toFixed(2),
        bet_amount: +betAmt.toFixed(2),
        commission: +(betAmt * rate).toFixed(2),
        joined_date: joinedDate
      });
    }
  });

  return out;
}

async function loadPromotionSummary() {
  const now = new Date();
  const todayYmd = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  const [rows, todayRows] = await Promise.all([
    fetchTeamReportRows(null),
    fetchTeamReportRows(todayYmd)
  ]);

  const totalComm = rows.reduce((s, r) => s + r.commission, 0);
  const todayComm = todayRows.reduce((s, r) => s + r.commission, 0);
  const l1Subs = rows.filter(r => r.level === 1);
  const l1Deps = l1Subs.filter(r => r.deposit_amount > 0).length;
  const teamDeps = rows.filter(r => r.deposit_amount > 0).length;

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  setText("promo-yesterday-comm", todayComm.toFixed(2));
  setText("promo-commission", totalComm.toFixed(2));
  setText("promo-week-comm", totalComm.toFixed(2));
  setText("promo-total-comm", totalComm.toFixed(2));
  setText("promo-invites", String(l1Subs.length));
  setText("promo-total-subs", String(rows.length));
  setText("promo-l1-deps", String(l1Deps));
  setText("promo-team-deps", String(teamDeps));
}

async function openTeamReport(mode = "yesterday") {
  const dateInput = document.getElementById("tr-date-input");
  const levelSelect = document.getElementById("tr-level-select");
  const searchInput = document.getElementById("tr-search-input");
  if (levelSelect) levelSelect.value = "all";
  if (searchInput) searchInput.value = "";
  if (dateInput) {
    if (mode === "today") {
      const now = new Date();
      dateInput.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    } else if (mode === "all") {
      const yest = new Date();
      yest.setDate(yest.getDate() - 1);
      dateInput.value = `${yest.getFullYear()}-${String(yest.getMonth() + 1).padStart(2, "0")}-${String(yest.getDate()).padStart(2, "0")}`;
    } else {
      const yest = new Date();
      yest.setDate(yest.getDate() - 1);
      dateInput.value = `${yest.getFullYear()}-${String(yest.getMonth() + 1).padStart(2, "0")}-${String(yest.getDate()).padStart(2, "0")}`;
    }
  }
  navigateTo("team-report");
  await loadTeamReport();
}

async function clearTeamReportDate() {
  const dateInput = document.getElementById("tr-date-input");
  if (dateInput) dateInput.value = "";
  await loadTeamReport();
}

async function loadTeamReport() {
  const listEl = document.getElementById("team-report-list");
  if (listEl) listEl.innerHTML = `<div class="tr-empty">Loading team report...</div>`;
  const dateVal = document.getElementById("tr-date-input")?.value || "";
  teamReportRows = await fetchTeamReportRows(dateVal || null);
  renderTeamReportList();
}

function renderTeamReportList() {
  const q = (document.getElementById("tr-search-input")?.value || "").trim().toLowerCase();
  const lvl = document.getElementById("tr-level-select")?.value || "all";

  const filtered = teamReportRows.filter(r => {
    const matchLevel = lvl === "all" || String(r.level) === String(lvl);
    const matchUid = !q || String(r.uid || "").toLowerCase().includes(q);
    return matchLevel && matchUid;
  });

  const depositors = filtered.filter(r => r.deposit_amount > 0).length;
  const depositAmt = filtered.reduce((s, r) => s + r.deposit_amount, 0);
  const bettors = filtered.filter(r => r.bet_amount > 0).length;
  const betAmt = filtered.reduce((s, r) => s + r.bet_amount, 0);
  const firstDeps = filtered.filter(r => r.first_deposit_amount > 0).length;
  const firstDepAmt = filtered.reduce((s, r) => s + r.first_deposit_amount, 0);

  const fmtAmt = (n) => Number.isInteger(n) ? String(n) : n.toFixed(2);
  document.getElementById("tr-depositors").textContent = String(depositors);
  document.getElementById("tr-deposit-amt").textContent = fmtAmt(depositAmt);
  document.getElementById("tr-bettors").textContent = String(bettors);
  document.getElementById("tr-bet-amt").textContent = fmtAmt(betAmt);
  document.getElementById("tr-first-depositors").textContent = String(firstDeps);
  document.getElementById("tr-first-deposit-amt").textContent = fmtAmt(firstDepAmt);

  const listEl = document.getElementById("team-report-list");
  if (!listEl) return;

  if (!filtered.length) {
    const authNote = window.sbClient && !state.user
      ? "Session not active — please Logout and Login again."
      : `Your Invite Code: <strong>${escapeHtmlSafe(state.profile.inviteCode)}</strong>. Share your link and ask new users to register with this code.`;
    listEl.innerHTML = `<div class="tr-empty">No referral members found yet.<br/><small style="display:block;margin-top:6px;color:#9ca3af">${authNote}</small></div>`;
    return;
  }

  listEl.innerHTML = filtered.map(r => `
    <div class="tr-user-card">
      <div class="tr-uc-head">
        <span>UID:${escapeHtmlSafe(r.uid)}</span>
        <button class="tr-copy-uid" onclick="copyTextVal('${escapeHtmlSafe(r.uid)}')" title="Copy UID">❐</button>
      </div>
      <div class="tr-uc-row">
        <span class="tr-uc-lbl">friends level</span>
        <span class="tr-uc-val dark">${r.level}</span>
      </div>
      <div class="tr-uc-row">
        <span class="tr-uc-lbl">Deposit Amount</span>
        <span class="tr-uc-val">${fmtAmt(r.deposit_amount)}</span>
      </div>
      <div class="tr-uc-row">
        <span class="tr-uc-lbl">Bet Amount</span>
        <span class="tr-uc-val">${fmtAmt(r.bet_amount)}</span>
      </div>
      <div class="tr-uc-row">
        <span class="tr-uc-lbl">commission</span>
        <span class="tr-uc-val">${fmtAmt(r.commission)}</span>
      </div>
      <div class="tr-uc-row">
        <span class="tr-uc-lbl">Time</span>
        <span class="tr-uc-val muted">${escapeHtmlSafe(r.joined_date || "—")}</span>
      </div>
    </div>
  `).join("");
}

function copyTextVal(val) {
  navigator.clipboard?.writeText(val);
  showToast(`Copied ${val}`);
}

function escapeHtmlSafe(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// ==================== DEMO MODE USER REGISTRY SYNC ====================
const DEFAULT_DEMO_USERS = [
  { id: "demo-1001", uid: "8017251", email: "9876543210", balance: 1540.00, invite_code: "RAJA7788", status: "active", created_at: "2026-12-07T09:15:00Z" },
  { id: "demo-1002", uid: "8019442", email: "rahul.verma@gmail.com", balance: 3280.50, invite_code: "RAJA9012", status: "active", created_at: "2026-12-07T14:30:00Z" },
  { id: "demo-1003", uid: "8021088", email: "priya.sharma@gmail.com", balance: 750.00, invite_code: "RAJA3344", status: "active", created_at: "2026-12-08T06:20:00Z" },
  { id: "demo-1004", uid: "8024510", email: "9123456789", balance: 12400.00, invite_code: "RAJA5566", status: "active", created_at: "2026-12-08T08:45:00Z" }
];

function getDemoUsers() {
  let users = [];
  try {
    users = JSON.parse(localStorage.getItem("raja_users_db") || "[]");
  } catch (_e) {
    users = [];
  }
  if (!Array.isArray(users) || !users.length) {
    users = DEFAULT_DEMO_USERS.map(u => ({ ...u }));
    localStorage.setItem("raja_users_db", JSON.stringify(users));
  }
  return users;
}

function saveDemoUsers(users) {
  localStorage.setItem("raja_users_db", JSON.stringify(users));
}

function syncCurrentDemoUser(pullFromDb = false) {
  if (window.sbClient && state.user) return;
  const users = getDemoUsers();
  let curUid = localStorage.getItem("raja_current_uid") || state.profile.uid;
  let existing = users.find(u => u.uid === curUid || u.id === curUid);

  if (!existing && state.profile.email && state.profile.email !== "Guest Player") {
    existing = users.find(u => u.email === state.profile.email);
  }

  if (existing) {
    localStorage.setItem("raja_current_uid", existing.uid);
    state.profile.uid = existing.uid;
    if (pullFromDb) {
      state.profile.balance = Number(existing.balance || 0);
      if (existing.invite_code) state.profile.inviteCode = existing.invite_code;
      localStorage.setItem("raja_demo_balance", String(state.profile.balance));
      if (existing.email && state.profile.email === "Guest Player") {
        state.profile.email = existing.email;
      }
    } else {
      existing.balance = Number(state.profile.balance || 0);
      if (state.profile.email && state.profile.email !== "Guest Player") {
        existing.email = state.profile.email;
      }
      saveDemoUsers(users);
    }
  } else {
    const newCode = `RAJA${String(curUid).slice(-6)}`;
    state.profile.inviteCode = newCode;
    const pendingRef = (localStorage.getItem("raja_pending_invite") || "").trim();
    const newUser = {
      id: `demo-${curUid}`,
      uid: curUid,
      email: state.profile.email || "Guest Player",
      balance: Number(state.profile.balance || 1000),
      invite_code: newCode,
      referred_by: pendingRef && pendingRef.toUpperCase() !== newCode.toUpperCase() ? pendingRef : "",
      status: "active",
      created_at: new Date().toISOString()
    };
    users.unshift(newUser);
    localStorage.setItem("raja_current_uid", newUser.uid);
    saveDemoUsers(users);
  }
}

window.addEventListener("storage", (ev) => {
  if (ev.key === "raja_users_db" || ev.key === "raja_demo_balance") {
    syncCurrentDemoUser(true);
    updateUI();
  }
});

// ==================== SUPABASE AUTH & WALLET ====================
async function initAuth() {
  const hint = document.getElementById("supabase-status-hint");
  if (!window.sbClient) {
    hint.textContent = "Running in Demo Mode. Add your Supabase URL & Key in supabase-config.js for live cloud DB.";
    const savedBal = localStorage.getItem("raja_demo_balance");
    if (savedBal !== null) state.profile.balance = parseFloat(savedBal);
    syncCurrentDemoUser(true);
    if (localStorage.getItem("raja_logged_in") === "1") {
      enterMainApp();
    }
    return;
  }

  hint.textContent = "Connected to Supabase Cloud Auth & Postgres.";
  const { data: { session } } = await window.sbClient.auth.getSession();
  if (session?.user) {
    const ok = await loadUserProfile(session.user);
    if (ok) {
      localStorage.setItem("raja_logged_in", "1");
      enterMainApp();
    }
  } else {
    localStorage.removeItem("raja_logged_in");
  }

  window.sbClient.auth.onAuthStateChange(async (event, session) => {
    if (session?.user) {
      await loadUserProfile(session.user);
    } else if (event === "SIGNED_OUT") {
      state.user = null;
      state.profile = { uid: "804219", email: "Guest Player", balance: 1000, inviteCode: "RAJA7788" };
      updateUI();
    }
  });
}

async function loadUserProfile(user) {
  state.user = user;
  const { data } = await window.sbClient.from("profiles").select("*").eq("id", user.id).single();
  if (data) {
    if (data.status === "blocked") {
      await window.sbClient.auth.signOut();
      localStorage.removeItem("raja_logged_in");
      state.user = null;
      state.profile = { uid: "804219", email: "Guest Player", balance: 1000, inviteCode: "RAJA7788" };
      updateUI();
      showToast("Account blocked! Contact Admin.");
      return false;
    }
    state.profile = {
      uid: data.uid || user.id.slice(0, 6).toUpperCase(),
      email: user.email,
      balance: Number(data.balance || 0),
      inviteCode: data.invite_code || "RAJA7788"
    };
  }
  updateUI();
  return true;
}

function switchAuthMode(mode, el) {
  state.authMode = mode;
  document.querySelectorAll(".auth-tab").forEach(t => t.classList.remove("active"));
  if (el) el.classList.add("active");
  document.getElementById("auth-invite-wrap").style.display = mode === "register" ? "block" : "none";
  document.getElementById("auth-submit-btn").textContent = mode === "register" ? "Create Account" : "Login";
}

async function handleAuthSubmit(e) {
  e.preventDefault();
  const email = document.getElementById("auth-email").value.trim();
  const password = document.getElementById("auth-password").value;

  if (!window.sbClient) {
    state.profile.email = email;
    state.profile.uid = String(Math.floor(1000000 + Math.random() * 9000000));
    localStorage.setItem("raja_current_uid", state.profile.uid);
    syncCurrentDemoUser(false);
    closeModal("auth-modal");
    updateUI();
    showToast("Logged in (Demo Mode)");
    return;
  }

  const referredBy = (document.getElementById("auth-invite")?.value || localStorage.getItem("raja_pending_invite") || "").trim();
  const res = state.authMode === "register"
    ? await window.sbClient.auth.signUp({
        email,
        password,
        options: referredBy ? { data: { referred_by: referredBy } } : undefined
      })
    : await window.sbClient.auth.signInWithPassword({ email, password });

  if (res.error) {
    showToast(res.error.message);
    return;
  }
  closeModal("auth-modal");
  showToast(state.authMode === "register" ? "Account created! Welcome to RajaLuck." : "Welcome back!");
}

async function handleLogout() {
  cancelSplashTimers();
  if (window.sbClient) await window.sbClient.auth.signOut();
  localStorage.removeItem("raja_logged_in");
  state.user = null;
  state.profile.email = "Guest Player";
  document.getElementById("app-shell").style.display = "none";
  document.getElementById("entry-landing").classList.remove("active");
  document.getElementById("entry-splash").classList.remove("active");
  setEntryAuthMode(false);
  document.getElementById("entry-auth").classList.add("active");
  showToast("Logged out");
}

function openWalletModal(mode) {
  state.walletMode = mode;
  document.getElementById("wallet-modal-title").textContent = mode === "deposit" ? "Deposit Cash" : "Withdraw Cash";
  document.getElementById("wallet-submit-btn").textContent = mode === "deposit" ? "Confirm Deposit" : "Confirm Withdraw";
  openModal("wallet-modal");
}

async function handleWalletSubmit(e) {
  e.preventDefault();
  const amt = parseFloat(document.getElementById("wallet-amount-input").value);
  if (isNaN(amt) || amt <= 0) return;
  if (state.walletMode === "withdraw" && amt > state.profile.balance) {
    showToast("Insufficient balance for withdrawal!");
    return;
  }
  const delta = state.walletMode === "deposit" ? amt : -amt;
  await updateBalance(delta, state.walletMode === "deposit" ? `Deposit +₹${amt}` : `Withdraw -₹${amt}`);
  closeModal("wallet-modal");
  showToast(`${state.walletMode === "deposit" ? "Deposited" : "Withdrawn"} ₹${amt.toFixed(2)} successfully!`);
}

async function updateBalance(delta, reason) {
  state.profile.balance = Math.max(0, +(state.profile.balance + delta).toFixed(2));
  localStorage.setItem("raja_demo_balance", String(state.profile.balance));

  state.transactions.unshift({
    user_id: state.user?.id || state.profile.uid,
    user_email: state.profile.email,
    type: delta >= 0 ? "credit" : "debit",
    reason,
    amount: delta,
    time: new Date().toLocaleTimeString(),
    created_at: new Date().toISOString()
  });
  if (state.transactions.length > 50) state.transactions.pop();
  localStorage.setItem("raja_txs", JSON.stringify(state.transactions));

  if (window.sbClient && state.user) {
    await window.sbClient.from("profiles").update({ balance: state.profile.balance }).eq("id", state.user.id);
    await window.sbClient.from("transactions").insert({
      user_id: state.user.id,
      type: delta >= 0 ? "credit" : "debit",
      amount: Math.abs(delta),
      description: reason
    });
  } else {
    syncCurrentDemoUser(false);
  }
  updateUI();
}

function refreshBalance() {
  syncCurrentDemoUser(true);
  updateUI();
  showToast(`Balance synced: ₹${state.profile.balance.toFixed(2)}`);
}

function copyUID() {
  navigator.clipboard?.writeText(state.profile.uid);
  showToast(`UID ${state.profile.uid} copied!`);
}

function updateUI() {
  const balStr = `₹${state.profile.balance.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const gw = document.getElementById("game-wallet-amt");
  const pw = document.getElementById("profile-wallet-amt");
  if (gw) gw.textContent = balStr;
  if (pw) pw.textContent = balStr;

  const nameEl = document.getElementById("profile-name");
  const uidEl = document.getElementById("profile-uid");
  const loginEl = document.getElementById("last-login-time");
  if (nameEl) {
    const label = state.user ? state.profile.email : state.profile.email !== "Guest Player" ? state.profile.email : "MEMBERNNGG0I5I";
    nameEl.textContent = label.includes("@") ? label.split("@")[0].toUpperCase() : label.toUpperCase();
  }
  if (uidEl) uidEl.textContent = state.profile.uid;
  if (loginEl) loginEl.textContent = `Last Login Time: ${new Date().toISOString().slice(0, 19).replace("T", " ")}`;

  const inviteEl = document.getElementById("my-invite-code");
  if (inviteEl) inviteEl.textContent = state.profile.inviteCode;
}

// ==================== MODALS, SEARCH & TOAST ====================
function openModal(id) {
  if (id === "tx-modal") renderTxHistory();
  if (id === "search-modal") filterGames("");
  document.getElementById(id).classList.add("active");
}

function closeModal(id) {
  document.getElementById(id).classList.remove("active");
}

function renderTxHistory() {
  const list = document.getElementById("tx-list");
  if (!state.transactions.length) {
    list.innerHTML = `<div style="text-align:center;color:#6b7280;padding:16px;font-size:13px;">No transactions yet.</div>`;
    return;
  }
  list.innerHTML = state.transactions.map(t => `
    <div class="mail-item" style="display:flex;justify-content:space-between;align-items:center">
      <div>
        <div class="mail-title">${t.reason}</div>
        <div class="mail-body">${t.time}</div>
      </div>
      <strong style="color:${t.amount >= 0 ? "#16a34a" : "#dc2626"}">
        ${t.amount >= 0 ? "+" : ""}₹${t.amount.toFixed(2)}
      </strong>
    </div>
  `).join("");
}

function filterGames(q) {
  const all = [
    { name: "Win Go", sub: "Lottery • Guess the number", action: () => openGame("wingo") },
    { name: "K3", sub: "Lottery • Dice prediction", action: () => openGame("k3") },
    { name: "5D", sub: "Lottery • 5-digit draw", action: () => openGame("5d") },
    { name: "Trx Win", sub: "Lottery • Hash lottery", action: () => openGame("trx") },
    ...MINI_GAMES.map(g => ({ name: g.name, sub: `Mini Game • ${g.rtp}`, action: () => playMiniGame(g.id) }))
  ];
  const filtered = all.filter(x => x.name.toLowerCase().includes(q.toLowerCase()));
  const box = document.getElementById("search-results");
  box.innerHTML = filtered.map((item, i) => `
    <div class="dragon-row" style="cursor:pointer" data-idx="${i}">
      <div><strong>${item.name}</strong><br/><small>${item.sub}</small></div>
      <span style="color:#f43f5e;font-weight:800">Play ›</span>
    </div>
  `).join("");
  box.querySelectorAll(".dragon-row").forEach((el, i) => {
    el.onclick = () => { closeModal("search-modal"); filtered[i].action(); };
  });
}

let toastTimer;
function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
}

function toggleDesktopDock() {
  const dock = document.getElementById("desktop-side-dock");
  const btn = document.getElementById("dsd-toggle-btn");
  if (!dock || !btn) return;
  const isOpen = dock.classList.toggle("open");
  btn.textContent = isOpen ? "✕" : "≡";
}

// ==================== 3-STEP ENTRY FLOW (LANDING -> SPLASH -> AUTH -> APP) ====================
const SERVER_MIRRORS = [
  { ms: "48ms", domain: "rajaluckmagic.com", fast: true },
  { ms: "54ms", domain: "rajalucketernal.com", fast: false },
  { ms: "60ms", domain: "rajaluckgrace.com", fast: false },
  { ms: "73ms", domain: "rajaluckwonder.com", fast: false },
  { ms: "93ms", domain: "rajaluckserenity.com", fast: false },
  { ms: "96ms", domain: "rajaluckbloom.com", fast: false },
  { ms: "105ms", domain: "rajaluckharmony.com", fast: false },
  { ms: "124ms", domain: "rajaluckspirit.com", fast: false }
];

let entryIsRegister = true;
let dailyPopupTimerStarted = false;
let splashIntervalId = null;
let splashTimeoutId = null;

function cancelSplashTimers() {
  if (splashIntervalId) {
    clearInterval(splashIntervalId);
    splashIntervalId = null;
  }
  if (splashTimeoutId) {
    clearTimeout(splashTimeoutId);
    splashTimeoutId = null;
  }
}

function renderEntryServers() {
  const grid = document.getElementById("el-servers-grid");
  if (!grid) return;
  grid.innerHTML = SERVER_MIRRORS.map(s => `
    <div class="el-server-row">
      <span class="el-ms ${s.fast ? "fast" : ""}">${s.ms}</span>
      <span class="el-domain">${s.domain}</span>
      <button class="el-reg-btn" onclick="startSplashToAuth()">Register/Login</button>
    </div>
  `).join("");
}

function startSplashToAuth() {
  cancelSplashTimers();
  document.getElementById("app-shell").style.display = "none";
  document.getElementById("entry-auth").classList.remove("active");
  document.getElementById("entry-landing").classList.remove("active");
  const splash = document.getElementById("entry-splash");
  splash.classList.add("active");

  let pct = 0;
  const fill = document.getElementById("es-bar-fill");
  const pctTxt = document.getElementById("es-pct");
  splashIntervalId = setInterval(() => {
    pct = Math.min(100, pct + 7);
    if (fill) fill.style.width = `${pct}%`;
    if (pctTxt) pctTxt.textContent = `${pct}%`;
    if (pct >= 100) {
      clearInterval(splashIntervalId);
      splashIntervalId = null;
      splashTimeoutId = setTimeout(() => {
        splashTimeoutId = null;
        splash.classList.remove("active");
        document.getElementById("app-shell").style.display = "none";
        document.getElementById("entry-auth").classList.add("active");
      }, 220);
    }
  }, 55);
}

function backToLanding() {
  cancelSplashTimers();
  document.getElementById("app-shell").style.display = "none";
  document.getElementById("entry-splash").classList.remove("active");
  document.getElementById("entry-auth").classList.remove("active");
  document.getElementById("entry-landing").classList.add("active");
}

function setEntryAuthMode(isRegister) {
  entryIsRegister = isRegister;
  document.getElementById("ea-heading").textContent = entryIsRegister ? "create your account" : "Log in";
  document.getElementById("ea-sub").textContent = entryIsRegister ? "i have account" : "Please log in with your phone number";
  document.getElementById("ea-confirm-wrap").style.display = entryIsRegister ? "block" : "none";
  document.getElementById("ea-primary-btn").textContent = entryIsRegister ? "register" : "log in";
  document.getElementById("ea-switch-btn").textContent = entryIsRegister ? "log in" : "register";
}

function toggleEntryAuthMode() {
  setEntryAuthMode(!entryIsRegister);
}

async function submitEntryAuth(e) {
  e.preventDefault();
  const phone = document.getElementById("ea-phone").value.replace(/\s+/g, "").trim();
  const pass = document.getElementById("ea-pass").value;

  if (!phone) {
    showToast("Please enter a valid phone number.");
    return;
  }

  if (entryIsRegister) {
    const pass2 = document.getElementById("ea-pass2").value;
    if (pass !== pass2) {
      showToast("Passwords do not match!");
      return;
    }
    const agree = document.getElementById("ea-agree");
    if (agree && !agree.checked) {
      showToast("Please agree to the Privacy Agreement.");
      return;
    }
  }

  const referredBy = (document.getElementById("ea-invite")?.value || localStorage.getItem("raja_pending_invite") || "").trim();
  if (entryIsRegister && referredBy) {
    localStorage.setItem("raja_pending_invite", referredBy);
  }
  const pseudoEmail = `${phone}@rajaluck.app`;

  if (window.sbClient) {
    const res = entryIsRegister
      ? await window.sbClient.auth.signUp({
          email: pseudoEmail,
          password: pass,
          options: referredBy ? { data: { referred_by: referredBy } } : undefined
        })
      : await window.sbClient.auth.signInWithPassword({ email: pseudoEmail, password: pass });

    if (res.error) {
      showToast(res.error.message);
      return;
    }

    if (entryIsRegister && !res.data?.session) {
      showToast("Registered! Turn OFF 'Confirm email' in Supabase Auth, then log in.");
      setEntryAuthMode(false);
      return;
    }

    if (res.data?.session?.user) {
      const ok = await loadUserProfile(res.data.session.user);
      if (!ok) return;
    }
  }

  localStorage.setItem("raja_logged_in", "1");
  state.profile.email = phone;
  if (!window.sbClient) {
    const existing = getDemoUsers().find(u => u.email === phone);
    if (existing) {
      state.profile.uid = existing.uid;
      state.profile.balance = Number(existing.balance || 1000);
      if (existing.invite_code) state.profile.inviteCode = existing.invite_code;
      localStorage.setItem("raja_current_uid", existing.uid);
    } else {
      state.profile.uid = String(Math.floor(1000000 + Math.random() * 9000000));
      localStorage.setItem("raja_current_uid", state.profile.uid);
    }
    syncCurrentDemoUser(false);
  }
  localStorage.removeItem("raja_pending_invite");
  enterMainApp();
  showToast(entryIsRegister ? "Account registered! Welcome to RAJALUCK." : "Welcome back to RAJALUCK!");
}

function enterMainApp() {
  cancelSplashTimers();
  document.getElementById("entry-landing").classList.remove("active");
  document.getElementById("entry-splash").classList.remove("active");
  document.getElementById("entry-auth").classList.remove("active");
  document.getElementById("app-shell").style.display = "flex";
  navigateTo("home");
  updateUI();

  if (!dailyPopupTimerStarted) {
    dailyPopupTimerStarted = true;
    setTimeout(() => openModal("daily-reward-modal"), 1200);
    setInterval(() => {
      const el = document.getElementById("daily-reward-modal");
      if (el && !el.classList.contains("active")) openModal("daily-reward-modal");
    }, 90000);
  }
}
