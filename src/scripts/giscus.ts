export class VisitorNotes extends HTMLElement {
  private observer?: MutationObserver;
  private timeout?: number;

  connectedCallback() {
    this.showLocalHistory();
    const host = this.querySelector<HTMLElement>(".giscus");
    if (!host) return;
    host.replaceChildren();
    const status = this.querySelector<HTMLElement>("[role=status]")!;
    status.textContent = "正在加载讨论…";
    const theme = () => document.documentElement.classList.contains("dark") ? "dark" : "light";
    const script = document.createElement("script");
    script.src = "https://giscus.app/client.js";
    script.crossOrigin = "anonymous";
    script.async = true;
    Object.assign(script.dataset, {
      repo: this.dataset.repo, repoId: this.dataset.repoId,
      category: this.dataset.category, categoryId: this.dataset.categoryId,
      mapping: "pathname", strict: "1", reactionsEnabled: "1",
      emitMetadata: "0", inputPosition: "top", theme: theme(), lang: "zh-CN"
    });
    const failed = () => { status.textContent = "讨论加载较慢或暂时不可用，可通过下方链接查看。"; };
    script.onerror = failed;
    this.timeout = window.setTimeout(failed, 15000);
    this.observer = new MutationObserver(() => {
      const frame = host.querySelector("iframe");
      if (!frame) return;
      if (!frame.dataset.bound) {
        frame.dataset.bound = "true";
        frame.addEventListener("load", () => {
          window.clearTimeout(this.timeout);
          status.textContent = "";
        }, {once: true});
      }
      frame.contentWindow?.postMessage({giscus:{setConfig:{theme:theme()}}}, "https://giscus.app");
    });
    this.observer.observe(host, {childList:true, subtree:true});
    this.observer.observe(document.documentElement, {attributes:true, attributeFilter:["class"]});
    host.append(script);
  }

  disconnectedCallback() {
    this.observer?.disconnect();
    window.clearTimeout(this.timeout);
  }

  private showLocalHistory() {
    const details = this.querySelector("details");
    const list = details?.querySelector("ul");
    if (!list || !details) return;
    list.replaceChildren();
    try {
      const saved = JSON.parse(localStorage.getItem("campus-notes-v1:" + this.dataset.storageKey) || "[]");
      if (!Array.isArray(saved)) return;
      for (const note of saved.slice(0,50)) {
        if (typeof note?.text !== "string" || typeof note.name !== "string") continue;
        const li = document.createElement("li");
        const name = document.createElement("strong");
        name.textContent = note.name;
        const body = document.createElement("p");
        body.textContent = note.text;
        li.append(name,body);
        list.append(li);
      }
      details.hidden = !list.childElementCount;
    } catch { /* Local history is optional. */ }
  }
}
