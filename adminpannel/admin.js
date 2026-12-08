// ==================== ADMIN PANEL CONFIG & STATE ====================
const ADMIN_EMAIL = "shivam@gmail.com";

const DEFAULT_DEMO_USERS = [
  { id: "demo-1001", uid: "8017251", email: "9876543210", balance: 1540.00, invite_code: "RAJA7788", status: "active", created_at: "2026-12-07T09:15:00Z" },
  { id: "demo-1002", uid: "8019442", email: "rahul.verma@gmail.com", balance: 3280.50, invite_code: "RAJA9012", status: "active", created_at: "2026-12-07T14:30:00Z" },
  { id: "demo-1003", uid: "8021088", email: "priya.sharma@gmail.com", balance: 750.00, invite_code: "RAJA3344", status: "active", created_at: "2026-12-08T06:20:00Z" },
  { id: "demo-1004", uid: "8024510", email: "9123456789", balance: 12400.00, invite_code: "RAJA5566", status: "active", created_at: "2026-12-08T08:45:00Z" }
];

const adminState = {
  isLive: Boolean(window.sbClient),
  users: [],
  bets: [],
  transactions: []
};

// ==================== BOOTSTRAP ====================
document.addEventListener("DOMContentLoaded", async () => {
  updateModeIndicators();

  if (adminState.isLive) {
    const { data: { session } } = await window.sbClient.auth.getSession();
    if (session?.user && session.user.email?.toLowerCase() === ADMIN_EMAIL) {
      showDashboard();
      await loadAdminData();
      return;
    }
  } else if (sessionStorage.getItem("raja_admin_demo") === "1") {
    showDashboard();
    await loadAdminData();
    return;
  }

  showLogin();
});

function updateModeIndicators() {
  const banner = document.getElementById("mode-banner");
  const pill = document.getElementById("dash-mode-pill");
  const addBtn = document.getElementById("add-demo-user-btn");

  if (adminState.isLive) {
    if (banner) {
      banner.className = "mode-banner live";
      banner.innerHTML = `<strong>Live Supabase Mode:</strong> Sign in with your Supabase Auth account <code>${ADMIN_EMAIL}</code>.`;
    }
    if (pill) {
      pill.className = "mode-pill live";
      pill.textContent = "Live Supabase";
    }
    if (addBtn) addBtn.style.display = "none";
  } else {
    if (banner) {
      banner.className = "mode-banner";
      banner.innerHTML = `<strong>Demo Mode (Local Sync):</strong> Login with <code>shivam@gmail.com</code> / <code>shivam123</code>.<br/>Add keys in <code>supabase-config.js</code> anytime for live cloud DB.`;
    }
    if (pill) {
      pill.className = "mode-pill";
      pill.textContent = "Demo Mode";
    }
    if (addBtn) addBtn.style.display = "inline-block";
  }
}

function showLogin() {
  document.getElementById("admin-login-view").classList.add("active");
  document.getElementById("admin-dashboard-view").classList.remove("active");
}

function showDashboard() {
  document.getElementById("admin-login-view").classList.remove("active");
  document.getElementById("admin-dashboard-view").classList.add("active");
  document.getElementById("admin-email-label").textContent = ADMIN_EMAIL;
}

// ==================== AUTHENTICATION ====================
async function handleAdminLogin(e) {
  e.preventDefault();
  const email = document.getElementById("admin-email").value.trim().toLowerCase();
  const password = document.getElementById("admin-password").value;

  if (email !== ADMIN_EMAIL) {
    showAdminToast(`Access denied! Only ${ADMIN_EMAIL} can access Admin Panel.`);
    return;
  }

  if (adminState.isLive) {
    const { data, error } = await window.sbClient.auth.signInWithPassword({ email, password });
    if (error) {
      showAdminToast(error.message);
      return;
    }
    if (data?.user?.email?.toLowerCase() !== ADMIN_EMAIL) {
      await window.sbClient.auth.signOut();
      showAdminToast(`Access denied! Only ${ADMIN_EMAIL} is allowed.`);
      return;
    }
  } else {
    if (password !== "shivam123") {
      showAdminToast("Invalid password! Demo password is: shivam123");
      return;
    }
    sessionStorage.setItem("raja_admin_demo", "1");
  }

  showDashboard();
  await loadAdminData();
  showAdminToast("Welcome, Shivam! Admin Panel unlocked.");
}

async function handleAdminLogout() {
  if (adminState.isLive) {
    await window.sbClient.auth.signOut();
  } else {
    sessionStorage.removeItem("raja_admin_demo");
  }
  showLogin();
  showAdminToast("Logged out from Admin Panel.");
}

