let liveNotes = [];
let unsubscribeNotes = null;
let selectedNoteSubject = "ALL";

function initNotesHub() {
  const adminBox = document.getElementById('adminNoteUploadBox');
  if (adminBox) {
    adminBox.style.display = (typeof isCurrentUserAdmin === "function" && isCurrentUserAdmin()) ? 'block' : 'none';
  }

  if (unsubscribeNotes) unsubscribeNotes();

  unsubscribeNotes = db.collection("study_notes")
    .orderBy("timestamp", "desc")
    .onSnapshot((snapshot) => {
      liveNotes = [];
      snapshot.forEach((doc) => {
        liveNotes.push({ id: doc.id, ...doc.data() });
      });
      renderNotesHub();
    }, (err) => {
      const list = document.getElementById('notesHubList');
      if (list) list.innerHTML = `<div class="settings-card"><p style="color:var(--danger); font-size:13px;">Error loading notes: ${err.message}</p></div>`;
    });
}

function filterNotesBySubject(subCode, btn) {
  selectedNoteSubject = subCode;
  if (btn) {
    document.querySelectorAll('#notesFilterBar .pill-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
  renderNotesHub();
}

async function publishStudyNote() {
  if (typeof isCurrentUserAdmin === "function" && !isCurrentUserAdmin()) return;

  const subEl = document.getElementById('noteSubInput');
  const titleEl = document.getElementById('noteTitleInput');
  const linkEl = document.getElementById('noteLinkInput');
  const summaryEl = document.getElementById('noteSummaryInput');
  const statusEl = document.getElementById('notePostStatus');

  const subject = subEl.value;
  const title = titleEl.value.trim();
  const link = linkEl.value.trim();
  const summary = summaryEl.value.trim();

  if (!title || (!link && !summary)) {
    statusEl.style.color = "var(--danger)";
    statusEl.textContent = "Enter a title and either a Drive/PDF link or summary notes.";
    return;
  }

  try {
    statusEl.style.color = "var(--text-muted)";
    statusEl.textContent = "Uploading note...";

    const now = new Date();
    const dateStr = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

    await db.collection("study_notes").add({
      subject,
      title,
      link,
      summary,
      postedBy: currentStudent.name || "DYD Faculty / CR",
      dateStr,
      timestamp: Date.now()
    });

    titleEl.value = "";
    linkEl.value = "";
    summaryEl.value = "";
    statusEl.style.color = "var(--accent)";
    statusEl.textContent = "Study material published for all students!";
    setTimeout(() => { statusEl.textContent = ""; }, 3000);
  } catch (e) {
    statusEl.style.color = "var(--danger)";
    statusEl.textContent = "Failed: " + e.message;
  }
}

async function deleteStudyNote(noteId) {
  if (typeof isCurrentUserAdmin === "function" && !isCurrentUserAdmin()) return;
  try {
    await db.collection("study_notes").doc(noteId).delete();
  } catch (e) {
    alert("Delete failed: " + e.message);
  }
}

function getNotesContextForAI() {
  if (!liveNotes.length) return "";
  return liveNotes.slice(0, 6).map(n => `[${n.subject}] ${n.title}: ${n.summary || n.link}`).join(" | ");
}

function renderNotesHub() {
  const list = document.getElementById('notesHubList');
  if (!list) return;

  const isAdmin = (typeof isCurrentUserAdmin === "function" && isCurrentUserAdmin());
  const filtered = (selectedNoteSubject === "ALL")
    ? liveNotes
    : liveNotes.filter(n => n.subject === selectedNoteSubject);

  if (!filtered.length) {
    list.innerHTML = `
      <div class="settings-card" style="text-align:center; padding:24px 16px;">
        <div class="eyebrow">NO STUDY NOTES YET</div>
        <h3 style="margin-top:6px;">No Materials in This Filter</h3>
        <p class="hint" style="margin-bottom:0;">Lecture PDFs, Drive links, and quick summaries uploaded by faculty/CR will show here.</p>
      </div>`;
    return;
  }

  list.innerHTML = filtered.map(n => `
    <div class="settings-card">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
        <span class="att-badge">${n.subject}</span>
        <span style="font-size:11px; color:var(--text-muted);">${n.dateStr || ''}</span>
      </div>
      <h3 style="font-size:16px; margin-bottom:5px;">${n.title}</h3>
      ${n.summary ? `<p style="font-size:13px; color:var(--text-main); line-height:1.5; margin-bottom:10px; white-space:pre-wrap;">${n.summary}</p>` : ''}
      <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:6px;">
        ${n.link ? `<a href="${n.link}" target="_blank" class="att-btn present" style="text-decoration:none; display:inline-block;">📄 Open PDF / Drive</a>` : ''}
        <button class="att-btn absent" style="color:var(--accent);" onclick="askAboutItem('Explain this study topic in easy steps with exam questions: ${n.title} (${n.subject}) - ${n.summary || ''}')">✨ Revise with NOVA</button>
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; margin-top:10px; padding-top:8px; border-top:1px solid var(--border);">
        <span style="font-size:11.5px; color:var(--text-muted);">Shared by <strong>${n.postedBy || 'DYD Mentor'}</strong></span>
        ${isAdmin ? `<button class="att-reset" style="color:var(--danger); font-weight:700;" onclick="deleteStudyNote('${n.id}')">Delete</button>` : ''}
      </div>
    </div>
  `).join('');
}

