let liveDoubts = [];
let unsubscribeDoubts = null;

function initDoubtForum() {
  if (unsubscribeDoubts) unsubscribeDoubts();

  unsubscribeDoubts = db.collection("doubts")
    .orderBy("timestamp", "desc")
    .onSnapshot((snapshot) => {
      liveDoubts = [];
      snapshot.forEach((doc) => {
        liveDoubts.push({ id: doc.id, ...doc.data() });
      });
      renderDoubts();
    }, (err) => {
      const list = document.getElementById('doubtsList');
      if (list) list.innerHTML = `<div class="settings-card"><p style="color:var(--danger); font-size:13px;">Error loading doubts: ${err.message}</p></div>`;
    });
}

async function postNewDoubt() {
  const subEl = document.getElementById('doubtSubInput');
  const qEl = document.getElementById('doubtQuestionInput');
  const statusEl = document.getElementById('doubtPostStatus');

  const subject = subEl.value;
  const question = qEl.value.trim();

  if (!question) {
    statusEl.style.color = "var(--danger)";
    statusEl.textContent = "Please write your question or coding doubt first.";
    return;
  }

  try {
    statusEl.style.color = "var(--text-muted)";
    statusEl.textContent = "Posting doubt to class...";

    const now = new Date();
    const timeStr = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) +
      " • " + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    await db.collection("doubts").add({
      subject,
      question,
      askedBy: currentStudent.name || "DYD Student",
      roll: currentStudent.roll || "",
      uid: auth.currentUser ? auth.currentUser.uid : "",
      timeStr,
      replies: [],
      timestamp: Date.now()
    });

    qEl.value = "";
    statusEl.style.color = "var(--accent)";
    statusEl.textContent = "Doubt posted! Classmates & mentors can now reply.";
    setTimeout(() => { statusEl.textContent = ""; }, 3000);
  } catch (e) {
    statusEl.style.color = "var(--danger)";
    statusEl.textContent = "Failed: " + e.message;
  }
}

async function submitDoubtReply(doubtId) {
  const input = document.getElementById('replyInput_' + doubtId);
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;

  const target = liveDoubts.find(d => d.id === doubtId);
  if (!target) return;

  const updatedReplies = Array.isArray(target.replies) ? [...target.replies] : [];
  updatedReplies.push({
    by: currentStudent.name || "Classmate",
    role: (typeof isCurrentUserAdmin === "function" && isCurrentUserAdmin()) ? "Admin" : "Student",
    text,
    at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  });

  try {
    input.value = "";
    await db.collection("doubts").doc(doubtId).update({ replies: updatedReplies });
  } catch (e) {
    alert("Reply failed: " + e.message);
  }
}

async function askNovaToSolveDoubt(doubtId) {
  const target = liveDoubts.find(d => d.id === doubtId);
  if (!target) return;

  const btn = document.getElementById('novaSolveBtn_' + doubtId);
  if (btn) {
    btn.textContent = "NOVA Solving...";
    btn.disabled = true;
  }

  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: "Tum DYD NOVA AI tutor ho. Student ke class doubt ka clear, concise aur helpful jawab Hinglish/English mein do (max 6-8 lines)." }] },
        contents: [{ role: "user", parts: [{ text: `Subject: ${target.subject}\nDoubt: ${target.question}` }] }]
      })
    });
    const data = await res.json();
    const aiReply = data.candidates[0].content.parts[0].text;

    const updatedReplies = Array.isArray(target.replies) ? [...target.replies] : [];
    updatedReplies.push({
      by: "DYD NOVA AI",
      role: "AI Tutor",
      text: aiReply,
      at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });

    await db.collection("doubts").doc(doubtId).update({ replies: updatedReplies });
  } catch (e) {
    alert("AI error: Check internet connection.");
  } finally {
    if (btn) {
      btn.textContent = "✨ Solve with NOVA AI";
      btn.disabled = false;
    }
  }
}

async function deleteDoubt(doubtId) {
  try {
    await db.collection("doubts").doc(doubtId).delete();
  } catch (e) {
    alert("Delete failed: " + e.message);
  }
}

function renderDoubts() {
  const list = document.getElementById('doubtsList');
  if (!list) return;

  const isAdmin = (typeof isCurrentUserAdmin === "function" && isCurrentUserAdmin());
  const myUid = auth.currentUser ? auth.currentUser.uid : "";

  if (!liveDoubts.length) {
    list.innerHTML = `
      <div class="settings-card" style="text-align:center; padding:24px 16px;">
        <div class="eyebrow">CLASS Q&amp;A FORUM</div>
        <h3 style="margin-top:6px;">No Doubts Posted Yet</h3>
        <p class="hint" style="margin-bottom:0;">Stuck on C/Python code, Excel formulas, or Critical Thinking? Ask your batchmates or NOVA AI above!</p>
      </div>`;
    return;
  }

  list.innerHTML = liveDoubts.map(d => {
    const canDelete = isAdmin || (myUid && d.uid === myUid);
    const repliesHtml = (d.replies || []).map(r => `
      <div style="background:var(--surface-soft); border:1px solid var(--border); border-radius:14px; padding:10px 12px; margin-top:8px;">
        <div style="display:flex; justify-content:space-between; font-size:11px; color:var(--accent); font-weight:700; margin-bottom:3px;">
          <span>${r.by} (${r.role})</span>
          <span style="color:var(--text-muted); font-weight:500;">${r.at || ''}</span>
        </div>
        <div style="font-size:13px; color:var(--text-main); line-height:1.45; white-space:pre-wrap;">${r.text}</div>
      </div>
    `).join('');

    return `
      <div class="settings-card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
          <span class="att-badge">${d.subject}</span>
          <span style="font-size:11px; color:var(--text-muted);">${d.askedBy}${d.roll ? ' (Roll ' + d.roll + ')' : ''} • ${d.timeStr || ''}</span>
        </div>
        <p style="font-size:14.5px; font-weight:600; color:var(--text-main); line-height:1.45; white-space:pre-wrap;">${d.question}</p>

        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:10px;">
          <button id="novaSolveBtn_${d.id}" class="att-btn absent" style="color:var(--accent); font-size:12px;" onclick="askNovaToSolveDoubt('${d.id}')">✨ Solve with NOVA AI</button>
          ${canDelete ? `<button class="att-reset" style="color:var(--danger); font-weight:700;" onclick="deleteDoubt('${d.id}')">Delete</button>` : ''}
        </div>

        ${repliesHtml}

        <div style="display:flex; gap:6px; margin-top:10px;">
          <input id="replyInput_${d.id}" class="field" type="text" placeholder="Write a helpful reply..." style="margin-bottom:0; padding:10px 12px; font-size:13px;" />
          <button class="att-btn present" style="padding:0 14px;" onclick="submitDoubtReply('${d.id}')">Reply</button>
        </div>
      </div>
    `;
  }).join('');
}

