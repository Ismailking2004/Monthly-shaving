AppFolders.auth = {
  mode: "login",
  currentUser: null,
  init() {
    const session = AppFolders.core.loadJSON(AppFolders.core.sessionKey, null);
    if (session?.username) this.currentUser = session.username;
    const users = AppFolders.core.loadJSON(AppFolders.core.usersKey, {});
    if (!users.demo) {
      users.demo = { password: "123", lang: "ta", visibleTabs: { savings: true, expenses: true, notes: true, alarms: true } };
      AppFolders.core.saveJSON(AppFolders.core.usersKey, users);
    }
    document.getElementById("modeLoginBtn").onclick = () => { this.mode = "login"; this.renderAuth(); };
    document.getElementById("modeRegisterBtn").onclick = () => { this.mode = "register"; this.renderAuth(); };
    document.getElementById("authForm").onsubmit = (e) => {
      e.preventDefault();
      const u = document.getElementById("authUsername").value.trim().toLowerCase();
      const p = document.getElementById("authPassword").value;
      const db = AppFolders.core.loadJSON(AppFolders.core.usersKey, {});
      if (this.mode === "register") {
        if (db[u]) return AppFolders.core.toast("User already exists");
        db[u] = { password: p, lang: "ta", visibleTabs: { savings: true, expenses: true, notes: true, alarms: true } };
        AppFolders.core.saveJSON(AppFolders.core.usersKey, db);
      } else if (!db[u] || db[u].password !== p) {
        return AppFolders.core.toast("Invalid credentials (try demo / 123)");
      }
      this.currentUser = u;
      AppFolders.core.saveJSON(AppFolders.core.sessionKey, { username: u });
      App.mount();
    };
    document.getElementById("logoutBtn").onclick = () => {
      this.currentUser = null;
      localStorage.removeItem(AppFolders.core.sessionKey);
      App.mount();
    };
  },
  userKey(suffix) { return `lsh_u_${this.currentUser}_${suffix}`; },
  getProfile() {
    const db = AppFolders.core.loadJSON(AppFolders.core.usersKey, {});
    return db[this.currentUser] || { lang: "ta", visibleTabs: { savings: true, expenses: true, notes: true, alarms: true } };
  },
  updateProfile(patch) {
    const db = AppFolders.core.loadJSON(AppFolders.core.usersKey, {});
    db[this.currentUser] = { ...this.getProfile(), ...patch };
    AppFolders.core.saveJSON(AppFolders.core.usersKey, db);
  },
  renderAuth() {
    const t = AppFolders.core.i18n[App.lang];
    document.getElementById("authHeading").textContent = t.loginTitle;
    document.getElementById("authSub").textContent = t.loginSub;
    document.getElementById("modeLoginBtn").textContent = t.modeLogin;
    document.getElementById("modeRegisterBtn").textContent = t.modeRegister;
    document.getElementById("authSubmitBtn").textContent = this.mode === "login" ? t.modeLogin : t.modeRegister;
  }
};
