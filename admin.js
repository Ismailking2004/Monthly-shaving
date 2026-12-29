AppFolders.admin = {
  openLogin() {
    document.getElementById("adminUserInput").value = "";
    document.getElementById("adminPassInput").value = "";
    document.getElementById("adminLoginModal").classList.add("open");
  },
  openPanel() {
    const profile = AppFolders.auth.getProfile();
    const vis = profile.visibleTabs || { savings: true, expenses: true, notes: true, alarms: true };
    const body = document.getElementById("adminPanelBody");
    body.innerHTML = `
      <h3 style="margin:0">Admin Panel</h3>
      ${["savings", "expenses", "notes", "alarms"].map(k => `
        <label class="row-item" style="margin:0">
          <span>Tab: ${k.toUpperCase()}</span>
          <input type="checkbox" style="width:auto" data-vis="${k}" ${vis[k] !== false ? "checked" : ""} />
        </label>
      `).join("")}
      <div class="grid-2">
        <button type="button" class="btn-ghost" id="exportJsonBtn">Export JSON</button>
        <button type="button" class="btn-danger" id="resetSavingsBtn">Reset Savings</button>
      </div>
      <button type="button" class="btn-primary" id="closeAdminBtn">Save & Close</button>
    `;
    document.getElementById("adminPanelModal").classList.add("open");
    body.querySelectorAll("[data-vis]").forEach(chk => chk.onchange = () => { vis[chk.dataset.vis] = chk.checked; AppFolders.auth.updateProfile({ visibleTabs: vis }); App.mount(); });
    document.getElementById("exportJsonBtn").onclick = () => {
      const dump = { savings: AppFolders.savings.loadState(), expenses: AppFolders.expenses.load(), notes: AppFolders.notes.load(), alarms: AppFolders.alarms.load() };
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(dump, null, 2)], { type: "application/json" }));
      a.download = "life-savings-backup.json"; a.click();
    };
    document.getElementById("resetSavingsBtn").onclick = () => { localStorage.removeItem(AppFolders.auth.userKey("savings")); App.mount(); };
    document.getElementById("closeAdminBtn").onclick = () => document.getElementById("adminPanelModal").classList.remove("open");
  }
};