// ==================== DATA LOADING ====================
async function loadAdminData() {
  if (adminState.isLive) {
    const [profRes, betRes, txRes] = await Promise.all([
      window.sbClient.from("profiles").select("*").order("created_at", { ascending: false }),
      window.sbClient.from("bets").select("*").order("created_at", { ascending: false }).limit(100),
      window.sbClient.from("transactions").select("*").order("created_at", { ascending: false }).limit(100)
    ]);

    if (profRes.error) showAdminToast(`Profiles error: ${profRes.error.message}`);
    adminState.users = (profRes.data || []).map(u => ({
      ...u,
      status: u.status || "active"
    }));
    adminState.bets = betRes.data || [];
    adminState.transactions = txRes.data || [];
  } else {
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
    adminState.users = users;
    adminState.bets = JSON.parse(localStorage.getItem("raja_bets") || "[]");
    adminState.transactions = JSON.parse(localStorage.getItem("raja_txs") || "[]");
  }

  renderKPIs();
  renderUsersTable();
  renderBetsTable();
  renderTxsTable();
}

// ==================== KPI & TABS ====================
function renderKPIs() {
  const totalUsers = adminState.users.length;
  const totalBal = adminState.users.reduce((acc, u) => acc + Number(u.balance || 0), 0);
  document.getElementById("kpi-users").textContent = totalUsers;
  document.getElementById("kpi-balance").textContent = `₹${totalBal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  document.getElementById("kpi-bets").textContent = adminState.bets.length;
  document.getElementById("kpi-txs").textContent = adminState.transactions.length;
}

function switchAdminTab(tabName, btn) {
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
  document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
  const target = document.getElementById(`tab-${tabName}`);
  if (target) target.classList.add("active");
}

// ==================== USERS TABLE & MANUAL BALANCE ====================
function renderUsersTable() {
  const tbody = document.getElementById("users-tbody");
  if (!tbody) return;
  const q = (document.getElementById("user-search-input")?.value || "").trim().toLowerCase();

  const filtered = adminState.users.filter(u =>
    !q ||
    String(u.uid || "").toLowerCase().includes(q) ||
    String(u.email || "").toLowerCase().includes(q) ||
    String(u.invite_code || "").toLowerCase().includes(q)
  );

  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:#6b7280;padding:24px;">No users found.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(u => {
    const safeId = escapeAttr(u.id);
    const bal = Number(u.balance || 0).toFixed(2);
    const status = u.status === "blocked" ? "blocked" : "active";
    return `
      <tr>
        <td><strong>${escapeHtml(u.uid || "—")}</strong></td>
        <td>${escapeHtml(u.email || "—")}</td>
        <td><code>${escapeHtml(u.invite_code || "RAJA7788")}</code></td>
        <td class="bal-text">₹${Number(bal).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
        <td>
          <div class="manual-ctrl">
            <div class="mc-top">
              <input type="number" step="0.01" min="0" class="mc-input" id="amt-${safeId}" placeholder="Amount ₹" value="${bal}" />
              <button class="mc-btn mc-set" onclick="applyManualInput('${safeId}', 'set')">Set</button>
              <button class="mc-btn mc-add" onclick="applyManualInput('${safeId}', 'add')">+Add</button>
              <button class="mc-btn mc-sub" onclick="applyManualInput('${safeId}', 'deduct')">-Deduct</button>
            </div>
            <div class="mc-chips">
              <button class="mc-chip" onclick="updateUserBalance('${safeId}', 'add', 100)">+100</button>
              <button class="mc-chip" onclick="updateUserBalance('${safeId}', 'add', 500)">+500</button>
              <button class="mc-chip" onclick="updateUserBalance('${safeId}', 'add', 1000)">+1000</button>
              <button class="mc-chip" onclick="updateUserBalance('${safeId}', 'set', 0)">Set 0</button>
            </div>
          </div>
        </td>
        <td>
          <button class="status-pill ${status}" onclick="toggleUserStatus('${safeId}')">${status}</button>
        </td>
        <td>
          <button class="hist-btn" onclick="openUserDetail('${safeId}')">History</button>
        </td>
      </tr>
    `;
  }).join("");
}

function applyManualInput(userId, mode) {
  const input = document.getElementById(`amt-${userId}`);
  const val = parseFloat(input?.value);
  if (isNaN(val) || val < 0) {
    showAdminToast("Please enter a valid non-negative amount.");
    return;
  }
  updateUserBalance(userId, mode, val);
}

async function updateUserBalance(userId, mode, amount) {
  const user = adminState.users.find(u => String(u.id) === String(userId));
  if (!user) return;

  const oldBal = Number(user.balance || 0);
  let newBal = oldBal;
  if (mode === "set") newBal = Math.max(0, +Number(amount).toFixed(2));
  else if (mode === "add") newBal = Math.max(0, +(oldBal + Number(amount)).toFixed(2));
  else if (mode === "deduct") newBal = Math.max(0, +(oldBal - Number(amount)).toFixed(2));

  const delta = +(newBal - oldBal).toFixed(2);
  const desc = `Admin manual ${mode}: ₹${Number(amount).toFixed(2)} (₹${oldBal.toFixed(2)} → ₹${newBal.toFixed(2)})`;

  if (adminState.isLive) {
    const { error: updErr } = await window.sbClient
      .from("profiles")
      .update({ balance: newBal })
      .eq("id", user.id);

    if (updErr) {
      showAdminToast(`Update failed: ${updErr.message}`);
      return;
    }

    await window.sbClient.from("transactions").insert({
      user_id: user.id,
      type: delta >= 0 ? "credit" : "debit",
      amount: Math.abs(delta),
      description: desc
    });
  } else {
    user.balance = newBal;
    localStorage.setItem("raja_users_db", JSON.stringify(adminState.users));

    // Sync active player's balance if editing the current demo session user
    const curUid = localStorage.getItem("raja_current_uid");
    if (curUid && (String(user.uid) === String(curUid) || String(user.id) === String(curUid))) {
      localStorage.setItem("raja_demo_balance", String(newBal));
    }

    adminState.transactions.unshift({
      user_id: user.id,
      user_email: user.email,
      type: delta >= 0 ? "credit" : "debit",
      amount: delta,
      reason: desc,
      time: new Date().toLocaleTimeString(),
      created_at: new Date().toISOString()
    });
    localStorage.setItem("raja_txs", JSON.stringify(adminState.transactions));
  }

  user.balance = newBal;
  renderKPIs();
  renderUsersTable();
  renderTxsTable();
  showAdminToast(`Updated ${user.email || user.uid} balance to ₹${newBal.toFixed(2)}`);
}

async function toggleUserStatus(userId) {
  const user = adminState.users.find(u => String(u.id) === String(userId));
  if (!user) return;
  const nextStatus = user.status === "blocked" ? "active" : "blocked";

  if (adminState.isLive) {
    const { error } = await window.sbClient
      .from("profiles")
      .update({ status: nextStatus })
      .eq("id", user.id);
    if (error) {
      showAdminToast(`Status update failed: ${error.message}`);
      return;
    }
  } else {
    user.status = nextStatus;
    localStorage.setItem("raja_users_db", JSON.stringify(adminState.users));
  }

  user.status = nextStatus;
  renderUsersTable();
  showAdminToast(`User ${user.uid} marked ${nextStatus}`);
}

// ==================== BETS & TRANSACTIONS TABLES ====================
function findUserLabel(userId, fallbackEmail) {
  if (fallbackEmail) return fallbackEmail;
  const u = adminState.users.find(x => String(x.id) === String(userId) || String(x.uid) === String(userId));
  return u ? `${u.email} (${u.uid})` : (userId || "Guest");
}

function renderBetsTable() {
  const tbody = document.getElementById("bets-tbody");
  if (!tbody) return;
  if (!adminState.bets.length) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:#6b7280;padding:24px;">No bets recorded yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = adminState.bets.map(b => `
    <tr>
      <td>${escapeHtml(b.period || "—")}</td>
      <td>${escapeHtml(findUserLabel(b.user_id, b.user_email))}</td>
      <td>${escapeHtml(b.game || "wingo")}</td>
      <td><strong>${escapeHtml(b.bet_value || b.value || "—")}</strong></td>
      <td>₹${Number(b.amount || 0).toFixed(2)}</td>
      <td><strong>${escapeHtml(b.status || "Pending")}</strong></td>
      <td>₹${Number(b.payout || 0).toFixed(2)}</td>
      <td>${formatTime(b.created_at)}</td>
    </tr>
  `).join("");
}

function renderTxsTable() {
  const tbody = document.getElementById("txs-tbody");
  if (!tbody) return;
  if (!adminState.transactions.length) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:#6b7280;padding:24px;">No transactions recorded yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = adminState.transactions.map(t => {
    const amt = Number(t.amount || 0);
    const isCredit = t.type ? t.type === "credit" : amt >= 0;
    const desc = t.description || t.reason || "—";
    return `
      <tr>
        <td>${escapeHtml(findUserLabel(t.user_id, t.user_email))}</td>
        <td><strong style="color:${isCredit ? "#16a34a" : "#dc2626"}">${isCredit ? "Credit" : "Debit"}</strong></td>
        <td style="font-weight:800;color:${isCredit ? "#16a34a" : "#dc2626"}">₹${Math.abs(amt).toFixed(2)}</td>
        <td>${escapeHtml(desc)}</td>
        <td>${escapeHtml(t.time || formatTime(t.created_at))}</td>
      </tr>
    `;
  }).join("");
}

// ==================== MODALS (USER DETAIL & ADD DEMO USER) ====================
function openUserDetail(userId) {
  const u = adminState.users.find(x => String(x.id) === String(userId));
  if (!u) return;

  const userBets = adminState.bets.filter(b =>
    String(b.user_id) === String(u.id) || String(b.user_id) === String(u.uid) || (b.user_email && b.user_email === u.email)
  );
  const userTxs = adminState.transactions.filter(t =>
    String(t.user_id) === String(u.id) || String(t.user_id) === String(u.uid) || (t.user_email && t.user_email === u.email)
  );

  const safeId = escapeAttr(u.id);
  document.getElementById("user-detail-body").innerHTML = `
    <div class="detail-summary">
      <div><strong>UID:</strong> ${escapeHtml(u.uid)}</div>
      <div><strong>Status:</strong> ${escapeHtml(u.status || "active")}</div>
      <div><strong>Email/Phone:</strong> ${escapeHtml(u.email || "—")}</div>
      <div><strong>Balance:</strong> <span class="bal-text">₹${Number(u.balance || 0).toFixed(2)}</span></div>
    </div>

    <div class="detail-section-title">Quick Manual Balance Adjustment</div>
    <div class="mc-top" style="margin-bottom:12px;">
      <input type="number" step="0.01" min="0" class="mc-input" id="modal-amt-${safeId}" value="${Number(u.balance || 0).toFixed(2)}" />
      <button class="mc-btn mc-set" onclick="applyModalBalance('${safeId}', 'set')">Set Exact</button>
      <button class="mc-btn mc-add" onclick="applyModalBalance('${safeId}', 'add')">+Add</button>
      <button class="mc-btn mc-sub" onclick="applyModalBalance('${safeId}', 'deduct')">-Deduct</button>
    </div>

    <div class="detail-section-title">User Bets (${userBets.length})</div>
    ${userBets.length ? userBets.slice(0, 10).map(b => `
      <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #f3f4f6;font-size:12px;">
        <span>${escapeHtml(b.game || "wingo")} • <strong>${escapeHtml(b.bet_value || b.value)}</strong> (${escapeHtml(b.period)})</span>
        <span>₹${Number(b.amount || 0).toFixed(2)} • ${escapeHtml(b.status || "Pending")}</span>
      </div>
    `).join("") : `<div style="color:#6b7280;font-size:12px;">No bets for this user.</div>`}

    <div class="detail-section-title">User Transactions (${userTxs.length})</div>
    ${userTxs.length ? userTxs.slice(0, 10).map(t => `
      <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #f3f4f6;font-size:12px;">
        <span>${escapeHtml(t.description || t.reason || "Transaction")}</span>
        <strong>₹${Math.abs(Number(t.amount || 0)).toFixed(2)}</strong>
      </div>
    `).join("") : `<div style="color:#6b7280;font-size:12px;">No transactions for this user.</div>`}
  `;

  document.getElementById("user-detail-modal").classList.add("active");
}

async function applyModalBalance(userId, mode) {
  const input = document.getElementById(`modal-amt-${userId}`);
  const val = parseFloat(input?.value);
  if (isNaN(val) || val < 0) {
    showAdminToast("Enter a valid amount.");
    return;
  }
  await updateUserBalance(userId, mode, val);
  openUserDetail(userId);
}

function openAddUserModal() {
  document.getElementById("add-user-modal").classList.add("active");
}

function handleAddDemoUser(e) {
  e.preventDefault();
  const email = document.getElementById("new-user-email").value.trim();
  const balance = parseFloat(document.getElementById("new-user-balance").value || "1000");
  const invite = document.getElementById("new-user-invite").value.trim() || "RAJA7788";
  const uid = String(Math.floor(1000000 + Math.random() * 9000000));

  const newUser = {
    id: `demo-${uid}`,
    uid,
    email,
    balance: Math.max(0, +balance.toFixed(2)),
    invite_code: invite,
    status: "active",
    created_at: new Date().toISOString()
  };

  adminState.users.unshift(newUser);
  localStorage.setItem("raja_users_db", JSON.stringify(adminState.users));
  closeAdminModal("add-user-modal");
  renderKPIs();
  renderUsersTable();
  showAdminToast(`Added demo user ${email} (UID: ${uid})`);
}

function closeAdminModal(id) {
  document.getElementById(id).classList.remove("active");
}

// ==================== HELPERS ====================
function formatTime(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString();
  } catch (_e) {
    return String(iso);
  }
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttr(str) {
  return String(str ?? "").replace(/[^a-zA-Z0-9_-]/g, "");
}

let adminToastTimer;
function showAdminToast(msg) {
  const el = document.getElementById("admin-toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(adminToastTimer);
  adminToastTimer = setTimeout(() => el.classList.remove("show"), 2800);
}
