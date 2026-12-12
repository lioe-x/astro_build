import { connectNotes } from "../lib/notes";
type Note = { id: string; name: string; text: string; date: string };

class CampusFilter extends HTMLElement {
  private initialized = false;
  connectedCallback() {
    if (this.initialized) return;
    this.initialized = true;
    this.addEventListener("click", (event) => {
      const button = (event.target as Element).closest<HTMLButtonElement>("button[data-filter]");
      if (!button) return;
      const category = button.dataset.filter;
      this.querySelectorAll("button[data-filter]").forEach((item) => item.setAttribute("aria-pressed", String(item.getAttribute("data-filter") === category)));
      const animate = window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
      let visible = 0;
      this.querySelectorAll<HTMLElement>("[data-category]").forEach((entry) => {
        entry.hidden = category === "全部" ? entry.dataset.extra === "true" : entry.dataset.category !== category;
        if (entry.hidden) return;
        if (animate && entry.closest("#home-entries")) {
          entry.getAnimations().forEach(animation => animation.cancel());
          entry.animate(
            [{ opacity: 0, transform: "translateY(7px)" }, { opacity: 1, transform: "none" }],
            { duration: 240, delay: Math.min(visible, 5) * 45, easing: "ease-out", fill: "backwards" },
          );
        }
        visible++;
      });
      this.querySelector<HTMLElement>("[data-filter-empty]")!.hidden = visible > 0;
      this.querySelector("[data-filter-status]")!.textContent = `${category}，共 ${visible} 篇手记`;
    });
  }
}

class VisitorNotes extends HTMLElement {
  private notes: Note[] = [];
  private key = "";
  private initialized = false;
  connectedCallback() {
    if (this.initialized) return;
    this.initialized = true;
    if (this.hasAttribute("data-online")) { connectNotes(this); return; }
    this.key = `campus-notes-v1:${this.dataset.storageKey}`;
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(this.key) || "[]");
      if (Array.isArray(saved)) this.notes = saved.filter((note): note is Note => !!note && typeof note.id === "string" && typeof note.name === "string" && typeof note.text === "string" && typeof note.date === "string").slice(0, 50);
    } catch { this.status("本机记录暂时无法读取，你仍可试着保存新留言。"); }
    this.render();
    const form = this.querySelector("form")!;
    const text = form.elements.namedItem("message") as HTMLTextAreaElement;
    text.addEventListener("input", () => { this.querySelector("[data-count]")!.textContent = `${text.value.length} / 500`; });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = (form.elements.namedItem("nickname") as HTMLInputElement).value.trim();
      const message = text.value.trim();
      if (!name || !message) { this.status("请填写昵称和留言内容，空格不算内容哦。"); return; }
      if (name.length > 24 || message.length > 500) { this.status("昵称最多 24 字，留言最多 500 字。"); return; }
      if (this.notes.length >= 50) { this.status("本机已保存 50 条留言，请先删除一些旧记录。"); return; }
      const next = [{ id: crypto.randomUUID(), name, text: message, date: new Date().toISOString() }, ...this.notes];
      if (this.save(next)) {
        form.reset();
        this.querySelector("[data-count]")!.textContent = "0 / 500";
        this.status("已保存在当前浏览器。博主及其他访客不会收到这条留言。");
      }
    });
    this.querySelector("ul")!.addEventListener("click", (event) => {
      const button = (event.target as Element).closest<HTMLButtonElement>("button[data-remove]");
      if (button && this.save(this.notes.filter((note) => note.id !== button.dataset.remove))) {
        this.status("已删除这条本机留言。");
        (this.querySelector("[name=nickname]") as HTMLInputElement)?.focus();
      }
    });
  }
  private status(message: string) { this.querySelector("[role=status]")!.textContent = message; }
  private save(notes: Note[]) {
    try { localStorage.setItem(this.key, JSON.stringify(notes)); }
    catch { this.status("浏览器未允许保存，内容还在输入框中。请允许网站存储后再试。"); return false; }
    this.notes = notes;
    this.render();
    return true;
  }
  private render() {
    const list = this.querySelector("ul")!;
    list.replaceChildren();
    for (const note of this.notes) {
      const li = document.createElement("li");
      const heading = document.createElement("div");
      const name = document.createElement("strong"); name.textContent = note.name;
      const time = document.createElement("time"); time.dateTime = note.date;
      const date = new Date(note.date);
      time.textContent = Number.isNaN(date.getTime()) ? "本机留言" : date.toLocaleString("zh-CN", { month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" });
      heading.append(name, time);
      const content = document.createElement("p"); content.textContent = note.text;
      const remove = document.createElement("button"); remove.type = "button"; remove.dataset.remove = note.id; remove.textContent = "删除本机留言";
      li.append(heading, content, remove);
      list.append(li);
    }
    this.querySelector<HTMLElement>(".campus-empty")!.hidden = this.notes.length > 0;
  }
}

class CampusGallery extends HTMLElement {
  private initialized = false;
  connectedCallback() {
    if (this.initialized) return;
    this.initialized = true;
    const dialog = this.querySelector("dialog")!;
    let trigger: HTMLButtonElement | null = null;
    this.addEventListener("click", (event) => {
      const button = (event.target as Element).closest<HTMLButtonElement>("[data-photo]");
      if (button) {
        trigger = button;
        const image = dialog.querySelector("img")!;
        image.src = button.dataset.photo!;
        image.alt = button.dataset.caption!;
        dialog.querySelector("p")!.textContent = button.dataset.caption ?? "";
        dialog.showModal();
      }
      if ((event.target as Element).closest("[data-close]") || event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => trigger?.focus());
  }
}

class LocalBookmark extends HTMLElement {
  private initialized = false;
  connectedCallback() {
    if (this.initialized) return;
    this.initialized = true;
    const key = `campus-bookmark-v1:${this.dataset.slug}`;
    const button = this.querySelector("button")!;
    const status = this.querySelector("[role=status]")!;
    let active = false;
    const render = () => { button.setAttribute("aria-pressed", String(active)); button.textContent = active ? "♥ 已收藏在本机" : "♡ 收藏这篇文章"; };
    try { active = localStorage.getItem(key) === "true"; } catch { /* The button reports storage errors on interaction. */ }
    render();
    button.addEventListener("click", () => {
      try { localStorage.setItem(key, String(!active)); }
      catch { status.textContent = "浏览器暂不允许保存收藏，请检查网站存储设置。"; return; }
      active = !active; render(); status.textContent = active ? "收藏已保存在当前浏览器。" : "已取消本机收藏。";
    });
  }
}

for (const [name, component] of [["campus-filter", CampusFilter], ["visitor-notes", VisitorNotes], ["campus-gallery", CampusGallery], ["local-bookmark", LocalBookmark]] as const) {
  if (!customElements.get(name)) customElements.define(name, component);
}
