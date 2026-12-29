const App = {
  lang: "ta",
  activeTab: "savings",
  mount() {
    const user = AppFolders.auth.currentUser;
    const authView = document.getElementById("authView");
    const appView = document.getElementById("appView");
    const logoutBtn = document.getElementById("logoutBtn");
    const pill = document.getElementById("activeUserPill");

    if (!user) {
      authView.style.display = "block"; appView.style.display = "none"; logoutBtn.style.display = "none"; pill.style.display = "none";
      AppFolders.auth.renderAuth(); return;
    }

    const profile = AppFolders.auth.getProfile();
    this.lang = profile.lang || "ta";
    const t = AppFolders.core.i18n[this.lang];
    document.getElementById("brandTitle").textContent = t.brand;
    document.getElementById("logoutText").textContent = t.logout;
    pill.textContent = user; pill.style.display = "inline-block"; logoutBtn.style.display = "inline-flex";
    authView.style.display = "none"; appView.style.display = "grid";

    const vis = profile.visibleTabs || { savings: true, expenses: true, notes: true, alarms: true };
    const tabMeta = [
      { id: "savings", icon: "i-coins", mod: AppFolders.savings },
      { id: "expenses", icon: "i-wallet", mod: AppFolders.expenses },
      { id: "notes", icon: "i-note", mod: AppFolders.notes },
      { id: "alarms", icon: "i-alarm", mod: AppFolders.alarms }
    ].filter(x => vis[x.id] !== false);

    if (!tabMeta.some(x => x.id === this.activeTab)) this.activeTab = tabMeta[0]?.id || "savings";
    const nav = document.getElementById("navTabs");
    nav.innerHTML = tabMeta.map(x => `<button type="button" class="tab-btn ${x.id === this.activeTab ? "active" : ""}" data-tab="${x.id}"><svg class="icon"><use href="#${x.icon}"/></svg> ${t.tabs[x.id]}</button>`).join("");
    nav.querySelectorAll("[data-tab]").forEach(btn => btn.onclick = () => { this.activeTab = btn.dataset.tab; this.mount(); });

    const active = tabMeta.find(x => x.id === this.activeTab);
    const content = document.getElementById("tabContent");
    content.innerHTML = "";
    if (active) active.mod.render(content);
  }
};

document.getElementById("langBtn").onclick = () => {
  if (!AppFolders.auth.currentUser) { App.lang = App.lang === "ta" ? "en" : "ta"; AppFolders.auth.renderAuth(); return; }
  AppFolders.auth.updateProfile({ lang: App.lang === "ta" ? "en" : "ta" }); App.mount();
};

document.addEventListener("keydown", (e) => {
  if (e.key.length === 1) {
    AppFolders.core.secretBuffer = (AppFolders.core.secretBuffer + e.key.toLowerCase()).slice(-5);
    if (AppFolders.core.secretBuffer === "admin") { AppFolders.core.secretBuffer = ""; AppFolders.admin.openLogin(); }
  }
});

document.getElementById("adminLoginCancel").onclick = () => document.getElementById("adminLoginModal").classList.remove("open");
document.getElementById("adminLoginSubmit").onclick = () => {
  const u = document.getElementById("adminUserInput").value.trim();
  const p = document.getElementById("adminPassInput").value;
  const cred = AppFolders.core.loadJSON(AppFolders.core.adminCredKey, { user: "admin", pass: "admin123" });
  if (u === cred.user && p === cred.pass) { document.getElementById("adminLoginModal").classList.remove("open"); AppFolders.admin.openPanel(); }
  else AppFolders.core.toast("Wrong admin credentials");
};

document.getElementById("payModal").onclick = (e) => { if (e.target.id === "payModal") e.target.classList.remove("open"); };
document.getElementById("adminPanelModal").onclick = (e) => { if (e.target.id === "adminPanelModal") e.target.classList.remove("open"); };
setInterval(() => AppFolders.alarms.tick(), 15000);
AppFolders.auth.init();
App.mount();
