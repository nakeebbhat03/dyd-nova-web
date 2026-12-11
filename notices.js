// Admin Emails (Inke ilawa jis student doc me role: "admin" hoga usay bhi panel dikhega)
const ADMIN_EMAILS = [
  "hazikiot@gmail.com"
];

let liveNotices = [];
let unsubscribeNotices = null;

function isCurrentUserAdmin() {
  const email = (currentStudent.contact || "").toLowerCase().trim();
  return currentStudent.role === "admin" || ADMIN_EMAILS.includes(email);
}

function initNoticeBoard() {
  const adminPanel = document.getElementById('adminNoticePanel');
  if (adminPanel) {
    adminPanel.style.display = isCurrentUserAdmin() ? 'block' : 'none';
  }

  if (unsubscribeNotices) unsubscribeNotices();

  let isInitialNoticeLoad = true;

  unsubscribeNotices = db.collection("notices")
    .orderBy("timestamp", "desc")
    .onSnapshot((snapshot) => {
      liveNotices = [];
      snapshot.forEach((doc) => {
        liveNotices.push({ id: doc.id, ...doc.data() });
      });

      // Naya notice aane par native Android notification + sound bajao
      if (!isInitialNoticeLoad) {
        snapshot.docChanges().forEach((change) => {
          if (change.type === "added") {
            const n = change.doc.data();
            if (window.AndroidMic && window.AndroidMic.showNoticeNotification) {
              window.AndroidMic.showNoticeNotification(n.title || "New Notice", n.body || "");
            }
          }
        });
      }
      isInitialNoticeLoad = false;

      renderNotices();
    }, (err) => {
      const list = document.getElementById('noticesList');
      if (list) list.innerHTML = `<div class="settings-card"><p style="color:var(--danger); font-size:13px;">Error loading notices: ${err.message}</p></div>`;
    });
}

async function publishAdminNotice() {
  if (!isCurrentUserAdmin()) return;

  const titleEl = document.getElementById('noticeTitleInput');
  const tagEl = document.getElementById('noticeTagInput');
  const bodyEl = document.getElementById('noticeBodyInput');
  const statusEl = document.getElementById('noticePostStatus');

  const title = titleEl.value.trim();
  const tag = tagEl.value;
  const body = bodyEl.value.trim();

  if (!title || !body) {
    statusEl.style.color = "var(--danger)";
    statusEl.textContent = "Please enter both notice title and message.";
    return;
  }

  try {
    statusEl.style.color = "var(--text-muted)";
    statusEl.textContent = "Publishing notice...";

    const now = new Date();
    const dateStr = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) +
      " • " + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    await db.collection("notices").add({
      title,
      tag,
      body,
      postedBy: currentStudent.name || "DYD Administration",
      dateStr,
      timestamp: Date.now()
    });

    titleEl.value = "";
    bodyEl.value = "";
    statusEl.style.color = "var(--accent)";
    statusEl.textContent = "Notice published live to all students!";
    setTimeout(() => { statusEl.textContent = ""; }, 3000);
  } catch (e) {
    statusEl.style.color = "var(--danger)";
    statusEl.textContent = "Failed: " + e.message;
  }
}

async function deleteAdminNotice(noticeId) {
  if (!isCurrentUserAdmin()) return;
  try {
    await db.collection("notices").doc(noticeId).delete();
  } catch (e) {
    alert("Delete failed: " + e.message);
  }
}

function getNoticesSummaryForAI() {
  if (!liveNotices.length) return "Abhi Notice Board par koi naya notice nahi hai.";
  return liveNotices.slice(0, 6).map(n => `[${n.tag}] ${n.title} (${n.dateStr}): ${n.body}`).join(" | ");
}

function renderNotices() {
  const list = document.getElementById('noticesList');
  if (!list) return;

  const isAdmin = isCurrentUserAdmin();

  if (!liveNotices.length) {
    list.innerHTML = `
      <div class="settings-card" style="text-align:center; padding:26px 18px;">
        <div class="eyebrow">NO ANNOUNCEMENTS</div>
        <h3 style="margin-top:6px;">Notice Board is Clear</h3>
        <p class="hint" style="margin-bottom:0;">Official notices from DYD Administration will appear here instantly.</p>
      </div>`;
    return;
  }

  list.innerHTML = liveNotices.map(n => {
    const isUrgent = n.tag === "Urgent";
    return `
      <div class="settings-card" style="border-left: 4px solid ${isUrgent ? 'var(--danger)' : 'var(--accent)'};">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
          <span class="att-badge ${isUrgent ? 'low' : ''}">${n.tag || 'General'}</span>
          <span style="font-size:11px; color:var(--text-muted);">${n.dateStr || ''}</span>
        </div>
        <h3 style="font-size:16px; margin-bottom:5px;">${n.title}</h3>
        <p style="font-size:13.5px; color:var(--text-main); line-height:1.5; white-space:pre-wrap;">${n.body}</p>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:10px; padding-top:8px; border-top:1px solid var(--border);">
          <span style="font-size:11.5px; color:var(--text-muted);">Posted by <strong>${n.postedBy || 'Administration'}</strong></span>
          ${isAdmin ? `<button class="att-reset" style="color:var(--danger); font-weight:700;" onclick="deleteAdminNotice('${n.id}')">Delete</button>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

