AppFolders.savings = {
  activeBatch: "b30",
  filter: "all",
  batches: [
    { id: "b30", name: "30 Days Challenge", tiles: Array.from({ length: 30 }, (_, i) => (i + 1) * 10) },
    { id: "b100", name: "100 Days Challenge", tiles: Array.from({ length: 100 }, (_, i) => (i + 1) * 10) },
    { id: "b365", name: "365 Days Challenge", tiles: Array.from({ length: 365 }, (_, i) => i + 1) },
    { id: "b52w", name: "52 Weeks Challenge", tiles: Array.from({ length: 52 }, (_, i) => (i + 1) * 50) },
    { id: "bsilence", name: "30 Days Silence", tiles: Array.from({ length: 30 }, () => 100) },
    { id: "bpick", name: "Pick & Save Box", tiles: Array.from({ length: 40 }, (_, i) => [20, 50, 100, 200, 500][i % 5]) }
  ],
  loadState() { return AppFolders.core.loadJSON(AppFolders.auth.userKey("savings"), {}); },
  saveState(state) { AppFolders.core.saveJSON(AppFolders.auth.userKey("savings"), state); },
  render(container) {
    const t = AppFolders.core.i18n[App.lang];
    const state = this.loadState();
    const batch = this.batches.find(b => b.id === this.activeBatch) || this.batches[0];
    const bState = state[batch.id] || { amounts: [...batch.tiles], records: {} };
    const amounts = bState.amounts || [...batch.tiles];
    const records = bState.records || {};
    const target = amounts.reduce((a, b) => a + Number(b || 0), 0);
    let saved = 0, doneCount = 0;
    amounts.forEach((amt, idx) => { if (records[idx]?.paid) { saved += Number(amt || 0); doneCount++; } });
    const pct = target ? Math.round((saved / target) * 100) : 0;

    container.innerHTML = `
      <div class="card">
        <div class="batch-list">
          ${this.batches.map(b => `<button type="button" class="batch-card ${b.id === batch.id ? "active" : ""}" data-batch="${b.id}"><div style="font-weight:700">${b.name}</div><div style="font-size:12px;color:var(--muted)">${b.tiles.length} slots</div></button>`).join("")}
        </div>
        <div class="stats">
          <div class="stat"><div class="label">${t.target}</div><div class="val">₹${target.toLocaleString("en-IN")}</div></div>
          <div class="stat"><div class="label">${t.saved}</div><div class="val" style="color:var(--ok)">₹${saved.toLocaleString("en-IN")}</div></div>
          <div class="stat"><div class="label">${t.remaining}</div><div class="val">₹${Math.max(0, target - saved).toLocaleString("en-IN")}</div></div>
          <div class="stat"><div class="label">${t.progress}</div><div class="val">${doneCount}/${amounts.length} (${pct}%)</div></div>
        </div>
        <div class="progress-wrap"><div class="progress-bar" style="width:${pct}%"></div></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
          <button type="button" class="btn-ghost" data-filter="all">${t.all}</button>
          <button type="button" class="btn-ghost" data-filter="ticked">${t.ticked}</button>
          <button type="button" class="btn-ghost" data-filter="unticked">${t.unticked}</button>
          <button type="button" class="btn-teal" id="suggestBtn">${t.suggest}</button>
        </div>
        <div class="tiles" id="savingsTiles"></div>
      </div>
    `;

    container.querySelectorAll("[data-batch]").forEach(btn => btn.onclick = () => { this.activeBatch = btn.dataset.batch; this.render(container); });
    container.querySelectorAll("[data-filter]").forEach(btn => btn.onclick = () => { this.filter = btn.dataset.filter; this.render(container); });

    const firstOpenIdx = amounts.findIndex((_, idx) => !records[idx]?.paid);
    document.getElementById("suggestBtn").onclick = () => AppFolders.core.toast(firstOpenIdx === -1 ? "All slots completed!" : `Next open: Day ${firstOpenIdx + 1} (₹${amounts[firstOpenIdx]})`);

    const tilesEl = document.getElementById("savingsTiles");
    amounts.forEach((amt, idx) => {
      const rec = records[idx];
      const isPaid = Boolean(rec?.paid);
      const isUnlocked = idx === 0 || Boolean(records[idx - 1]?.paid) || isPaid;
      if (this.filter === "ticked" && !isPaid) return;
      if (this.filter === "unticked" && isPaid) return;

      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = `tile ${isPaid ? "ticked" : ""} ${!isUnlocked ? "locked" : ""}`;
      tile.innerHTML = `<span class="day">${!isUnlocked ? '<svg class="icon" style="width:12px;height:12px"><use href="#i-lock"/></svg>' : ""} Day ${idx + 1}</span><span class="amt">₹${amt}</span><span class="meta">${isPaid ? `${rec.mode || "CASH"} · ${rec.date || ""}` : (isUnlocked ? "Open" : "Locked")}</span>`;
      tile.onclick = () => {
        if (!isUnlocked) return AppFolders.core.toast("Complete the previous day first.");
        this.openPayModal(batch.id, idx, amt, rec, container);
      };
      tilesEl.appendChild(tile);
    });
  },
  openPayModal(batchId, idx, amt, rec, container) {
    const modal = document.getElementById("payModal");
    const body = document.getElementById("payModalBody");
    const mode = rec?.mode || "CASH";
    body.innerHTML = `
      <h3 style="margin:0">Day ${idx + 1} — ₹${amt}</h3>
      <select id="payMode">
        <option value="CASH" ${mode === "CASH" ? "selected" : ""}>Cash (பணம்)</option>
        <option value="UPI" ${mode === "UPI" ? "selected" : ""}>UPI / QR</option>
      </select>
      <div id="upiFields" style="display:${mode === "UPI" ? "grid" : "none"};gap:8px">
        <input id="upiIdInput" placeholder="UPI ID / Account" value="${rec?.upiId || ""}" />
        <input id="qrFileInput" type="file" accept="image/*" />
        ${rec?.qrImage ? `<img class="thumb" src="${rec.qrImage}" alt="QR" />` : ""}
      </div>
      <div class="grid-2">
        <button type="button" class="btn-teal" id="confirmPayBtn">Save & Tick</button>
        ${rec?.paid ? `<button type="button" class="btn-danger" id="unTickBtn">Untick</button>` : `<button type="button" class="btn-ghost" id="closePayBtn">Cancel</button>`}
      </div>
    `;
    modal.classList.add("open");
    const modeSel = document.getElementById("payMode");
    modeSel.onchange = () => { document.getElementById("upiFields").style.display = modeSel.value === "UPI" ? "grid" : "none"; };
    document.getElementById("closePayBtn")?.addEventListener("click", () => modal.classList.remove("open"));
    document.getElementById("unTickBtn")?.addEventListener("click", () => {
      const state = this.loadState();
      const batch = this.batches.find(b => b.id === batchId);
      state[batchId] = state[batchId] || { amounts: [...batch.tiles], records: {} };
      delete state[batchId].records[idx];
      this.saveState(state); modal.classList.remove("open"); this.render(container);
    });
    document.getElementById("confirmPayBtn").onclick = async () => {
      const file = document.getElementById("qrFileInput")?.files?.[0];
      const qrImage = file ? await AppFolders.core.compressImage(file, 360, 0.65) : (rec?.qrImage || "");
      const state = this.loadState();
      const batch = this.batches.find(b => b.id === batchId);
      state[batchId] = state[batchId] || { amounts: [...batch.tiles], records: {} };
      state[batchId].records[idx] = { paid: true, mode: modeSel.value, upiId: modeSel.value === "UPI" ? document.getElementById("upiIdInput").value.trim() : "", qrImage: modeSel.value === "UPI" ? qrImage : "", date: new Date().toLocaleDateString("en-IN") };
      this.saveState(state); modal.classList.remove("open"); this.render(container);
    };
  }
};
