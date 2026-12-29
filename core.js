window.AppFolders = window.AppFolders || {};
AppFolders.core = {
  usersKey: "lsh_users_v1",
  sessionKey: "lsh_session_v1",
  adminCredKey: "lsh_admin_cred_v1",
  secretBuffer: "",
  i18n: {
    ta: {
      brand: "லைஃப் & சேமிப்பு ஹப்",
      tabs: { savings: "சேமிப்பு", expenses: "வரவு & செலவு", notes: "நோட்ஸ்", alarms: "அலாரம்" },
      logout: "வெளியேறு",
      loginTitle: "பயனர் உள்நுழைவு / பதிவு",
      loginSub: "உங்கள் கணக்கில் நுழைந்து சேமிப்பு, செலவு, நோட்ஸ் மற்றும் அலாரத்தைத் தனித்தனியாகச் சேமிக்கவும்.",
      modeLogin: "உள்நுழைக", modeRegister: "புதிய கணக்கு",
      suggest: "அடுத்த திறந்த நாளைப் பரிந்துரை",
      all: "அனைத்தும்", ticked: "முடிந்தது", unticked: "மீதம்",
      target: "இலக்கு", saved: "சேமித்தது", remaining: "மீதம்", progress: "முன்னேற்றம்",
      salary: "மாத சம்பளம் (₹)", spent: "மொத்த செலவு (₹)", daysLeft: "மீதமுள்ள நாட்கள்", safeDaily: "நாள் செலவு வரம்பு (₹)",
      addExpense: "செலவு சேர்", addNote: "நோட் சேர்", addAlarm: "அலாரம் சேர்"
    },
    en: {
      brand: "Life & Savings Hub",
      tabs: { savings: "Savings", expenses: "Salary & Expense", notes: "Notes", alarms: "Alarms" },
      logout: "Logout",
      loginTitle: "User Login / Register",
      loginSub: "Sign in to keep your savings, expenses, notes, and alarms isolated per user.",
      modeLogin: "Login", modeRegister: "Register",
      suggest: "Suggest Next Open Day",
      all: "All", ticked: "Ticked", unticked: "Unticked",
      target: "Target", saved: "Saved", remaining: "Remaining", progress: "Progress",
      salary: "Monthly Salary (₹)", spent: "Total Spent (₹)", daysLeft: "Days Left", safeDaily: "Safe Daily Spend (₹)",
      addExpense: "Add Expense", addNote: "Add Note", addAlarm: "Add Alarm"
    }
  },
  loadJSON(key, fallback) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
  },
  saveJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  },
  toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg; el.classList.add("show");
    clearTimeout(this._t); this._t = setTimeout(() => el.classList.remove("show"), 2600);
  },
  compressImage(file, maxSize = 480, quality = 0.6) {
    return new Promise((resolve) => {
      if (!file) return resolve("");
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }
};
