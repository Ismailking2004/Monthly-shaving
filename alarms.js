AppFolders.alarms = {
  audio: null,
  customAudioUrl: "",
  load() { return AppFolders.core.loadJSON(AppFolders.auth.userKey("alarms"), []); },
  save(v) { AppFolders.core.saveJSON(AppFolders.auth.userKey("alarms"), v); },
  render(container) {
    const t = AppFolders.core.i18n[App.lang];
    const items = this.load();
    container.innerHTML = `
      <div class="card" style="display:grid;gap:12px">
        <form id="alarmForm" class="grid-2">
          <input id="alarmTitle" placeholder="Item to buy..." required />
          <input id="alarmTime" type="datetime-local" required />
          <label style="font-size:12px;color:var(--muted)">Local Song (MP3/Audio)<input id="alarmAudio" type="file" accept="audio/*" /></label>
          <input id="alarmPhoto" type="file" accept="image/*" />
          <button type="submit" class="btn-warn">${t.addAlarm}</button>
        </form>
        <button type="button" class="btn-ghost" id="stopAudioBtn">Stop Alarm Sound</button>
        ${items.map((a, i) => `
          <div class="row-item">
            <div style="display:flex;align-items:center;gap:10px">
              ${a.photo ? `<img class="thumb" src="${a.photo}" alt="" />` : ""}
              <div><strong>${a.title}</strong><div style="font-size:12px;color:var(--muted)">${a.time} · ${a.triggered ? "Triggered" : "Scheduled"}</div></div>
            </div>
            <button type="button" class="btn-danger" data-del="${i}">Delete</button>
          </div>
        `).join("")}
      </div>
    `;
    document.getElementById("alarmAudio").onchange = (e) => { const f = e.target.files[0]; if (f) this.customAudioUrl = URL.createObjectURL(f); };
    document.getElementById("stopAudioBtn").onclick = () => { if (this.audio) { this.audio.pause(); this.audio.currentTime = 0; } };
    document.getElementById("alarmForm").onsubmit = async (e) => {
      e.preventDefault();
      const photoFile = document.getElementById("alarmPhoto").files[0];
      const photo = photoFile ? await AppFolders.core.compressImage(photoFile) : "";
      items.push({ title: document.getElementById("alarmTitle").value.trim(), time: document.getElementById("alarmTime").value, photo, triggered: false });
      this.save(items); this.render(container);
    };
    container.querySelectorAll("[data-del]").forEach(btn => btn.onclick = () => { items.splice(Number(btn.dataset.del), 1); this.save(items); this.render(container); });
  },
  tick() {
    if (!AppFolders.auth.currentUser) return;
    const items = this.load();
    const now = new Date();
    let changed = false;
    items.forEach(a => {
      if (!a.triggered && a.time && new Date(a.time) <= now) {
        a.triggered = true; changed = true;
        AppFolders.core.toast(`Alarm: ${a.title}`);
        if (this.customAudioUrl) { this.audio = new Audio(this.customAudioUrl); this.audio.play().catch(() => {}); }
      }
    });
    if (changed) this.save(items);
  }
};
