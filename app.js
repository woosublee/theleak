(function () {
  const { CHECKED, SITE, GROUPS, ITEMS, RANK, REPLACEABLE, STATUS, INCIDENTS, COMBOS, ACTIONS, SCAMS } = window.LEAK_DATA;
  const { sizeOf, serviceOf, exposure, match, combine, byDateDesc, formatDate, formatStamp, found } = window.LEAK_LOGIC;
  const $ = (id) => document.getElementById(id);
  const LEVEL = { some: "일부", enc: "암호화", frag: "번호 일부" };

  const official = (i, [label, href]) => [`${i.name} ${label === "조회" ? "유출 조회" : label}`, href];

  function el(tag, props = {}, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === "class") n.className = v; else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) n.setAttribute(k, v === true ? "" : v);
    }
    n.append(...kids.filter((k) => k != null));
    return n;
  }
  // 24칸 격자에 그린 선 아이콘
  const ICON = {
    rrn: "M3 5.500h18v13H3zM7 10h10M7 14h5",
    idcard: "M3 5.500h18v13H3zM8.500 12a1.800 1.800 0 1 0 0-3.600 1.800 1.800 0 0 0 0 3.600zM5.800 15.600c.6-1.400 4.800-1.400 5.400 0M14.500 10H18M14.500 14H18",
    idno: "M6 3h12v18H6zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM9.500 17h5",
    pw: "M8 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h9v3M17 12v2.500",
    card: "M3 6h18v12H3zM3 10h18M6.500 14.500h3",
    account: "M4 10l8-5 8 5zM6 10v7M10 10v7M14 10v7M18 10v7M4 19.500h16",
    door: "M6 21V3h12v18M3.500 21h17M14.500 11.500v1.500",
    sim: "M6.500 3H14l3.500 3.500V21h-11zM9.500 11.500h5v5.500h-5z",
    ci: "M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1",
    pccc: "M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8",
    income: "M4 6l3.500 12L12 7l4.500 11L20 6M3 11h18",
    health: "M12 20s-8-4.700-8-10.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8 2.500C20 15.300 12 20 12 20z",
    profile: "M12 7.500a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400zM6.500 11h11M12 11v4.500M12 15.500L9 21M12 15.500l3 5.500",
    birth: "M4 6h16v14H4zM4 10.500h16M8.500 3.500v4M15.500 3.500v4",
    addr: "M4 11l8-7 8 7M6 9.500V20h12V9.500",
    phone: "M7.500 2.500h9v19h-9zM11 18h2",
    email: "M3 6h18v12H3zM3 7l9 6.500L21 7",
    name: "M12 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM5 20c0-7 14-7 14 0",
    id: "M15.500 12a3.500 3.500 0 1 1-7 0 3.500 3.500 0 0 1 7 0zM15.500 8.500V13c0 3 4.500 2.500 4.500-1a8 8 0 1 0-3.500 6.600",
    car: "M4 16v-4l2-5h12l2 5v4zM4 12h16M6.500 16v2.500M17.500 16v2.500",
    school: "M2.500 9.500L12 5l9.500 4.500L12 14zM6.500 11.500V17c3 2.500 8 2.500 11 0v-5.500",
    orders: "M5 8h14l-1 12H6zM9 8V7a3 3 0 0 1 6 0v1",
  };
  ICON.di = ICON.ci;
  function icon(key) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), path = document.createElementNS(svg.namespaceURI, "path");
    svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("aria-hidden", "true"); path.setAttribute("d", ICON[key]);
    svg.append(path);
    return svg;
  }
  const ext = (label, href, cls = "link") => el("a", { href, class: cls, target: "_blank", rel: "noopener noreferrer" }, ...[label].flat());
  const noLogo = new Set(INCIDENTS.filter((i) => i.logo === false).map(serviceOf));
  // 이름이 바로 옆에 있으므로 로고는 읽어주지 않는다.
  const logo = (i) => noLogo.has(serviceOf(i)) ? el("span", { class: "logo none" })
    : el("img", { class: "logo", src: `icons/${serviceOf(i)}.png`, alt: "", width: 40, height: 40, loading: "lazy", decoding: "async" });

  // 저장이 막힌 브라우저에서도 화면은 동작해야 한다.
  const load = (key) => { try { const v = JSON.parse(localStorage.getItem(key)); return new Set(Array.isArray(v) ? v : []); } catch { return new Set(); } };
  const save = (key, set) => { try { localStorage.setItem(key, JSON.stringify([...set])); } catch {} };
  const known = new Set(INCIDENTS.map(serviceOf));
  const picked = new Set([...load("leak.picked")].filter((id) => known.has(id)));
  const done = load("leak.done");
  const sorted = [...INCIDENTS].sort(byDateDesc);
  let onlyMine = false, status = "", year = "", shown = GROUPS[0];

  // 같은 서비스의 체크박스가 여러 곳에 있을 수 있어서 data-id로 묶는다.
  const pickBox = (i) => el("input", {
    type: "checkbox", "data-id": i.id,
    onchange: (e) => { e.target.checked ? picked.add(i.id) : picked.delete(i.id); save("leak.picked", picked); render(); },
  });
  const services = INCIDENTS.filter((i) => !i.of);

  function buildPicker() {
    const groups = new Map();
    for (const i of services) groups.set(i.group, [...(groups.get(i.group) || []), i]);
    const tab = (group) => $("groups").append(el("label", {}, el("input", { type: "radio", name: "group", value: group, checked: group === shown, onchange: (e) => { shown = group; e.target.parentElement.scrollIntoView({ block: "nearest", inline: "center" }); $("find").value = ""; search(); } }), el("span", {}, group)));
    tab("전체");
    for (const [group, list] of [...groups].sort((a, b) => GROUPS.indexOf(a[0]) - GROUPS.indexOf(b[0]))) {
      list.sort((a, b) => a.name.localeCompare(b.name, "ko"));
      tab(group);
      $("picker").append(el("fieldset", { "data-group": group }, el("legend", {}, group), el("div", { class: "options" },
        ...list.map((i) => el("label", { "data-for": i.id }, pickBox(i), logo(i), el("span", {}, i.name))))));
    }
  }

  // 자리가 움직이지 않게 숨기지 않고, 더 고를 것이 없으면 누를 수 없게만 한다.
  const inGroup = () => services.filter((i) => shown === "전체" || i.group === shown);
  function showPickAll() {
    $("pick-all").disabled = !!$("find").value.trim() || inGroup().every((i) => picked.has(i.id));
    $("pick-all").setAttribute("aria-label", shown === "전체" ? "모든 서비스 선택" : `${shown} 전체 선택`);
  }

  function search() {
    const q = $("find").value.trim();
    const hit = new Set(INCIDENTS.filter((i) => !q || found(i, q)).map(serviceOf));
    for (const f of document.querySelectorAll("#picker fieldset")) {
      const labels = [...f.querySelectorAll("label")];
      for (const l of labels) l.hidden = !hit.has(l.dataset.for);
      f.hidden = labels.every((l) => l.hidden) || (!q && shown !== "전체" && f.dataset.group !== shown);
    }
    $("groups").hidden = !!q;
    // 여러 분류가 함께 보일 때는 분류 이름을 보여준다.
    $("picker").classList.toggle("searching", !!q || shown === "전체");
    showPickAll();
    $("none").hidden = hit.size > 0;
    $("none-word").textContent = `‘${q}’`;
  }

  let toastTimer;
  function say(t) {
    $("toast").textContent = t; $("toast").classList.add("on");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => $("toast").classList.remove("on"), 3000);
  }

  // 공유하는 것은 사이트 주소뿐이다. 고른 서비스는 주소에 넣지 않는다.
  const shareUrl = () => location.origin + location.pathname;
  const shareText = "사용하거나 가입했던 서비스에서 개인정보가 유출됐는지 더리크에서 확인해보세요.";
  async function copyLink(done) {
    try { await navigator.clipboard.writeText(shareUrl()); say(done); } catch { say(`이 주소를 복사해주세요. ${shareUrl()}`); }
  }

  // 카카오 SDK는 키가 있을 때만, 공유 메뉴를 열면 받는다.
  function loadKakao() {
    if (!SITE.kakao || window.Kakao || document.getElementById("kakao-sdk")) return;
    const s = el("script", { id: "kakao-sdk", src: "https://t1.kakaocdn.net/kakao_js_sdk/2.8.2/kakao.min.js", integrity: "sha384-zt/G7/KfaRQ9dT/QIkS0ujMtzouJqzuSJcXVQu50x0rl/+mD1dc70AeOejVbMD9E", crossorigin: "anonymous" });
    s.addEventListener("load", () => window.Kakao.init(SITE.kakao));
    s.addEventListener("error", () => s.remove());
    document.head.append(s);
  }
  async function shareKakao() {
    if (window.Kakao?.isInitialized()) {
      const link = { mobileWebUrl: shareUrl(), webUrl: shareUrl() };
      return window.Kakao.Share.sendDefault({ objectType: "feed", content: { title: "내 개인정보도 유출됐을까요?", description: shareText, imageUrl: `${shareUrl()}og-square.png`, imageWidth: 800, imageHeight: 800, link }, buttonTitle: "확인해보기" });
    }
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      try { return await navigator.share({ title: document.title, text: shareText, url: shareUrl() }); }
      catch (e) { if (e.name === "AbortError") return; }
    }
    copyLink("링크를 복사했어요. 카카오톡에 붙여넣어 주세요.");
  }

  function toggleShare(open) {
    $("share-menu").hidden = !open;
    $("share").setAttribute("aria-expanded", String(open));
    if (open) loadKakao();
  }
  function pickShare(run) {
    toggleShare(false);
    $("share").focus();
    if (!location.protocol.startsWith("http")) return say("내 컴퓨터에서 연 화면이라 아직 공유할 수 없어요.");
    run();
  }

  function renderSheet(exposed) {
    const keys = RANK.filter((k) => exposed[k]);
    const n = keys.length;
    const part = (kind, title, desc, list) => list.length ? [el("section", { class: kind },
      el("h3", {}, title, " ", el("span", {}, `${list.length}`)),
      el("p", {}, desc),
      el("dl", {}, ...list.map((k) => el("div", { class: "row" },
        el("dt", {}, icon(k), el("span", {}, ITEMS[k])),
        el("dd", {}, ...exposed[k].flatMap((e, x) => [x ? ", " : "", e.name, LEVEL[e.level] ? el("small", {}, ` (${LEVEL[e.level]})`) : ""]))))))] : [];
    $("sheet").replaceChildren(
      ...part("hard", "바꾸기 어려운 정보", "이 정보로 나를 아는 척하는 연락을 조심하세요.", keys.filter((k) => !REPLACEABLE.includes(k))),
      ...part("easy", "바꿀 수 있는 정보", "새로 바꾸거나 다시 발급받으세요.", keys.filter((k) => REPLACEABLE.includes(k))));
    $("paper").hidden = !picked.size;
    $("clear").hidden = !picked.size;
    $("clear").textContent = `${picked.size}개 모두 해제`;
    $("sheet-note").hidden = !n;
    const mine = sorted.filter((i, x, all) => picked.has(serviceOf(i)) && i.notice && all.findIndex((o) => o.notice?.[0][1] === i.notice[0][1]) === x);
    $("official").hidden = !mine.length;
    $("official-list").replaceChildren(...mine.map((i) => { const [text, href] = official(i, i.notice[0]); return el("li", {}, ext([logo(i), text], href)); }));
    const unclearOnly = picked.size > 0 && n === 0;
    $("count").textContent = unclearOnly ? "아직 유출이 확인되지 않았어요" : `${n}가지 정보가 유출됐어요`;
    $("jump").textContent = n ? `유출된 정보 ${n}가지 보기` : "결과 보기";
    showJump();
  }

  function renderRisk(exposed) {
    const list = combine(COMBOS, exposed);
    $("risk-box").hidden = !list.length;
    $("risk-note").hidden = list.every((r) => r.certain);
    $("risk").replaceChildren(...list.map((r) => el("li", {},
      el("h3", {}, r.title),
      el("div", {},
        el("p", {}, r.body),
        el("p", { class: "mix" }, `${r.items.map((i) => ITEMS[i]).join(" + ")} (${r.together.length ? `${r.together.join(", ")}에서 함께 유출` : "여러 곳을 합치면"})`)))));
  }

  function renderTodo(exposed) {
    const list = match(ACTIONS, exposed);
    const scams = match(SCAMS, exposed);
    $("todo-empty").hidden = list.length + scams.length > 0;
    $("todo-box").hidden = !picked.size;
    $("todo").replaceChildren(...list.map((a) => {
      const id = `do-${a.id}`;
      const box = el("input", { type: "checkbox", id, checked: done.has(a.id), onchange: (e) => { e.target.checked ? done.add(a.id) : done.delete(a.id); save("leak.done", done); } });
      return el("li", {}, box, el("div", {},
        el("label", { for: id }, a.title),
        el("p", {}, a.body, ...(a.link ? [" ", ext(...a.link, "link go")] : []))));
    }));
    $("scam").hidden = !scams.length;
    $("scam-list").replaceChildren(...scams.map((s) => el("li", {}, s.text)));
  }

  const yearOf = (i) => i.date.slice(0, 4);
  const years = [...new Set(sorted.map(yearOf))];

  // 민감한 항목부터 세 개만 적는다.
  const brief = (i) => {
    const names = RANK.filter((k) => i.items[k]).map((k) => ITEMS[k] + (i.items[k] === "enc" ? " (암호화)" : ""));
    return names.slice(0, 3).join(", ") + (names.length > 3 ? ` 외 ${names.length - 3}가지` : "");
  };

  // 같은 서비스의 다른 사고는 별칭이 첫 사고에만 있을 수 있어 함께 찾는다.
  const parentOf = (i) => services.find((s) => s.id === serviceOf(i)) || i;

  function renderLog() {
    const openIds = new Set([...document.querySelectorAll("#log details[open]")].map((d) => d.dataset.id));
    const q = $("log-find").value.trim();
    const base = sorted.filter((i) => (!q || found(i, q) || found(parentOf(i), q)) && (!onlyMine || picked.has(serviceOf(i))) && (!year || yearOf(i) === year));
    const list = base.filter((i) => !status || i.status === status);
    for (const b of $("status").children) {
      b.setAttribute("aria-pressed", b.dataset.status === status);
      b.lastChild.textContent = base.filter((i) => i.status === b.dataset.status).length;
    }
    $("status-desc").textContent = status ? STATUS[status].desc : "";
    const row = (i) => el("details", { "data-id": i.id, open: openIds.has(i.id) },
      el("summary", {},
        logo(i),
        el("strong", {}, i.name),
        el("span", { class: "when" }, `${formatDate(i.date)} ${i.dateKind}`),
        el("span", { class: "what" }, brief(i)),
        el("span", { class: `size${sizeOf(i.count) >= 1e6 ? " large" : sizeOf(i.count) ? "" : " unknown"}` }, i.count),
        el("span", { class: `status ${i.status}` }, STATUS[i.status].label)),
      el("div", { class: "body" },
        el("p", {}, i.summary),
        el("dl", {},
          el("dt", {}, "유출 항목"),
          el("dd", {}, ...RANK.filter((k) => i.items[k]).flatMap((k, x) => [x ? ", " : "", el("span", { class: "keep" }, ITEMS[k] + (LEVEL[i.items[k]] ? ` (${LEVEL[i.items[k]]})` : ""))]), Object.keys(i.items).length ? "" : "아직 없어요"),
          ...field("확인 방법", i.check),
          ...(i.notice ? [el("dt", {}, "공식 안내"), el("dd", {}, ...i.notice.flatMap((n, k) => [k ? " " : "", ext(...official(i, n))]))] : []),
          ...(i.ask ? [el("dt", {}, "문의"), el("dd", {}, ...i.ask.flatMap((a, k) => [k ? " " : "", ask(a)]))] : []),
          ...(i.progress ? field("이후 상황", i.progress) : []),
          el("dt", {}, "출처"), el("dd", {}, ...i.sources.flatMap(([n, u], k) => [k ? " " : "", ext(n, u)])))));
    $("log").replaceChildren(...(list.length ? [el("div", { class: "card" }, ...list.map(row))] : []));
    $("log-n").textContent = list.length;
    if (!list.length) $("log").append(el("p", { class: "card empty" }, onlyMine && !picked.size ? "아직 선택한 서비스가 없어요." : "해당하는 사고가 없어요."));
  }
  // 전화번호는 누르면 걸리고, 이메일은 메일 앱으로, 주소는 홈페이지로 간다.
  const ask = (a) => a.startsWith("https:") ? ext("홈페이지", a) : el("a", { href: a.includes("@") ? `mailto:${a}` : `tel:${a.replace(/-/g, "")}`, class: "link" }, a);
  const field = (t, d) => [el("dt", {}, t), el("dd", {}, d)];

  function render() {
    for (const c of document.querySelectorAll("input[data-id]")) c.checked = picked.has(c.dataset.id);
    const exposed = exposure(INCIDENTS, picked);
    showPickAll();
    renderSheet(exposed); renderRisk(exposed); renderTodo(exposed); renderLog();
  }

  // 좁은 화면에서는 목록이 길어 결과가 안 보인다. 결과가 화면 아래에 있을 때만 바로 가는 버튼을 띄운다.
  const showJump = () => { const p = $("paper"); $("jump").classList.toggle("on", !p.hidden && p.getBoundingClientRect().top > innerHeight); };

  // 분류 선택기의 흰 판을 고른 칸으로 옮긴다.
  function slide(seg) {
    const on = seg.querySelector("input:checked")?.parentElement;
    if (!on || !on.offsetWidth) return;
    seg.style.setProperty("--x", `${on.offsetLeft}px`);
    seg.style.setProperty("--w", `${on.offsetWidth}px`);
  }

  buildPicker(); search();
  $("checked").textContent = formatStamp(CHECKED);
  $("checked").setAttribute("datetime", CHECKED);
  $("maker").textContent = `© ${CHECKED.slice(0, 4)} ${SITE.maker}`;
  for (const [id, href] of [["site-github", SITE.github], ["site-mail", SITE.mail && `mailto:${SITE.mail}`]]) {
    if (href) { $(id).href = href; $(id).parentElement.hidden = false; }
  }
  $("find").addEventListener("input", search);
  $("log-find").addEventListener("input", renderLog);
  $("share").addEventListener("click", () => toggleShare($("share-menu").hidden));
  $("share-link").addEventListener("click", () => pickShare(() => copyLink("링크를 복사했어요.")));
  $("share-kakao").addEventListener("click", () => pickShare(shareKakao));
  document.addEventListener("click", (e) => { if (!e.target.closest(".share-box")) toggleShare(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("share-menu").hidden) { toggleShare(false); $("share").focus(); } });
  for (const [k, label] of [["", "전체"], ...years.map((y) => [y, `${y}년`])]) {
    $("year").append(el("label", {}, el("input", { type: "radio", name: "year", value: k, checked: k === year, onchange: () => { year = k; renderLog(); } }), el("span", {}, label)));
  }
  for (const [k, s] of Object.entries(STATUS)) {
    // 한 번 더 누르면 풀린다.
    $("status").append(el("button", { type: "button", "data-status": k, onclick: () => { status = status === k ? "" : k; renderLog(); } }, `${s.label} `, el("b")));
  }
  for (const [k, s] of Object.entries(STATUS)) {
    $("states").append(el("dt", { class: `status ${k}` }, s.label), el("dd", {}, s.desc));
  }
  $("pick-all").addEventListener("click", () => { for (const i of inGroup()) picked.add(i.id); save("leak.picked", picked); render(); });
  // 한 화면 넘게 내려갔을 때만 맨 위로 버튼을 보여준다.
  const showUp = () => $("up").classList.toggle("on", scrollY > innerHeight);
  const onScroll = () => { showUp(); showJump(); };
  addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll); onScroll();
  $("up").addEventListener("click", () => {
    scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    $("home").focus({ preventScroll: true });
  });

  // 이름을 누르면 처음 상태로 새로고침한다. 체크한 내용이 있으면 먼저 물어본다.
  $("home").addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    if (picked.size || done.size) $("restart").showModal(); else restart();
  });
  const restart = () => {
    for (const k of ["leak.picked", "leak.done"]) try { localStorage.removeItem(k); } catch {}
    history.replaceState(null, "", location.pathname + location.search);
    scrollTo({ top: 0, behavior: "instant" });
    location.reload();
  };
  $("restart").addEventListener("close", () => { if ($("restart").returnValue === "yes") restart(); $("restart").returnValue = ""; });
  $("restart").addEventListener("click", (e) => { if (e.target === $("restart")) $("restart").close("no"); });
  $("clear").addEventListener("click", () => { picked.clear(); save("leak.picked", picked); render(); });
  $("mine").addEventListener("change", (e) => { onlyMine = e.target.checked; renderLog(); });
  render();
  for (const seg of document.querySelectorAll(".seg")) {
    slide(seg);
    seg.addEventListener("change", () => slide(seg));
    // 글꼴이 늦게 들어오면 칸 너비가 달라지므로 칸마다 지켜본다.
    const watch = new ResizeObserver(() => slide(seg));
    for (const label of seg.children) watch.observe(label);
    document.fonts.ready.then(() => requestAnimationFrame(() => { slide(seg); requestAnimationFrame(() => seg.classList.add("ready")); }));
  }

  // 방문자 수를 센다. 누른 요소의 id와 클래스가 함께 전송되므로 서비스 이름을 id나 클래스에 넣지 않는다. 파일로 열면 세지 않는다.
  if (SITE.analytics && location.protocol === "https:") {
    document.head.append(el("script", { type: "module", src: "https://static.cloudflareinsights.com/beacon.min.js", "data-cf-beacon": JSON.stringify({ token: SITE.analytics, spa: false }) }));
  }
})();
