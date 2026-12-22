import { VisitorNotes } from "./giscus";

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
