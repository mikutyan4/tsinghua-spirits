// One offscreen WebGL surface for the whole book. The visible canvas belongs
// to the current profile and can be replaced without creating a GL context.
function createViewer(T) {
  const scene = new T.Scene(), pivot = new T.Group();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, .1, 20);
  camera.position.z = 8;
  scene.add(pivot, new T.HemisphereLight(0xfffaff, 0xffe0de, 1.97));
  const key = new T.DirectionalLight(0xffeed0, 2.12);
  const rim = new T.DirectionalLight(0xbbddff, 2.4);
  key.position.set(-4, 6, 5);
  rim.position.set(4, 4, -5);
  scene.add(key, rim);

  const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer, frame, observer, events;

  function hide() {
    cancelAnimationFrame(frame);
    observer?.disconnect();
    events?.abort();
    observer = events = null;
    pivot.clear(); // Geometry and materials are shared by all familiar instances.
  }

  function show(canvas, id, stage, look, special) {
    hide();
    if (!renderer) {
      renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setClearColor(0, 0);
      renderer.outputColorSpace = T.SRGBColorSpace;
    }
    const ctx = canvas.getContext('2d');
    const model = special??createFamiliar(T, id, stage,true,look);

    // Include several poses so hovering feet and moving wings stay in frame.
    const bounds = new T.Box3();
    for (const t of [0, .42, 1.4, 2.64]) {
      model.userData.animate(t);
      bounds.expandByObject(model, true);
    }
    const size = bounds.getSize(new T.Vector3());
    const center = (bounds.max.y + Math.min(0, bounds.min.y)) / 2;
    model.position.y = -center;
    pivot.add(model);
    const reach = Math.hypot(size.x, size.z);
    const pointers = new Map();
    let yaw, tilt, zoom, last = 0, dirty = true;
    function reset() {
      yaw = model.userData.portraitYaw;
      tilt = .14;
      zoom = 1;
      dirty = true;
    }
    reset();

    function resize() {
      const budget = Math.sqrt(2400000/Math.max(1,canvas.clientWidth*canvas.clientHeight));
      const density = Math.min(budget,clamp(window.devicePixelRatio || 1, 1.75, 2.5));
      const w = Math.round(canvas.clientWidth * density);
      const h = Math.round(canvas.clientHeight * density);
      if (!w || !h || canvas.width===w&&canvas.height===h&&renderer.domElement.width===w&&renderer.domElement.height===h) return;
      canvas.width = w;
      canvas.height = h;
      renderer.setSize(w, h, false);
      dirty = true;
    }
    observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    function glow(x, y, rx, ry, color) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(rx, ry);
      const light = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      light.addColorStop(0, color);
      light.addColorStop(1, color.slice(0, 7) + '00');
      ctx.fillStyle = light;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    }
    function render(now) {
      if (!canvas.isConnected) return hide();
      frame = requestAnimationFrame(render);
      if (!dirty && (reduced || now - last < 1000 / 32)) return;
      last = now;
      dirty = false;
      const w = canvas.width, h = canvas.height;
      if (!w || !h) return;
      const t = reduced ? 1 : now / 1000;
      model.userData.animate(t);
      const drift=canvas.id==='lead'&&!pointers.size&&!reduced?.22*Math.sin(t*.83):0;
      pivot.rotation.set(tilt, yaw+drift, 0);
      const aspect = w / h;
      const height = Math.max(bounds.max.y * 1.14 + reach * .038, reach * 1.03 / aspect);
      const scale = h * zoom / height;
      camera.top = height / (2 * zoom);
      camera.right = camera.top * aspect;
      camera.left = -camera.right;
      camera.bottom = -camera.top;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
      ctx.clearRect(0, 0, w, h);
      const ground = h / 2 + center * scale * Math.cos(tilt);
      glow(w / 2, h * .5, h * .83, h * .5, '#b99bfa53');
      if (tilt > -.12) {
        const spread = Math.min(.7, size.x * .43) * scale;
        glow(w / 2, ground, spread * 1.15, spread * (.14 + Math.max(0, tilt) * .57), '#67428c49');
        glow(w / 2, ground, spread * .78, spread * (.08 + Math.max(0, tilt) * .28), '#41266a35');
      }
      // Copy immediately after drawing so the GL back buffer need not persist.
      ctx.drawImage(renderer.domElement, 0, 0);
    }

    canvas.style.touchAction = 'none';
    canvas.style.cursor = 'grab';
    canvas.tabIndex = 0;
    canvas.title = '拖动旋转，滚轮或双指缩放，双击复位';
    if (!canvas.hasAttribute('aria-label')) canvas.setAttribute('aria-label', '精灵模型。方向键旋转，加减键缩放，Home 复位');
    events = new AbortController();
    const on = (name, callback) => canvas.addEventListener(name, callback, {signal: events.signal, passive: false});
    function rotate(dx, dy) {
      yaw += dx;
      tilt = clamp(tilt + dy, -.68, 1.05);
      dirty = true;
    }
    function magnify(ratio) {
      zoom = clamp(zoom * ratio, .64, 2.8);
      dirty = true;
    }
    on('pointerdown', e => {
      if (e.button !== 0 || pointers.size === 2) return;
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, e);
      canvas.style.cursor = 'grabbing';
    });
    on('pointermove', e => {
      const prev = pointers.get(e.pointerId);
      if (!prev) return;
      if (pointers.size === 2) {
        const other = [...pointers.values()].find(p => p !== prev);
        const distance = p => Math.max(5, Math.hypot(p.clientX - other.clientX, p.clientY - other.clientY));
        magnify(distance(e) / distance(prev));
      } else {
        const speed = Math.PI / Math.max(90, canvas.clientHeight);
        rotate((e.clientX - prev.clientX) * speed, (e.clientY - prev.clientY) * speed * .66);
      }
      pointers.set(e.pointerId, e);
    });
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      on(name, e => {
        pointers.delete(e.pointerId);
        if (!pointers.size) canvas.style.cursor = 'grab';
      });
    }
    on('wheel', e => {
      e.preventDefault();
      const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? canvas.clientHeight : 1);
      magnify(Math.exp(-delta * .00185));
    });
    on('dblclick', reset);
    on('keydown', e => {
      switch (e.key) {
        case 'ArrowLeft': rotate(-.21, 0); break;
        case 'ArrowRight': rotate(.21, 0); break;
        case 'ArrowUp': rotate(0, -.12); break;
        case 'ArrowDown': rotate(0, .12); break;
        case '+': case '=': magnify(1.15); break;
        case '-': magnify(1 / 1.15); break;
        case 'Home': reset(); break;
        default: return;
      }
      e.preventDefault();
      e.stopPropagation();
    });
    render(performance.now());
  }

  return { show, hide };
}
