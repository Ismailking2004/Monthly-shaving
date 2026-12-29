AppFolders.expenses = {
  load() { return AppFolders.core.loadJSON(AppFolders.auth.userKey("expenses"), { salary: 0, items: [] }); },
  save(data) { AppFolders.core.saveJSON(AppFolders.auth.userKey("expenses"), data); },
  render(container) {
    const t = AppFolders.core.i18n[App.lang];
    const data = this.load();
    const spent = data.items.reduce((s, x) => s + Number(x.amount || 0), 0);
    const remaining = Number(data.salary || 0) - spent;
    const now = new Date();
    const daysLeft = Math.max(1, new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate() + 1);
    const safeDaily = Math.max(0, Math.round(remaining / daysLeft));

    container.innerHTML = `
      <div class="card" style="display:grid;gap:12px">
        <div class="stats">
          <div class="stat"><div class="label">${t.salary}</div><div class="val">₹${Number(data.salary || 0).toLocaleString("en-IN")}</div></div>
          <div class="stat"><div class="label">${t.spent}</div><div class="val" style="color:var(--accent-3)">₹${spent.toLocaleString("en-IN")}</div></div>
          <div class="stat"><div class="label">${t.remaining}</div><div class="val" style="color:${remaining >= 0 ? "var(--ok)" : "var(--danger)"}">₹${remaining.toLocaleString("en-IN")}</div></div>
          <div class="stat"><div class="label">${t.safeDaily} (${daysLeft}d)</div><div class="val" style="color:var(--accent-4)">₹${safeDaily.toLocaleString("en-IN")}</div></div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <input id="salaryInput" type="number" placeholder="${t.salary}" value="${data.salary || ""}" style="max-width:240px" />
          <button type="button" class="btn-primary" id="saveSalaryBtn">Save Salary</button>
        </div>
        <form id="expForm" class="grid-2">
          <select id="expCat"><option>Tea/Coffee</option><option>Food</option><option>Travel</option><option>Bills</option><option>Other</option></select>
          <input id="expAmt" type="number" placeholder="Amount (₹)" required />
          <input id="expNote" placeholder="Note" />
          <input id="expPhoto" type="file" accept="image/*" />
          <button type="submit" class="btn-teal">${t.addExpense}</button>
        </form>
        ${data.items.slice().reverse().map((x, i) => `
          <div class="row-item">
            <div style="display:flex;align-items:center;gap:10px">
              ${x.photo ? `<img class="thumb" src="${x.photo}" alt="" />` : ""}
              <div><strong>${x.cat}</strong> · ₹${x.amount}<div style="font-size:12px;color:var(--muted)">${x.note || ""} · ${x.date}</div></div>
            </div>
            <button type="button" class="btn-danger" data-del="${data.items.length - 1 - i}">Delete</button>
          </div>
        `).join("")}
      </div>
    `;
    document.getElementById("saveSalaryBtn").onclick = () => { data.salary = Number(document.getElementById("salaryInput").value || 0); this.save(data); this.render(container); };
    document.getElementById("expForm").onsubmit = async (e) => {
      e.preventDefault();
      const file = document.getElementById("expPhoto").files[0];
      const photo = file ? await AppFolders.core.compressImage(file) : "";
      data.items.push({ cat: document.getElementById("expCat").value, amount: Number(document.getElementById("expAmt").value || 0), note: document.getElementById("expNote").value.trim(), photo, date: new Date().toLocaleDateString("en-IN") });
      this.save(data); this.render(container);
    };
    container.querySelectorAll("[data-del]").forEach(btn => btn.onclick = () => { data.items.splice(Number(btn.dataset.del), 1); this.save(data); this.render(container); });
  }
};
