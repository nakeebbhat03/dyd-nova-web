const API_KEY = "AQ.Ab8RN6L3Q24v_W6FKOOg7I-ouFi2aA31bHw7kFrquMURPkuHbA";

const TIMETABLE_DATA = {
  weekday: [
    { time: "09:30 AM – 10:30 AM", code: "CT", title: "Critical Thinking", faculty: "Dr. Baasit Abubakr" },
    { time: "10:30 AM – 11:30 AM", code: "WDS", title: "World of Disruptive Strategies", faculty: "Dr. Farha Deeba" },
    { time: "11:30 AM – 12:30 PM", code: "PSS", title: "Problem Solving from Scratch", faculty: "Dr. Nahida Shafi" },
    { time: "12:30 PM – 01:15 PM", code: "CS", title: "Communication Skills", faculty: "Dr. M Ibrahim Wani" },
    { lunch: true },
    { time: "02:15 PM – 03:15 PM", code: "LTSE", title: "Learning Through Self Exploration", faculty: "Dr. Baasit Abubakr" },
    { time: "03:15 PM – 04:15 PM", code: "D&E", title: "Data & Excel", faculty: "Faculty Mentor" },
    { time: "04:15 PM – 05:00 PM", code: "PRJ", title: "Project Work", faculty: "Lab / Mentorship" }
  ],
  friday: [
    { time: "09:30 AM – 01:15 PM", code: "LAB", title: "Capstone Project / E-Yantra Lab / Workshop / Guest Lecture", faculty: "Morning Session • Zakura Campus" },
    { lunch: true },
    { time: "02:15 PM – 05:00 PM", code: "ENG", title: "Capstone Project / Workshop / Engineering Kitchen", faculty: "Afternoon Session • Practical Studio" }
  ]
};

const SYLLABUS_DATA = {
  1: [
    { code: "DYD-S-101", title: "Communication Skills", desc: "Effective academic & professional communication, public speaking, active listening, and technical presentation skills." },
    { code: "DYD-A-102", title: "Critical Thinking", desc: "Logical reasoning, argument evaluation, cognitive biases, analytical inquiry, and structured decision making." },
    { code: "DYD-T-103", title: "Problem Solving from Scratch", desc: "Algorithmic thinking, computational logic, flowcharts, pseudocode, and foundational programming constructs (C / C++ / Scratch)." },
    { code: "DYD-MD-104", title: "Data and Excel", desc: "Spreadsheet modeling, data cleaning, lookup & logical formulas, pivot tables, charts, and descriptive data analysis." },
    { code: "DYD-BE-105", title: "World of Disruptive Strategies", desc: "Technological disruption, innovation frameworks, emerging market models, and real-world industry case studies." },
    { code: "DYD-MD-106", title: "Learning Through Self Exploration", desc: "Experiential field discovery, interdisciplinary mini-projects, self-directed inquiry, and reflective documentation." }
  ],
  2: [
    { code: "DYD-T-203", title: "Programming with Python", desc: "Python syntax, data structures (lists, tuples, dictionaries, sets), functions, file handling, and data-centric scripting." },
    { code: "DYD-MD-201", title: "Mathematics in Everyday Life", desc: "Applied quantitative reasoning, probability, statistics in daily decisions, optimization, and mathematical modeling." },
    { code: "DYD-A-202", title: "Digital Humanities", desc: "Intersection of computing and human culture, digital archives, text analysis, and technology's societal impact." },
    { code: "DYD-BE-204", title: "Entrepreneurship & New Venture Creation", desc: "Ideation, business model canvas, customer discovery, prototyping, pitching, and startup fundamentals." },
    { code: "DYD-MD-205", title: "Know Your Society / Capstone Project", desc: "Community-based field survey, socio-economic problem identification, data collection, and team capstone presentation." }
  ]
};

function buildDynamicNovaPrompt() {
  const now = new Date();
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const todayName = dayNames[now.getDay()];
  const currentTimeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const weekdaySchedule = TIMETABLE_DATA.weekday
    .map(s => s.lunch ? "01:15 PM – 02:15 PM: Lunch Break" : `${s.time}: ${s.title} (${s.faculty})`).join(" | ");
  const fridaySchedule = TIMETABLE_DATA.friday
    .map(s => s.lunch ? "01:15 PM – 02:15 PM: Lunch Break" : `${s.time}: ${s.title} (${s.faculty})`).join(" | ");
  const sem1Text = SYLLABUS_DATA[1].map(s => `${s.code} - ${s.title}: ${s.desc}`).join("\n");
  const sem2Text = SYLLABUS_DATA[2].map(s => `${s.code} - ${s.title}: ${s.desc}`).join("\n");
  const noticesSummary = (typeof getNoticesSummaryForAI === "function") ? getNoticesSummaryForAI() : "";

  return (
    "Tumhara naam 'DYD NOVA' hai. Tum Center for Design Your Degree (DYD), Institute of Technology, University of Kashmir (Zakura Campus) ke AI study assistant ho. " +
    "CREATOR RULE: Agar koi puche tumhe kisne banaya, toh kaho: 'Mujhe DYD Center (Design Your Degree Center, University of Kashmir) ke dwara banaya gaya hai, aur iska special credit Nakeeb ko jata hai.'\n\n" +
    `STUDENT: Name = ${currentStudent.name}, Roll No = ${currentStudent.roll || "N/A"}, Semester = ${currentStudent.semester}.\n` +
    `LATEST ADMINISTRATION NOTICES: ${noticesSummary}\n` +
    `TODAY: ${todayName}, Time: ${currentTimeStr}\n` +
    `TIMETABLE: Mon-Thu: ${weekdaySchedule} | Fri: ${fridaySchedule}\n` +
    `1ST SEM SYLLABUS:\n${sem1Text}\n\n2ND SEM SYLLABUS:\n${sem2Text}\n\n` +
    "User jis language mein baat kare (English, Hinglish, ya Urdu), usi natural conversational tone mein jawab do."
  );
}

