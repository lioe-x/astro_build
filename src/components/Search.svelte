<script lang="ts">
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import Icon from "@iconify/svelte";
import { url } from "@utils/url-utils.ts";
type Entry = { title: string; href: string; text: string };
let index: Promise<Entry[]> | undefined;
let result: Entry[] = [];
let status = "";
let terms: string[] = [];
let request = 0;
let panel: HTMLDivElement;
let mobile: HTMLInputElement;

function close() {
  request++;
  panel.classList.add("float-panel-closed");
}

function togglePanel() {
  if (!panel.classList.contains("float-panel-closed")) return close();
  panel.classList.remove("float-panel-closed");
  mobile.focus();
}

function parts(text: string, terms: string[]) {
  const lower = text.toLowerCase();
  const chunks = [];
  let start = 0;
  for (let i = 0; i < text.length;) {
    const term = terms.find(t => lower.startsWith(t, i));
    if (!term) { i++; continue; }
    chunks.push({ value: text.slice(start, i), match: false });
    start = i + term.length;
    chunks.push({ value: text.slice(i, start), match: true });
    i = start;
  }
  chunks.push({ value: text.slice(start), match: false });
  return chunks;
}

async function search(input: HTMLInputElement, desktop: boolean) {
  const id = ++request;
  const query = input.value.trim();
  terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  result = [];
  status = "";
  if (!query) {
    if (desktop) close();
    return;
  }
  panel.classList.remove("float-panel-closed");
  status = "正在搜索…";
  try {
    index ??= fetch(url("/search.json")).then(response => {
      if (!response.ok) throw Error("Search index unavailable");
      return response.json();
    });
    const entries = await index;
    if (id !== request) return;
    result = entries.flatMap(entry => {
      const title = entry.title.toLowerCase();
      const text = entry.text.toLowerCase();
      if (!terms.every(t => title.includes(t) || text.includes(t))) return [];
      const score = terms.filter(t => title.includes(t)).length;
      const first = Math.min(...terms.map(t => text.indexOf(t)).filter(i => i >= 0));
      const start = Number.isFinite(first) ? Math.max(0, first - 16) : 0;
      return [{ ...entry, score, text: (start ? "…" : "") + entry.text.slice(start, start + 78) + (start + 78 < text.length ? "…" : "") }];
    }).sort((a,b) => b.score - a.score);
    status = result.length ? "" : "没有找到相关内容，试试其他关键词";
  } catch {
    index = undefined;
    if (id === request) status = "搜索暂时不可用，请稍后重试";
  }
}

function handleKey(event: KeyboardEvent) {
  if (event.isComposing) return;
  if (event.key === "Escape") close();
  if (event.key === "Enter" && !panel.classList.contains("float-panel-closed")) {
    panel.querySelector("a")?.click();
  }
}
</script>

<!-- search bar for desktop view -->
<div id="search-bar" class="hidden lg:flex transition-all items-center h-11 mr-2 rounded-lg
      bg-black/[0.04] hover:bg-black/[0.06] focus-within:bg-black/[0.06]
      dark:bg-white/5 dark:hover:bg-white/10 dark:focus-within:bg-white/10
">
    <Icon icon="material-symbols:search" class="absolute text-[1.25rem] pointer-events-none ml-3 transition my-auto text-black/30 dark:text-white/30"></Icon>
    <input placeholder="{i18n(I18nKey.search)}" aria-label="站内搜索" on:input={e => search(e.currentTarget, true)} on:focus={e => search(e.currentTarget, true)} on:keydown={handleKey}
           class="transition-all pl-10 text-sm bg-transparent outline-0
         h-full w-40 active:w-60 focus:w-60 text-black/50 dark:text-white/50"
    >
</div>

<!-- toggle btn for phone/tablet view -->
<button on:click={togglePanel} aria-label="搜索" id="search-switch"
        class="btn-plain scale-animation lg:!hidden rounded-lg w-11 h-11 active:scale-90">
    <Icon icon="material-symbols:search" class="text-[1.25rem]"></Icon>
</button>

<!-- search panel -->
<div bind:this={panel} id="search-panel" class="float-panel float-panel-closed search-panel absolute md:w-[30rem]
top-20 left-4 md:left-[unset] right-4 shadow-2xl rounded-2xl p-2">

    <!-- search bar inside panel for phone/tablet -->
    <div id="search-bar-inside" class="flex relative lg:hidden transition-all items-center h-11 rounded-xl
      bg-black/[0.04] hover:bg-black/[0.06] focus-within:bg-black/[0.06]
      dark:bg-white/5 dark:hover:bg-white/10 dark:focus-within:bg-white/10
  ">
        <Icon icon="material-symbols:search" class="absolute text-[1.25rem] pointer-events-none ml-3 transition my-auto text-black/30 dark:text-white/30"></Icon>
        <input placeholder="搜索文章、标签和页面" aria-label="站内搜索" bind:this={mobile} on:input={e => search(e.currentTarget, false)} on:focus={e => search(e.currentTarget, false)} on:keydown={handleKey}
               class="pl-10 absolute inset-0 text-sm bg-transparent outline-0
               focus:w-60 text-black/50 dark:text-white/50"
        >
    </div>

    <!-- search results -->
    {#if status}<p role="status" class="px-3 py-3 text-sm text-50">{status}</p>{/if}
    {#each result as item}
        <a href={item.href} on:click={close}
           class="transition first-of-type:mt-2 lg:first-of-type:mt-0 group block
       rounded-xl text-lg px-3 py-2 hover:bg-[var(--btn-plain-bg-hover)] active:bg-[var(--btn-plain-bg-active)]">
            <div class="transition text-90 inline-flex font-bold group-hover:text-[var(--primary)]">
                <span>{#each parts(item.title, terms) as part}{#if part.match}<mark>{part.value}</mark>{:else}{part.value}{/if}{/each}</span><Icon icon="fa6-solid:chevron-right" class="transition text-[0.75rem] translate-x-1 my-auto text-[var(--primary)]"></Icon>
            </div>
            <div class="transition text-sm text-50">
                {#each parts(item.text, terms) as part}{#if part.match}<mark>{part.value}</mark>{:else}{part.value}{/if}{/each}
            </div>
        </a>
    {/each}
</div>

<style>
  input:focus {
    outline: 0;
  }
  .search-panel {
    max-height: calc(100vh - 100px);
    overflow-y: auto;
    overflow-wrap: anywhere;
  }
</style>
