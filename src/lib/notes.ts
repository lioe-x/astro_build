type PublicNote = {
  id: string; name: string; text: string; date: string; likes: number; reply: string | null;
};

export function connectNotes(root: HTMLElement) {
  const form = root.querySelector("form")!;
  const field = form.querySelector("textarea")!;
  const submit = form.querySelector("button")!;
  const more = root.querySelector<HTMLButtonElement>("[data-more]")!;
  const list = root.querySelector("ul")!;
  const empty = root.querySelector<HTMLElement>(".campus-empty")!;
  const status = root.querySelector<HTMLElement>("[role=status]")!;
  const count = root.querySelector("[data-count]")!;
  const endpoint = "/api/notes?board=" + encodeURIComponent(root.dataset.storageKey!);
  let page = 0;
  let busy = false;
  const seen = new Set<string>();

  async function request(body?: object, offset = 0) {
    const response = await fetch(endpoint + "&page=" + offset, {
      method: body ? "POST" : "GET",
      headers: body ? { "Content-Type": "application/json" } : {},
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(12000)
    });
    if (!response.ok) throw new Error(String(response.status));
    return response.json();
  }

  function render(note: PublicNote) {
    if (seen.has(note.id)) return;
    seen.add(note.id);
    const li = document.createElement("li");
    const heading = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = note.name;
    const time = document.createElement("time");
    time.dateTime = note.date;
    time.textContent = new Date(note.date).toLocaleString("zh-CN");
    heading.append(name, time);
    const text = document.createElement("p");
    text.textContent = note.text;
    li.append(heading, text);
    if (note.reply) {
      const reply = document.createElement("p");
      reply.className = "campus-notice";
      reply.textContent = "博主回复 · " + note.reply;
      li.append(reply);
    }
    const like = document.createElement("button");
    like.type = "button";
    like.textContent = "♡ " + note.likes;
    like.onclick = async () => {
      like.disabled = true;
      try {
        const result = await request({ liked: note.id });
        like.textContent = "♥ " + (note.likes + (result.status === "added" ? 1 : 0));
      } catch {
        like.disabled = false;
        status.textContent = "点赞失败，请稍后再试。";
      }
    };
    li.append(like);
    list.append(li);
  }

  async function load() {
    if (busy) return;
    busy = true;
    more.disabled = true;
    status.textContent = "正在读取留言…";
    try {
      const data: {notes: PublicNote[]; more: boolean} = await request(undefined, page);
      data.notes.forEach(render);
      page++;
      empty.hidden = seen.size > 0;
      more.hidden = !data.more;
      more.textContent = "加载更多";
      status.textContent = "";
      submit.disabled = false;
    } catch {
      more.hidden = false;
      more.textContent = "重新加载";
      status.textContent = "留言服务暂不可用，请稍后再试。";
    } finally {
      more.disabled = false;
      busy = false;
    }
  }
  more.onclick = load;
  field.oninput = () => { count.textContent = field.value.length + " / 500"; };
  form.onsubmit = async event => {
    event.preventDefault();
    if (submit.disabled || busy) return;
    const name = form.querySelector("input")!.value.trim();
    const text = field.value.trim();
    if (!name || !text) { status.textContent = "请填写昵称和留言。"; return; }
    submit.disabled = true;
    more.disabled = true;
    status.textContent = "正在提交…";
    try {
      await request({ name, text });
      if (field.value.trim() === text) {
        field.value = "";
        count.textContent = "0 / 500";
      }
      status.textContent = "留言已提交，博主审核通过后会公开显示。";
    } catch (error) {
      status.textContent = error instanceof Error && error.message === "429"
        ? "请间隔一分钟再留言，同一内容一天内只需提交一次。"
        : "未能确认提交结果，已保留输入内容。";
    } finally {
      more.disabled = false;
      submit.disabled = false;
    }
  };
  void load();
}
