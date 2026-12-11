// Firebase Configuration (Project: dyd-nova)
const firebaseConfig = {
  apiKey: "AIzaSyCR5-ZqhQy1ZhjcE2Na2OHO8wH4Y3Nw2X0",
  authDomain: "dyd-nova.firebaseapp.com",
  projectId: "dyd-nova",
  storageBucket: "dyd-nova.firebasestorage.app",
  messagingSenderId: "404115847142",
  appId: "1:404115847142:web:a6536d27b36c577d690827",
  measurementId: "G-6B2V3BZ9MW"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

let currentStudent = {
  name: "Student",
  roll: "",
  semester: "1st Semester",
  contact: "",
  photoUrl: "",
  role: "student"
};
let isRegisterMode = false;

// App khulte hi agar pehle se login hai toh login screen turant chhupa do (0 sec flash)
(function fastBootAuthCheck() {
  if (localStorage.getItem("dyd_is_logged_in") === "1") {
    const authEl = document.getElementById('authScreen');
    if (authEl) authEl.classList.add('hidden');
    try {
      const cachedProfile = JSON.parse(localStorage.getItem("dyd_cached_student") || "null");
      if (cachedProfile) {
        currentStudent = { ...currentStudent, ...cachedProfile };
        applyStudentUI();
      }
    } catch (e) {}
  }
})();

function toggleRegisterMode() {
  isRegisterMode = !isRegisterMode;
  document.getElementById('registerFields').style.display = isRegisterMode ? 'block' : 'none';
  document.getElementById('authHeading').textContent = isRegisterMode ? 'Create Student Account' : 'Welcome to DYD NOVA';
  document.getElementById('authSubmitBtn').textContent = isRegisterMode ? 'Create Account' : 'Sign In';
  document.getElementById('authToggleRow').innerHTML = isRegisterMode
    ? 'Already registered? <span onclick="toggleRegisterMode()">Sign In</span>'
    : 'New student? <span onclick="toggleRegisterMode()">Create Account</span>';
  document.getElementById('authError').textContent = "";
}

async function handleAuthSubmit() {
  const errEl = document.getElementById('authError');
  const btn = document.getElementById('authSubmitBtn');
  errEl.style.color = "var(--danger)";
  errEl.textContent = "";

  const email = document.getElementById('authEmail').value.trim();
  const pass = document.getElementById('authPass').value.trim();
  if (!email || !pass) {
    errEl.textContent = "Please enter your email and password.";
    return;
  }

  try {
    btn.textContent = "Please wait...";
    if (isRegisterMode) {
      const name = document.getElementById('regName').value.trim() || "DYD Student";
      const roll = document.getElementById('regRoll').value.trim() || "";
      const sem = document.getElementById('regSem').value;

      const cred = await auth.createUserWithEmailAndPassword(email, pass);
      await db.collection("students").doc(cred.user.uid).set({
        name, roll, semester: sem, contact: email, photoUrl: "", role: "student", createdAt: new Date().toISOString()
      });
    } else {
      await auth.signInWithEmailAndPassword(email, pass);
    }
  } catch (e) {
    errEl.textContent = e.message;
    btn.textContent = isRegisterMode ? 'Create Account' : 'Sign In';
  }
}

async function handleForgotLoginPassword() {
  const errEl = document.getElementById('authError');
  const email = document.getElementById('authEmail').value.trim();
  if (!email) {
    errEl.style.color = "var(--danger)";
    errEl.textContent = "Enter your email above first, then tap Forgot Password.";
    return;
  }
  try {
    await auth.sendPasswordResetEmail(email);
    errEl.style.color = "var(--accent)";
    errEl.textContent = "Password reset link sent to " + email;
  } catch (e) {
    errEl.style.color = "var(--danger)";
    errEl.textContent = e.message;
  }
}

auth.onAuthStateChanged(async (user) => {
  if (user) {
    localStorage.setItem("dyd_is_logged_in", "1");
    document.getElementById('authScreen').classList.add('hidden');
    const cachedPhoto = localStorage.getItem("dyd_photo_" + user.uid) || "";
    try {
      const doc = await db.collection("students").doc(user.uid).get();
      if (doc.exists) {
        currentStudent = { ...currentStudent, ...doc.data() };
        if (!currentStudent.photoUrl && cachedPhoto) currentStudent.photoUrl = cachedPhoto;
      } else {
        currentStudent = {
          name: user.displayName || "DYD Student",
          roll: "",
          semester: "1st Semester",
          contact: user.email || "",
          photoUrl: cachedPhoto,
          role: "student"
        };
      }
    } catch (e) {
      currentStudent.contact = user.email || "";
      currentStudent.photoUrl = cachedPhoto;
    }
    localStorage.setItem("dyd_cached_student", JSON.stringify(currentStudent));
    applyStudentUI();
    if (typeof initNoticeBoard === "function") initNoticeBoard();
    if (typeof initNotesHub === "function") initNotesHub();
    if (typeof initDoubtForum === "function") initDoubtForum();
  } else {
    localStorage.removeItem("dyd_is_logged_in");
    localStorage.removeItem("dyd_cached_student");
    document.getElementById('authScreen').classList.remove('hidden');
  }
});

function getInitials(name) {
  const parts = (name || "DN").trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

function applyStudentUI() {
  const firstName = currentStudent.name.split(" ")[0];
  const initials = getInitials(currentStudent.name);

  document.getElementById('voiceGreeting').textContent = `Assalam-o-Alaikum, ${firstName}!`;
  document.getElementById('topStudentBadge').textContent =
    `KU ZAKURA • ${currentStudent.name.toUpperCase()}${currentStudent.roll ? ' (ROLL ' + currentStudent.roll + ')' : ''}`;

  const headerBtn = document.getElementById('headerProfileBtn');
  const bigBox = document.getElementById('bigAvatarBox');
  if (currentStudent.photoUrl) {
    headerBtn.innerHTML = `<img src="${currentStudent.photoUrl}" alt="Profile" />`;
    bigBox.innerHTML = `<img src="${currentStudent.photoUrl}" alt="Profile" />`;
  } else {
    headerBtn.innerHTML = `<span>${initials}</span>`;
    bigBox.textContent = initials;
  }

  document.getElementById('profNameText').textContent = currentStudent.name;
  document.getElementById('profSemText').textContent =
    `${currentStudent.semester}${currentStudent.roll ? ' • Roll No. ' + currentStudent.roll : ''} • Batch-2026`;
  document.getElementById('profContactText').textContent = currentStudent.contact;

  document.getElementById('editNameInput').value = currentStudent.name;
  document.getElementById('editRollInput').value = currentStudent.roll || "";
  document.getElementById('editSemInput').value = currentStudent.semester || "1st Semester";
}

function switchProfileSubTab(tabName, btn) {
  document.querySelectorAll('#profileTabsBar .pill-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  document.getElementById('profOverviewTab').style.display = (tabName === 'overview') ? 'block' : 'none';
  document.getElementById('profEditTab').style.display = (tabName === 'edit') ? 'block' : 'none';
  document.getElementById('profPasswordTab').style.display = (tabName === 'password') ? 'block' : 'none';
}

function handlePhotoUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    const img = new Image();
    img.onload = async function() {
      const canvas = document.createElement('canvas');
      const size = 220;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');

      const minSide = Math.min(img.width, img.height);
      const sx = (img.width - minSide) / 2;
      const sy = (img.height - minSide) / 2;
      ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

      const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
      currentStudent.photoUrl = dataUrl;
      localStorage.setItem("dyd_cached_student", JSON.stringify(currentStudent));
      applyStudentUI();

      const user = auth.currentUser;
      if (user) {
        localStorage.setItem("dyd_photo_" + user.uid, dataUrl);
        try {
          await db.collection("students").doc(user.uid).set({ photoUrl: dataUrl }, { merge: true });
          document.getElementById('photoUpdateMsg').textContent = "Profile photo updated!";
        } catch (err) {
          document.getElementById('photoUpdateMsg').textContent = "Photo saved on device!";
        }
      }
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

async function saveProfileUpdates() {
  const msg = document.getElementById('profileSaveMsg');
  msg.textContent = "Saving...";
  const name = document.getElementById('editNameInput').value.trim() || currentStudent.name;
  const roll = document.getElementById('editRollInput').value.trim();
  const semester = document.getElementById('editSemInput').value;

  currentStudent.name = name;
  currentStudent.roll = roll;
  currentStudent.semester = semester;
  localStorage.setItem("dyd_cached_student", JSON.stringify(currentStudent));
  applyStudentUI();

  const user = auth.currentUser;
  if (user) {
    try {
      await db.collection("students").doc(user.uid).set({
        name, roll, semester, contact: currentStudent.contact
      }, { merge: true });
      msg.textContent = "Profile updated successfully!";
    } catch (e) {
      msg.textContent = "Error: " + e.message;
    }
  }
}

async function changeStudentPassword() {
  const newPass = document.getElementById('newPassInput').value.trim();
  const confirmPass = document.getElementById('confirmPassInput').value.trim();
  const status = document.getElementById('passStatusMsg');
  status.style.color = "var(--danger)";

  if (newPass.length < 6) { status.textContent = "Password must be at least 6 characters."; return; }
  if (newPass !== confirmPass) { status.textContent = "Passwords do not match."; return; }

  const user = auth.currentUser;
  if (!user) return;

  try {
    status.style.color = "var(--text-muted)";
    status.textContent = "Updating password...";
    await user.updatePassword(newPass);
    status.style.color = "var(--accent)";
    status.textContent = "Password changed successfully!";
    document.getElementById('newPassInput').value = "";
    document.getElementById('confirmPassInput').value = "";
  } catch (e) {
    status.style.color = "var(--danger)";
    status.textContent = (e.code === "auth/requires-recent-login")
      ? "Please Sign Out & Sign In again first, or use 'Send Reset Link to Email'."
      : e.message;
  }
}

async function sendPasswordResetMail() {
  const status = document.getElementById('passStatusMsg');
  const user = auth.currentUser;
  if (!user || !user.email) return;
  try {
    await auth.sendPasswordResetEmail(user.email);
    status.style.color = "var(--accent)";
    status.textContent = "Password reset link sent to " + user.email;
  } catch (e) {
    status.style.color = "var(--danger)";
    status.textContent = e.message;
  }
}

function logoutStudent() {
  if (typeof isLive !== "undefined" && isLive) stopLiveVoice();
  localStorage.removeItem("dyd_is_logged_in");
  localStorage.removeItem("dyd_cached_student");
  auth.signOut();
}

