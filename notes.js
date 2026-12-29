AppFolders.notes = {
  load() { return AppFolders.core.loadJSON(AppFolders.auth.userKey("notes"), []); },
  save(v) { AppFolders.core.saveJSON(AppFolders.auth.userKey("notes"), v); },
  render(container) {
    const t = AppFolders.core.i18n[App.lang];
    const items = this.load();
    container.innerHTML = `
      <div class="card" style="display:grid;gap:12px">
        <form id="noteForm" class="grid-2">
          <input id="noteText" placeholder="Task / Note..." required />
          <input id="notePhoto" type="file" accept="image/*" />
          <button type="submit" class="btn-primary">${t.addNote}</button>
        </form>
        ${items.map((n, i) => `
          <div class="row-item">
            <div style="display:flex;align-items:center;gap:10px">
              <input type="checkbox" style="width:auto" ${n.done ? "checked" : ""} data-chk="${i}" />
              ${n.photo ? `<img class="thumb" src="${n.photo}" alt="" />` : ""}
              <span style="${n.done ? "text-decoration:line-through;opacity:0.6" : ""}">${n.text}</span>
            </div>
            <button type="button" class="btn-danger" data-del="${i}">Delete</button>
          </div>
        `).join("")}
      </div>
    `;
    document.getElementById("noteForm").onsubmit = async (e) => {
      e.preventDefault();
      const file = document.getElementById("notePhoto").files[0];
      const photo = file ? await AppFolders.core.compressImage(file) : "";
      items.unshift({ text: document.getElementById("noteText").value.trim(), photo, done: false });
      this.save(items); this.render(container);
    };
    container.querySelectorAll("[data-chk]").forEach(chk => chk.onchange = () => { items[Number(chk.dataset.chk)].done = chk.checked; this.save(items); this.render(container); });
    container.querySelectorAll("[data-del]").forEach(btn => btn.onclick = () => { items.splice(Number(btn.dataset.del), 1); this.save(items); this.render(container); });
  }
};
