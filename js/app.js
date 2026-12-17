/* 화면 전체 연결: 캐릭터 선택, 모드 전환, 상태 표시 */
(() => {
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement, viewerEl = $("viewer"), statusEl = $("status");
  const list = window.CHARACTERS;
  let character = list[0], item = null, mode = "color", ticket = 0, viewer = null, shown = null;   // shown: 지금 받침대에 서 있는 캐릭터

  /* 이름: 글자 그림을 현재 글씨 색으로 칠해 보여주고, 실제 글자는 화면 낭독기용으로 남깁니다 */
  const drawName = (el, c) => {
    const t = document.createElement("span"); t.textContent = c.name; el.replaceChildren(t);
    el.classList.toggle("art", !!c.nameArt);
    if (c.nameArt) el.style.setProperty("--art", `url("${new URL(c.nameArt, document.baseURI)}")`);
    el.style.setProperty("--ns", c.nameScale || 1);
  };

  list.forEach((c) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "character"; b.dataset.id = c.id;
    b.innerHTML = '<span class="tile"><img alt="" draggable="false"></span><span class="txt"><b></b><small></small></span>';
    b.style.setProperty("--tile", c.tile); b.style.setProperty("--face", c.faceWidth + "%"); b.style.setProperty("--face-top", c.faceTop + "%");
    b.querySelector("img").src = c.face;
    drawName(b.querySelector("b"), c);
    b.querySelector("small").textContent = c.number;
    b.onclick = () => { if (c !== character || (item && item !== c.items[0])) { character = c; item = null; update(true); } };
    $("characters").append(b);

    const img = new Image();
    Object.assign(img, { src: c.typography.src, alt: "", draggable: false }); img.dataset.id = c.id;
    Object.assign(img.style, { left: c.typography.left + "%", top: c.typography.top + "%", width: c.typography.width + "%" });
    $("typo").append(img);
  });
  const modeButtons = [...document.querySelectorAll("[data-set-mode]")];
  modeButtons.forEach((b) => (b.onclick = () => { if (b.dataset.setMode !== mode) { mode = b.dataset.setMode; update(false); } }));

  /* 턴어라운드 버튼 */
  const viewButtons = () => [...$("views").children];
  const drawViews = (c) => {
    // span: 칸 너비 비율. 가로로 긴 그림은 넓은 칸을 써서 눈으로 볼 때 크기가 비슷해 보이게 합니다
    $("views").style.gridTemplateColumns = c.views.map((v) => `minmax(0, ${v.span || 1}fr)`).join(" ");
    $("views").style.setProperty("--art-h", c.viewHeight || 1);
    $("views").replaceChildren(...c.views.map((v) => {
    const b = document.createElement("button"), i = document.createElement("i");
    b.type = "button"; b.dataset.angle = v.angle; b.setAttribute("aria-label", v.label); b.title = v.label;
    i.style.setProperty("--art", `url("${new URL(v.src, document.baseURI)}")`); i.classList.toggle("color", !!v.color);
    b.onclick = () => viewer && viewer.face(v.angle); b.append(i); return b;
  }));
  };
  const markView = (deg) => viewButtons().forEach((b) => {
    const gap = Math.abs(((deg - b.dataset.angle + 540) % 360 + 360) % 360 - 180);
    b.setAttribute("aria-pressed", !b.disabled && gap < 15);
  });

  /* 장비 보기 버튼 */
  const drawLoadout = (c) => {
    const box = $("loadout"), same = box.dataset.for === c.id;
    box.hidden = !c.items; if (!c.items) { box.dataset.for = ""; return; }
    if (!same) {
      box.dataset.for = c.id;
      const thumb = document.createElement("span"); thumb.className = "slide";
      box.replaceChildren(thumb, ...c.items.map((it) => {
        const b = document.createElement("button"), img = new Image(), t = document.createElement("small");
        b.type = "button"; img.src = it.thumb; img.alt = ""; img.draggable = false; t.textContent = it.label; b.append(img, t);
        b.onclick = () => { if (it !== (item || c.items[0])) { item = it; update(true); } };
        return b;
      }));
    }
    const n = Math.max(c.items.indexOf(item), 0);
    box.style.setProperty("--i", n);
    box.querySelectorAll("button").forEach((b, k) => b.setAttribute("aria-pressed", k === n));
  };
  /* 모델 대신 세우는 그림 */
  const poster = $("poster");
  const showPoster = (p) => {
    poster.classList.toggle("on", !!p); if (!p) return;
    poster.firstElementChild.src = p.src; poster.classList.toggle("float", !!p.float);
    poster.style.setProperty("--h", p.height); poster.style.setProperty("--lift", p.lift || 0);
  };
  const layout = () => {
    if (!viewer) return; const g = viewer.ground();
    viewerEl.style.setProperty("--ground", g.bottom + "px"); viewerEl.style.setProperty("--unit", g.unit + "px");
  };

  const setStatus = (state, text) => {
    statusEl.dataset.state = state; $("statusText").textContent = text;
    viewerEl.classList.toggle("loading", state === "loading");
    viewerEl.classList.toggle("empty", state === "missing" || state === "error");
    viewButtons().forEach((b) => (b.disabled = state !== "ready")); markView(viewer ? viewer.angle() : 0);
    $("viewLabel").textContent = state === "missing" ? "MODEL PREVIEW" : "360° VIEW";
  };
  const colors = () => {
    const s = getComputedStyle(root), v = (n) => s.getPropertyValue(n).trim();
    return { top: v("--disc-top"), edge: v("--disc-edge"), side: v("--disc-side") };
  };

  /* 첫 캐릭터가 뜬 뒤, 한가할 때 나머지 캐릭터를 미리 받아 둡니다 */
  let prepared = false;
  function prepareOthers() {
    if (prepared) return; prepared = true;
    setTimeout(async () => {
      for (const o of list) if (o !== character) {
        const root = await viewer.load(o.models.color).catch(() => null);
        if (root) viewer.warm(root, o.fit);
      }
    }, 1200);
  }

  async function update(changedCharacter) {
    const me = ++ticket, who = character, m = mode;
    const c = item ? { ...who, ...item, id: who.id } : who;      // 장비를 고르면 그 정보로 덮어씁니다
    const key = who.id + "/" + (item && item !== who.items[0] ? item.id : "base");
    root.dataset.character = c.id; root.dataset.mode = m;
    document.querySelectorAll(".character").forEach((b) => b.setAttribute("aria-pressed", b.dataset.id === c.id));
    modeButtons.forEach((b) => b.setAttribute("aria-pressed", b.dataset.setMode === m));
    document.querySelectorAll("#typo img").forEach((i) => i.classList.toggle("on", i.dataset.id === c.id));
    drawLoadout(who);
    if (changedCharacter) {
      drawViews(c); viewButtons().forEach((b) => (b.disabled = true));
      $("charNumber").textContent = c.eyebrow || "CHARACTER / " + c.number;
      drawName($("charName"), c);
      $("charRole").textContent = c.role; $("charDesc").textContent = c.description;
      const info = $("info"); info.classList.remove("swap"); void info.offsetWidth; info.classList.add("swap");
    }
    if (!viewer) return;

    const shadow = m === "color" ? .8 : 1, swap = shown !== key;
    const hadPoster = poster.classList.contains("on");
    if (swap) showPoster(null);
    const gone = swap ? Promise.all([viewer.leave(colors(), shadow), hadPoster && new Promise((r) => setTimeout(r, 240))]) : null;
    if (swap) shown = null;
    /* 캐릭터가 바뀌면 교체 동작, 모드만 바뀌면 각도를 유지한 채 부드럽게 겹쳐 전환 */
    const paint = async (model, look) => {
      if (!swap) return viewer.show(model, { fit: c.fit, look, colors: colors(), shadow });
      await gone; if (me !== ticket) return;
      shown = key; if (!model) showPoster(c.poster); viewerEl.classList.remove("moved"); viewer.enter(model, { fit: c.fit, look, start: c.start });
    };
    if (location.protocol === "file:") { paint(null); return setStatus("error", "3D 모델은 Live Server 로 열어야 보입니다"); }

    const waiting = setTimeout(() => me === ticket && setStatus("loading", "3D 모델 불러오는 중"), 450);
    const progress = (p) => {
      if (me !== ticket || statusEl.dataset.state !== "loading") return;
      $("statusText").textContent = "3D 모델 불러오는 중 " + (p.ratio !== null ? Math.round(p.ratio * 100) + "%" : (p.got / 1048576).toFixed(1) + "MB");
    };
    try {
      let model = await viewer.load(c.models[m], progress), look = null;
      if (!model && m !== "color") { model = await viewer.load(c.models.color, progress); look = m; }
      clearTimeout(waiting);
      await paint(model, look);
      if (me !== ticket) return;
      model ? setStatus("ready", "드래그하여 회전") : setStatus("missing", c.poster ? "임시 그림 · 3D 모델 준비 중" : "3D 모델 준비 중");
      if (model) prepareOthers();
    } catch (err) {
      console.error("[CODE:SUGAR] 모델을 불러오지 못했습니다:", c.models[m], err);
      if (me !== ticket) return;
      paint(null); setStatus("error", "모델을 불러오지 못했습니다. 새로고침해 주세요");
    } finally { clearTimeout(waiting); }
  }

  try {
    viewer = window.createViewer({ canvas: $("scene"), ghost: $("ghost"), onTurn: markView, onLayout: () => layout() });
    layout();
    // 한 번 움직이면 안내 문구를 숨기고, 초기화하면 다시 보여줍니다
    const moved = (on) => viewerEl.classList.toggle("moved", on);
    $("scene").addEventListener("pointerdown", () => moved(true));
    $("scene").addEventListener("wheel", () => moved(true), { passive: true });
    $("zoomIn").onclick = () => { moved(true); viewer.zoomIn(); };
    $("zoomOut").onclick = () => { moved(true); viewer.zoomOut(); };
    $("resetView").onclick = () => { moved(false); viewer.reset(); };
  } catch (err) {
    console.error(err); setStatus("error", "이 브라우저에서는 3D 를 표시할 수 없습니다");
  }
  update(true);
})();
