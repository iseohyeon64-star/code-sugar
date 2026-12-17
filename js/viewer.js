/* 3D 뷰어: 모델 불러오기, 조명, 받침대, 카메라. 보통은 고칠 필요가 없습니다. */
window.createViewer = function ({ canvas, ghost, onTurn, onLayout }) {
  const T = window.THREE;
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.autoClear = false;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;

  const scene = new T.Scene();
  const HEIGHT = 2;                        // 모든 모델을 같은 키로 맞춥니다
  /* view: 화면에 그리는 고정 카메라. camera: 드래그 각도와 확대 정도만 기억하는 보이지 않는 카메라.
     받침대와 배경은 가만히 있고 캐릭터만 돌아가고 커지도록 둘을 나눴습니다 */
  const stage = new T.Scene();
  const view = new T.PerspectiveCamera(25, 1, 0.1, 60);
  const camera = new T.PerspectiveCamera(25, 1, 0.1, 60);
  const target = new T.Vector3(0, 0.985, 0);
  const controls = new T.OrbitControls(camera, canvas);
  controls.target.copy(target);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.08, enablePan: false, rotateSpeed: 0.85, zoomSpeed: 0.8, minPolarAngle: 0.5, maxPolarAngle: 2.5 });

  /* 스튜디오 조명 (금속 표면에 비치는 환경 포함) */
  const studio = new T.Scene();
  const panel = (w, h, d, x, y, z, v) => {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(v, v, v) }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m);
  };
  const room = new T.Mesh(new T.BoxGeometry(20, 20, 20), new T.MeshBasicMaterial({ color: new T.Color(0.42, 0.42, 0.43), side: T.BackSide }));
  studio.add(room);
  panel(8, 5, .1, 0, 8, 3, 4.5); panel(3, 9, .1, -8, 2, 3, 3.2); panel(2, 9, .1, 8, 2, -2, 4); panel(6, 1.2, .1, 2, 3, 9, 1.6);
  const pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(studio, 0.03).texture;
  scene.environmentIntensity = 0.52;
  scene.add(new T.HemisphereLight(0xffffff, 0x9a8c8c, 0.35));
  const key = new T.DirectionalLight(0xfff6ee, 2.0);
  key.position.set(-2.2, 4.6, 3.8); key.target.position.set(0, .8, 0);
  key.castShadow = true; key.shadow.intensity = .5; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.035;
  Object.assign(key.shadow.camera, { left: -1.9, right: 1.9, top: 1.9, bottom: -1.9, near: 1, far: 12 });
  const rim = new T.DirectionalLight(0xffffff, 0.9); rim.position.set(3, 2.6, -3.5);
  scene.add(key, key.target, rim);

  /* 원형 받침대 + 그림자 */
  const R = 1.36, H = 0.05;
  const topMat = new T.MeshBasicMaterial({ toneMapped: false });
  const sideMat = new T.MeshBasicMaterial({ toneMapped: false });
  const edgeMat = new T.MeshBasicMaterial({ toneMapped: false });
  const disc = new T.Mesh(new T.CylinderGeometry(R, R * .995, H, 160, 1), [sideMat, topMat, sideMat]);
  disc.position.y = -H / 2;
  const edge = new T.Mesh(new T.TorusGeometry(R - .002, .0035, 10, 200), edgeMat); edge.rotation.x = Math.PI / 2;
  const blob = (size, alpha, y, stops) => {
    const c = document.createElement("canvas"); c.width = c.height = 256;
    const g = c.getContext("2d"), r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    stops.forEach(([p, a]) => r.addColorStop(p, `rgba(22,14,18,${a * alpha})`));
    g.fillStyle = r; g.fillRect(0, 0, 256, 256);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    const m = new T.Mesh(new T.PlaneGeometry(size, size), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = y; return m;
  };
  const contact = blob(2.3, .62, .004, [[0, 1], [.3, .75], [.62, .22], [1, 0]]);
  const floor = blob(3.5, .5, -H - .1, [[0, 1], [.6, .7], [.8, .25], [1, 0]]);
  floor.renderOrder = -1;
  contact.position.z = .25;
  stage.add(disc, edge, contact, floor); stage.position.y = .055;
  const pivot = new T.Group(); pivot.position.copy(target); scene.add(pivot);

  /* 파일이 없을 때 쓰는 자동 재질 */
  const LOOKS = {
    uncolored: { color: 0xe9e1d2, roughness: .72, metalness: 0 },
    solid: { color: 0xc2cbd8, roughness: .36, metalness: .62 },
  };
  const derived = (mats, mode) => {
    const make = (m) => new T.MeshStandardMaterial({ ...LOOKS[mode], normalMap: m.normalMap || null, normalScale: m.normalScale ? m.normalScale.clone().multiplyScalar(mode === "solid" ? .6 : 1) : undefined, flatShading: !!m.flatShading, side: m.side });
    return Array.isArray(mats) ? mats.map(make) : make(mats);
  };

  /* GLB 불러오기: 한 번 받은 파일은 다시 받지 않습니다 */
  const draco = new T.DRACOLoader().setDecoderPath("js/vendor/draco/");
  const loader = new T.GLTFLoader().setDRACOLoader(draco).setMeshoptDecoder(T.MeshoptDecoder);
  // 텍스처를 <img> 방식으로 읽어, 보안 설정이 엄격한 사이트에 올려도 색이 나오게 합니다
  loader.register((parser) => { parser.textureLoader = new T.TextureLoader(parser.options.manager); return { name: "IMG_TEXTURES" }; });
  const files = new Map();
  const load = (url, onProgress) => {
    if (!url) return Promise.resolve(null);
    let item = files.get(url);
    if (!item) {
      item = { listeners: new Set() };
      item.promise = fetchModel(url, (p) => item.listeners.forEach((f) => f(p)));
      item.promise.catch(() => files.delete(url));      // 실패하면 다음에 다시 시도
      files.set(url, item);
    }
    if (onProgress) item.listeners.add(onProgress);
    return item.promise;
  };
  async function fetchModel(url, progress) {
    const res = await fetch(url);
    if (res.status === 404 || res.status === 403) return null;          // 파일 없음 = 준비 중
    if (!res.ok) throw new Error("HTTP " + res.status);
    const total = +res.headers.get("content-length") || 0, zipped = res.headers.get("content-encoding");
    let buffer;
    if (res.body && res.body.getReader) {
      const reader = res.body.getReader(), parts = []; let got = 0;
      for (;;) {
        const { done, value } = await reader.read(); if (done) break;
        parts.push(value); got += value.length;
        progress({ got, ratio: total && !zipped ? Math.min(got / total, 1) : null });
      }
      buffer = await new Blob(parts).arrayBuffer();
    } else buffer = await res.arrayBuffer();
    const head = new TextDecoder().decode(buffer.slice(0, 15));
    if (!head.startsWith("glTF")) {
      if (/^\s*</.test(head)) return null;                              // 일부 서버는 404 대신 HTML 을 줍니다
      throw new Error("GLB 형식이 아닙니다");
    }
    const gltf = await loader.parseAsync(buffer, "");
    gltf.scene.traverse((o) => {
      if (!o.isMesh) return;
      o.geometry.deleteAttribute("tangent");      // 일부 3D 툴이 잘못된 탄젠트를 내보내 모델이 까맣게 나오는 것을 막습니다
      o.castShadow = o.receiveShadow = true; o.userData.original = o.material;
    });
    return gltf.scene;
  }
  const dress = (root, look) => root.traverse((o) => {
    if (!o.isMesh) return;
    const cache = (o.userData.looks ||= {});
    o.material = look ? (cache[look] ||= derived(o.userData.original, look)) : o.userData.original;
  });
  const place = (root, fit) => {
    if (root.userData.holder) return root.userData.holder;
    const holder = new T.Group(); holder.add(root);
    root.rotation.y += T.MathUtils.degToRad(fit.rotate || 0); holder.updateMatrixWorld(true);
    const box = new T.Box3().setFromObject(root, true), size = box.getSize(new T.Vector3()), mid = box.getCenter(new T.Vector3());
    // 키 2, 폭은 받침대를 넘지 않게
    const k = Math.min(HEIGHT / size.y, (R * 1.9) / Math.max(size.x, size.z)) * (fit.scale || 1);
    root.position.sub(new T.Vector3(mid.x, box.min.y, mid.z));
    holder.userData.k = k; holder.userData.fan = root.getObjectByName("fan_spin"); holder.scale.setScalar(k); holder.position.y = (fit.lift || 0) - .04 - target.y;
    return (root.userData.holder = holder);
  };

  /* 화면 갱신: 움직임이 있을 때만 그려서 배터리를 아낍니다 */
  let base = 6, current = null;
  /* 캐릭터 교체 동작: 나가는 캐릭터는 돌면서 받침대로 쏙 들어가고, 들어오는 캐릭터는 돌면서 톡 튀어나옵니다 */
  let motion = null, tint = null, size = 1;
  const pose = (s, spin) => {
    size = s;
    if (current) { current.scale.setScalar(Math.max(current.userData.k * s, 1e-4)); current.rotation.y = spin; }
    const on = current ? Math.min(Math.max(s, 0), 1) : 0;
    contact.material.opacity = .4 + .6 * on; contact.scale.setScalar(1.25 - .25 * on);
  };
  const play = (time, step) => new Promise((done) => {
    if (motion) motion.done();
    if (reduced.matches) { motion = null; step(1); render(); return done(); }
    motion = { start: performance.now(), time, step, done }; last = motion.start; invalidate();
  });
  let queued = false, goal = null, last = 0;
  const invalidate = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  let lastTurn = null;
  const angle = () => T.MathUtils.radToDeg(Math.atan2(camera.position.x - target.x, camera.position.z - target.z));
  const render = () => {
    pivot.quaternion.copy(view.quaternion).multiply(camera.quaternion.clone().invert());
    pivot.scale.setScalar(base / camera.position.distanceTo(target));
    const turn = Math.round(angle()); if (turn !== lastTurn) { lastTurn = turn; onTurn(turn); }
    renderer.clear(); renderer.render(stage, view);
    renderer.clearDepth(); renderer.render(scene, view);
  };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function frame(now) {
    queued = false;
    const dt = Math.min((now - last) / 1000, .05) || .016; last = now;
    if (goal) {
      const s = new T.Spherical().setFromVector3(camera.position.clone().sub(target)), e = reduced.matches ? 1 : 1 - Math.exp(-dt * 11);
      let left = 0;
      for (const k in goal) {
        let d = goal[k] - s[k];
        if (k === "theta") d = Math.atan2(Math.sin(d), Math.cos(d));      // 항상 가까운 쪽으로 회전
        left += Math.abs(d); s[k] += d * e;
      }
      camera.position.setFromSpherical(s).add(target);
      if (left < .002) goal = null;
      invalidate();
    }
    if (motion) {
      const t = Math.min((now - motion.start) / motion.time, 1);
      motion.step(t);
      if (t === 1) { const end = motion.done; motion = null; end(); }
      invalidate();
    }
    if (tint) {
      const e = reduced.matches ? 1 : 1 - Math.exp(-dt * 7); tint.left -= dt;
      topMat.color.lerp(tint.top, e); sideMat.color.lerp(tint.side, e); edgeMat.color.lerp(tint.edge, e);
      floor.material.opacity += (tint.shadow - floor.material.opacity) * e;
      if (tint.left <= 0) tint = null;
      invalidate();
    }
    /* 모델 안에 fan_spin 이라는 부품이 있으면 계속 돌립니다 */
    const fan = current && current.userData.fan;
    if (fan && !reduced.matches) { fan.rotation.z -= dt * 2.6; invalidate(); }
    controls.update(); render();
  }
  controls.addEventListener("change", invalidate);
  controls.addEventListener("start", () => { goal = null; hideGhost(); });

  const ELEVATION = T.MathUtils.degToRad(-5.2);
  const zoomOf = () => camera.position.distanceTo(target) / base;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    const zoom = resize.ready ? zoomOf() : 1;
    const a = w / h, next = 5.963 * Math.max(1, 1.12 / a);
    renderer.setSize(w, h, false); view.aspect = a; view.updateProjectionMatrix();
    ghost.width = canvas.width; ghost.height = canvas.height; hideGhost();
    if (goal && goal.radius) goal.radius *= next / base;
    base = next; controls.minDistance = base * .45; controls.maxDistance = base * 1.5;
    view.position.setFromSpherical(new T.Spherical(base, Math.PI / 2 - ELEVATION, 0)).add(target); view.lookAt(target);
    if (!resize.ready) { home(); resize.ready = true; }
    else camera.position.sub(target).setLength(base * zoom).add(target);
    view.updateMatrixWorld(); controls.update(); render(); onLayout();
  }
  /* 처음 보여줄 각도. 시점 초기화를 누르면 여기로 돌아옵니다 */
  const homeView = { theta: 0, phi: Math.PI / 2 - ELEVATION, zoom: 1 };
  function home() { camera.position.setFromSpherical(new T.Spherical(base * homeView.zoom, homeView.phi, homeView.theta)).add(target); }

  /* 직전 화면을 잠깐 겹쳐 두고 사라지게 해서 부드럽게 전환 */
  let ghostAnim;
  function hideGhost() { if (ghostAnim) { ghostAnim.cancel(); ghostAnim = null; } ghost.style.visibility = "hidden"; }
  function crossfade(change) {
    if (!resize.ready || reduced.matches) { change(); render(); return; }
    render();
    const g = ghost.getContext("2d"), showing = ghostAnim ? +getComputedStyle(ghost).opacity : 0;
    if (showing < .05) { g.globalCompositeOperation = "copy"; g.drawImage(canvas, 0, 0); }
    ghostAnim && ghostAnim.cancel();
    change(); render();
    ghost.style.visibility = "visible";
    const anim = (ghostAnim = ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 520, easing: "ease-in-out", fill: "forwards" }));
    anim.onfinish = () => { if (ghostAnim === anim) hideGhost(); };
  }

  new ResizeObserver(resize).observe(canvas); resize();
  const nudge = (k, d, lo, hi) => {
    const s = new T.Spherical().setFromVector3(camera.position.clone().sub(target));
    const from = goal && goal[k] !== undefined ? goal[k] : s[k];
    goal = { ...goal, [k]: T.MathUtils.clamp(d(from), lo, hi) }; last = performance.now(); invalidate();
  };
  const zoom = (f) => nudge("radius", (v) => v * f, controls.minDistance, controls.maxDistance);
  canvas.addEventListener("wheel", () => { goal = null; }, { passive: true });
  canvas.addEventListener("keydown", (e) => {
    if (!current) return;
    const act = { ArrowLeft: () => nudge("theta", (v) => v - .3, -1e4, 1e4), ArrowRight: () => nudge("theta", (v) => v + .3, -1e4, 1e4),
      ArrowUp: () => nudge("phi", (v) => v - .15, controls.minPolarAngle, controls.maxPolarAngle), ArrowDown: () => nudge("phi", (v) => v + .15, controls.minPolarAngle, controls.maxPolarAngle),
      "+": () => zoom(1 / 1.12), "=": () => zoom(1 / 1.12), "-": () => zoom(1.12), "0": reset }[e.key];
    if (act) { e.preventDefault(); act(); }
  });
  function face(deg) {
    goal = { ...goal, theta: T.MathUtils.degToRad(deg), phi: Math.PI / 2 - ELEVATION }; last = performance.now(); invalidate();
  }
  function reset() {
    // 여러 바퀴 돌렸어도 가장 가까운 방향으로 돌아옵니다
    goal = { radius: base, phi: homeView.phi, theta: homeView.theta }; last = performance.now(); invalidate();
  }

  return {
    /* 받침대 위 바닥이 화면 아래에서 몇 px 인지, 3D 길이 1 이 몇 px 인지 */
    ground() {
      const at = (y) => (1 - new T.Vector3(0, y, 0).project(view).y) / 2 * canvas.clientHeight, floorY = at(-.04);
      view.updateMatrixWorld(); return { bottom: canvas.clientHeight - floorY, unit: floorY - at(.96) };
    },
    load, face,
    /* 지금 캐릭터를 내보내면서 받침대 색을 새 캐릭터 색으로 바꿉니다 */
    leave(colors, shadow) {
      hideGhost(); goal = null; controls.enabled = false;
      tint = { top: new T.Color(colors.top), side: new T.Color(colors.side), edge: new T.Color(colors.edge), shadow, left: 1.1 };
      const from = size, turn = current ? current.rotation.y : 0;
      invalidate();
      return current && from > .01 ? play(270, (t) => { const e = t * t * t; pose(from * (1 - e), turn + e * 1.5); }) : Promise.resolve();
    },
    /* 새 캐릭터를 정면으로 세웁니다 */
    enter(root, { fit, look, start }) {
      homeView.theta = T.MathUtils.degToRad((start && start.turn) || 0); homeView.phi = Math.PI / 2 - ELEVATION - T.MathUtils.degToRad((start && start.tilt) || 0);
      if (current) pivot.remove(current);
      current = null; home(); controls.update();
      if (root) { dress(root, look); pivot.add((current = place(root, fit || {}))); }
      pose(0, 0); controls.enabled = !!root;
      return root ? play(780, (t) => {
        const p = t - 1, back = 1 + 2.15 * p * p * p + 1.15 * p * p;      // 살짝 커졌다가 제자리로
        pose(back, -1.9 * Math.pow(1 - t, 3));
      }) : Promise.resolve();
    },
    /* 미리 그려 두면 처음 바꿀 때 끊기지 않습니다 */
    warm(root, fit) {
      if (!root || root.userData.holder) return;
      const h = place(root, fit || {}); h.scale.setScalar(1e-4); pivot.add(h); render(); pivot.remove(h); h.scale.setScalar(h.userData.k);
    }, angle, zoomIn: () => zoom(1 / 1.12), zoomOut: () => zoom(1.12), reset,
    /* root 가 null 이면 받침대만 남습니다. look 이 있으면 자동 재질을 입힙니다 */
    show(root, { fit, look, colors, shadow }) {
      crossfade(() => {
        if (current) pivot.remove(current);
        current = null;
        if (root) {
          dress(root, look);
          pivot.add((current = place(root, fit || {})));
        }
        topMat.color.set(colors.top); sideMat.color.set(colors.side); edgeMat.color.set(colors.edge);
        tint = null; if (!motion) pose(1, 0);
        floor.material.opacity = shadow; invalidate();
        controls.enabled = !!root;
      });
    },
  };
};