function renderTimetable(day, btn) {
  if (btn) {
    document.querySelectorAll('#timetableScreen .pill-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
  const list = document.getElementById('timetableList');
  const slots = (day === 'Fri') ? TIMETABLE_DATA.friday : TIMETABLE_DATA.weekday;
  list.innerHTML = slots.map(item => {
    if (item.lunch) return `<div class="lunch-banner">01:15 PM – 02:15 PM • LUNCH BREAK</div>`;
    return `
      <div class="option-card" onclick="askAboutItem('Tell me about ${item.title} class with ${item.faculty} at ${item.time}')">
        <div class="opt-icon">${item.code}</div>
        <div class="opt-body">
          <div class="opt-time">${item.time}</div>
          <h3>${item.title}</h3>
          <p>${item.faculty}</p>
        </div>
      </div>`;
  }).join('');
}

function renderSyllabus(sem, btn) {
  if (btn) {
    document.querySelectorAll('#syllabusScreen .pill-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
  const list = document.getElementById('syllabusList');
  list.innerHTML = SYLLABUS_DATA[sem].map(sub => `
    <div class="option-card" onclick="askAboutItem('Explain the syllabus and key topics of ${sub.title} (${sub.code}) in Semester ${sem}')">
      <div class="opt-icon">${sub.code}</div>
      <div class="opt-body">
        <h3>${sub.title}</h3>
        <p>${sub.desc}</p>
        <span class="ask-chip">Ask DYD NOVA →</span>
      </div>
    </div>`).join('');
}

function askAboutItem(question) {
  switchTab('chatScreen', document.getElementById('navChat'));
  document.getElementById('textInput').value = question;
  sendTextChat();
}

(function initAcademicTabs() {
  const days = ['Mon', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Mon'];
  const todayKey = days[new Date().getDay()];
  renderTimetable(todayKey, document.getElementById('day' + todayKey));
  renderSyllabus(1, null);
})();

let ws = null, audioCtx = null, isLive = false, nextPlayTime = 0, activeSources = [], chatHistory = [], lastCloseReason = "", isDark = false;

function toggleTheme() {
  isDark = !isDark;
  document.body.classList.toggle('dark', isDark);
  document.getElementById('themeBtn').textContent = isDark ? '☀' : '☾';
  if (window.AndroidMic && window.AndroidMic.updateTheme) window.AndroidMic.updateTheme(isDark);
}

function switchTab(screenId, btn) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav button').forEach(b => b.classList.remove('active'));
  document.getElementById(screenId).classList.add('active');
  if (btn) btn.classList.add('active');
}

function openProfileScreen() {
  document.getElementById('profileSaveMsg').textContent = "";
  document.getElementById('passStatusMsg').textContent = "";
  switchTab('profileScreen', null);
}

async function toggleLiveVoice() {
  if (isLive) { stopLiveVoice("Session ended. Tap Start to talk again."); return; }
  lastCloseReason = "";
  const statusPill = document.getElementById('statusPill');
  const caption = document.getElementById('liveCaption');
  try {
    statusPill.textContent = "CONNECTING...";
    caption.textContent = "Connecting to DYD NOVA Live Audio...";
    audioCtx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 24000 });
    if (audioCtx.state === 'suspended') await audioCtx.resume();
    connectWebSocket([
      "models/gemini-3.1-flash-live-preview",
      "models/gemini-2.5-flash-native-audio-latest",
      "models/gemini-2.0-flash-exp"
    ], 0);
  } catch (err) {
    statusPill.textContent = "AUDIO ERROR";
    caption.textContent = "Error: " + err.message;
  }
}

function connectWebSocket(models, idx) {
  if (idx >= models.length) { stopLiveVoice("Unable to connect: " + (lastCloseReason || "Check internet")); return; }
  const modelName = models[idx];
  const url = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${API_KEY}`;
  ws = new WebSocket(url);
  let setupDone = false;

  ws.onopen = () => {
    ws.send(JSON.stringify({
      setup: {
        model: modelName,
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Aoede" } } }
        },
        systemInstruction: { parts: [{ text: buildDynamicNovaPrompt() }] }
      }
    }));
  };

  ws.onmessage = async (event) => {
    let raw = event.data;
    if (raw instanceof Blob) raw = await raw.text();
    const data = JSON.parse(raw);

    if (data.setupComplete) {
      setupDone = true; isLive = true;
      document.getElementById('statusPill').textContent = "LIVE • LISTENING";
      document.getElementById('statusPill').classList.add('live');
      document.getElementById('liveCaption').textContent = "Connected. Ask about notices, timetable, or syllabus...";
      const btn = document.getElementById('callBtn');
      btn.textContent = "End Live Voice"; btn.classList.add('end');
      if (window.AndroidMic) window.AndroidMic.startMic();
      return;
    }

    if (data.serverContent) {
      if (data.serverContent.interrupted) {
        stopAudioPlayback();
        document.getElementById('orbCore').classList.remove('speaking');
        document.getElementById('statusPill').textContent = "LIVE • LISTENING";
        return;
      }
      const turn = data.serverContent.modelTurn;
      if (turn && turn.parts) {
        for (const part of turn.parts) {
          if (part.inlineData && part.inlineData.data) {
            document.getElementById('orbCore').classList.add('speaking');
            document.getElementById('statusPill').textContent = "DYD NOVA SPEAKING...";
            playPcm24k(part.inlineData.data);
          }
        }
      }
      if (data.serverContent.turnComplete) {
        setTimeout(() => {
          if (isLive) {
            document.getElementById('orbCore').classList.remove('speaking');
            document.getElementById('statusPill').textContent = "LIVE • LISTENING";
          }
        }, 400);
      }
    }
  };

  ws.onerror = () => { lastCloseReason = "WebSocket error on " + modelName; };
  ws.onclose = (e) => {
    lastCloseReason = "Code " + e.code;
    if (!setupDone) connectWebSocket(models, idx + 1);
    else if (isLive) stopLiveVoice("Disconnected (" + lastCloseReason + ")");
  };
}

window.onNativeAudio = function(base64Pcm, rms) {
  if (!isLive || !ws || ws.readyState !== WebSocket.OPEN) return;
  document.getElementById('orbCore').style.transform = `scale(${1 + Math.min(rms * 6, 0.35)})`;
  ws.send(JSON.stringify({ realtimeInput: { audio: { mimeType: "audio/pcm;rate=16000", data: base64Pcm } } }));
};

window.onNativeMicError = function(err) { stopLiveVoice("Mic Error: " + err); };

function playPcm24k(base64Data) {
  if (!audioCtx) return;
  const binary = atob(base64Data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  const pcm16 = new Int16Array(bytes.buffer);
  const float32 = new Float32Array(pcm16.length);
  for (let i = 0; i < pcm16.length; i++) float32[i] = pcm16[i] / 32768.0;
  const buffer = audioCtx.createBuffer(1, float32.length, 24000);
  buffer.getChannelData(0).set(float32);
  const src = audioCtx.createBufferSource();
  src.buffer = buffer; src.connect(audioCtx.destination);
  const now = audioCtx.currentTime;
  if (nextPlayTime < now) nextPlayTime = now;
  src.start(nextPlayTime); nextPlayTime += buffer.duration;
  activeSources.push(src);
}

function stopAudioPlayback() {
  activeSources.forEach(s => { try { s.stop(); } catch (e) {} });
  activeSources = [];
  if (audioCtx) nextPlayTime = audioCtx.currentTime;
}

function stopLiveVoice(msg) {
  isLive = false;
  if (window.AndroidMic) { try { window.AndroidMic.stopMic(); } catch (e) {} }
  stopAudioPlayback();
  if (ws) { try { ws.close(); } catch (e) {} ws = null; }
  document.getElementById('statusPill').textContent = "OFFLINE • READY";
  document.getElementById('statusPill').classList.remove('live');
  document.getElementById('orbCore').classList.remove('speaking');
  document.getElementById('orbCore').style.transform = "scale(1)";
  document.getElementById('liveCaption').textContent = msg || "Tap Start Live Voice below to begin.";
  const btn = document.getElementById('callBtn');
  btn.textContent = "Start Live Voice"; btn.classList.remove('end');
}

async function sendTextChat() {
  const input = document.getElementById('textInput');
  const text = input.value.trim();
  if (!text) return;
  appendMsg(text, 'user'); input.value = '';
  chatHistory.push({ role: "user", parts: [{ text }] });
  const loadingDiv = appendMsg("Thinking...", 'ai');
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: buildDynamicNovaPrompt() }] },
        contents: chatHistory.slice(-8)
      })
    });
    const data = await res.json();
    const reply = data.candidates[0].content.parts[0].text;
    loadingDiv.textContent = reply;
    chatHistory.push({ role: "model", parts: [{ text: reply }] });
  } catch (e) {
    loadingDiv.textContent = "Error: Check internet connection.";
  }
}

function appendMsg(text, type) {
  const box = document.getElementById('chatBox');
  const div = document.createElement('div');
  div.className = 'msg ' + type; div.textContent = text;
  box.appendChild(div); box.scrollTop = box.scrollHeight;
  return div;
}

