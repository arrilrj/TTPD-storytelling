(() => {
  "use strict";

  const body = document.body;
  const isTouch = window.matchMedia("(hover: none)").matches;

  const ENTER_CLASSES = [
    "enter-scale",
    "enter-slide-up",
    "enter-zoom",
    "enter-fade",
    "enter-slide-left",
    "enter-dissolve",
    "enter-snap",
  ];
  const EXIT_CLASSES = [
    "exit-scale",
    "exit-slide-up",
    "exit-zoom",
    "exit-fade",
    "exit-slide-left",
    "exit-dissolve",
    "exit-snap",
  ];
  const LB_CLASSES = [
    "lb-default",
    "lb-none",
    "lb-wide",
    "lb-thin",
    "lb-narrow",
  ];

  const TRANS_MAP = {
    scale: { lb: "lb-default", dur: 1400 },
    "slide-up": { lb: "lb-none", dur: 1200 },
    zoom: { lb: "lb-wide", dur: 1600 },
    fade: { lb: "lb-none", dur: 1000 },
    "slide-left": { lb: "lb-thin", dur: 1300 },
    dissolve: { lb: "lb-narrow", dur: 1800 },
    snap: { lb: "lb-none", dur: 700 },
  };

  /* ── IMAGE LOADING ── */
  function tryLoad(el, urls, i) {
    if (i >= urls.length) return;
    const test = new Image();
    test.onload = () => {
      if (el.classList.contains("fragment-img")) {
        el.style.backgroundImage = `url("${urls[i]}")`;
      } else {
        el.style.backgroundImage = `linear-gradient(160deg, rgba(47,42,36,.35), rgba(38,33,29,.65)), url("${urls[i]}")`;
      }
    };
    test.onerror = () => tryLoad(el, urls, i + 1);
    test.src = urls[i];
  }

  document
    .querySelectorAll("[data-drive-id], [data-fallback]")
    .forEach((el) => {
      const urls = [];
      if (el.dataset.driveId)
        urls.push(
          `https://drive.google.com/thumbnail?id=${el.dataset.driveId}&sz=w1600`,
        );
      if (el.dataset.fallback) urls.push(el.dataset.fallback);
      tryLoad(el, urls, 0);
    });

  /* ── CURSOR ── */
  const cursorDot = document.querySelector(".cursor-dot");
  const cursorHalo = document.querySelector(".cursor-halo");
  if (!isTouch && cursorDot && cursorHalo) {
    let mx = innerWidth / 2,
      my = innerHeight / 2,
      dx = mx,
      dy = my,
      hx = mx,
      hy = my;
    addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
      body.classList.remove("cursor-hidden");
    });
    addEventListener("mouseleave", () => body.classList.add("cursor-hidden"));
    addEventListener("mousedown", () => body.classList.add("cursor-active"));
    addEventListener("mouseup", () => body.classList.remove("cursor-active"));
    (function tick() {
      dx += (mx - dx) * 0.35;
      dy += (my - dy) * 0.35;
      hx += (mx - hx) * 0.12;
      hy += (my - hy) * 0.12;
      cursorDot.style.transform = `translate(${dx}px,${dy}px) translate(-50%,-50%)`;
      cursorHalo.style.transform = `translate(${hx}px,${hy}px) translate(-50%,-50%)`;
      requestAnimationFrame(tick);
    })();
  } else body.classList.add("cursor-hidden");

  /* ── FLASH ── */
  function fireFlash(type) {
    const f = document.querySelector(".flash");
    if (!f) return;
    f.className = "flash";
    void f.offsetWidth;
    f.classList.add(`fire-${type || "white"}`);
  }

  /* ── SCENES ── */
  const scenes = Array.from(document.querySelectorAll(".scene"));
  const dots = Array.from(document.querySelectorAll(".dot"));
  const currentLabel = document.querySelector(".progress-current");
  let current = 0,
    animating = false,
    armedAt = Date.now();

  function isLightScene(s) {
    return s.id === "scene-09";
  }
  function updateProgress() {
    if (currentLabel)
      currentLabel.textContent = scenes[current].dataset.scene.padStart(2, "0");
    dots.forEach((d, i) => {
      d.classList.toggle("active", i === current);
      if (i <= current) d.classList.add("visited");
    });
    body.classList.toggle("on-light", isLightScene(scenes[current]));
  }
  function goTo(index) {
    if (animating || index === current || index < 0 || index >= scenes.length)
      return;
    animating = true;
    const from = scenes[current],
      to = scenes[index];
    const tt = to.dataset.t || "scale",
      ft = to.dataset.flash || "white",
      p = TRANS_MAP[tt] || TRANS_MAP.scale;
    scenes.forEach((s) => {
      ENTER_CLASSES.forEach((c) => s.classList.remove(c));
      EXIT_CLASSES.forEach((c) => s.classList.remove(c));
    });
    LB_CLASSES.forEach((c) => body.classList.remove(c));
    from.classList.remove("active");
    from.classList.add("prev", `exit-${tt}`);
    to.classList.remove("prev");
    to.classList.add(`enter-${tt}`);
    requestAnimationFrame(() => to.classList.add("active"));
    fireFlash(ft);
    body.classList.add("transitioning", p.lb);
    setTimeout(() => {
      body.classList.remove("transitioning");
      LB_CLASSES.forEach((c) => body.classList.remove(c));
    }, p.dur + 200);
    current = index;
    armedAt = Date.now();
    updateProgress();
    setTimeout(() => {
      animating = false;
    }, p.dur + 100);
  }
  function advance() {
    if (current < scenes.length - 1) goTo(current + 1);
  }
  function gateOf(i) {
    return scenes[i].dataset.gate;
  }
  function isArmed() {
    return Date.now() - armedAt > 550;
  }

  scenes[0].classList.add("active");
  updateProgress();
  dots.forEach((d, i) =>
    d.addEventListener("click", () => {
      if (d.classList.contains("visited")) goTo(i);
    }),
  );
  document
    .querySelector(".skip")
    ?.addEventListener("click", () => goTo(scenes.length - 1));

  /* ── wheel gate ── */
  document.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      if (animating || !isArmed()) return;
      if (gateOf(current) === "wheel" && e.deltaY !== 0) advance();
    },
    { passive: false },
  );

  /* ── SCENE 10: wheel-brighten ── */
  let finalBrightness = 0.1;
  const finalScene = document.querySelector(".scene--final");
  const brightenImage = document.querySelector(".brighten-image");
  const ghostFragments = document.querySelector(".ghost-fragments");
  const finalLayers = finalScene
    ? Array.from(finalScene.querySelectorAll(".final-layer[data-threshold]"))
    : [];
  const INIT_B = 0.1;

  function updateFinal(b) {
    if (!brightenImage) return;
    brightenImage.style.filter = `brightness(${b})`;
    if (ghostFragments)
      ghostFragments.style.opacity = String(Math.min(b * 0.2, 0.18));
    if (finalScene) {
      finalScene.classList.toggle("bright", b > 0.4);
      finalScene.classList.toggle("blinding", b > 0.9);
    }
    finalLayers.forEach((l) => {
      if (b >= parseFloat(l.dataset.threshold)) l.classList.add("revealed");
    });
  }
  function resetFinal() {
    finalBrightness = INIT_B;
    if (brightenImage) brightenImage.style.filter = `brightness(${INIT_B})`;
    if (ghostFragments) ghostFragments.style.opacity = "0";
    if (finalScene) finalScene.classList.remove("bright", "blinding");
    finalLayers.forEach((l) => l.classList.remove("revealed"));
  }
  if (brightenImage) brightenImage.style.filter = `brightness(${INIT_B})`;

  document.addEventListener(
    "wheel",
    (e) => {
      if (
        animating ||
        !isArmed() ||
        gateOf(current) !== "wheel-brighten" ||
        scenes[current] !== finalScene
      )
        return;
      e.preventDefault();
      e.stopImmediatePropagation();
      finalBrightness = Math.min(
        finalBrightness + Math.abs(e.deltaY) * 0.0022,
        1.4,
      );
      updateFinal(finalBrightness);
      if (finalBrightness >= 1.2) advance();
    },
    { passive: false, capture: true },
  );

  /* ── touch ── */
  let tsy = null;
  document.addEventListener(
    "touchstart",
    (e) => {
      if (gateOf(current) !== "draw") tsy = e.touches[0].clientY;
    },
    { passive: true },
  );
  document.addEventListener(
    "touchmove",
    (e) => {
      if (gateOf(current) !== "draw") e.preventDefault();
    },
    { passive: false },
  );
  document.addEventListener("touchend", (e) => {
    if (gateOf(current) === "draw" || tsy === null) return;
    const ey = e.changedTouches?.[0]?.clientY ?? tsy,
      dy = tsy - ey;
    tsy = null;
    if (animating || !isArmed()) return;
    const g = gateOf(current);
    if (g === "wheel-brighten" && scenes[current] === finalScene) {
      finalBrightness = Math.min(finalBrightness + 0.14, 1.4);
      updateFinal(finalBrightness);
      if (finalBrightness >= 1.2) advance();
    } else if (g === "wheel" && Math.abs(dy) > 40) advance();
    else if (g === "move") advance();
  });

  /* ── move / keyboard ── */
  document.addEventListener("mousemove", () => {
    if (!animating && isArmed() && gateOf(current) === "move") advance();
  });
  document.addEventListener("keydown", (e) => {
    if (["ArrowDown", "PageDown", " "].includes(e.key)) {
      e.preventDefault();
      if (animating || !isArmed()) return;
      const g = gateOf(current);
      if (g === "wheel" || g === "move") advance();
    }
  });

  /* ── parallax ── */
  const parallaxScene = document.querySelector(".scene--parallax");
  if (parallaxScene && !isTouch) {
    document.addEventListener("mousemove", (e) => {
      if (scenes[current] !== parallaxScene) return;
      const cx = innerWidth / 2,
        cy = innerHeight / 2,
        dx = (e.clientX - cx) / cx,
        dy = (e.clientY - cy) / cy;
      parallaxScene.querySelectorAll("[data-depth]").forEach((l) => {
        const d = parseFloat(l.dataset.depth) || 0.1;
        l.style.transform = `translate3d(${dx * d * -60}px,${dy * d * -60}px,0)`;
      });
    });
  }

  /* ── draw ── */
  const drawScene = document.querySelector(".scene--draw"),
    canvas = document.querySelector(".draw-canvas");
  if (drawScene && canvas) {
    const ctx = canvas.getContext("2d");
    let pts = [],
      drawing = false,
      solved = false;
    function rs() {
      canvas.width = drawScene.clientWidth;
      canvas.height = drawScene.clientHeight;
    }
    rs();
    addEventListener("resize", rs);
    function gp(e) {
      const r = canvas.getBoundingClientRect(),
        p = e.touches ? e.touches[0] : e;
      return { x: p.clientX - r.left, y: p.clientY - r.top };
    }
    function ds() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (pts.length < 2) return;
      ctx.strokeStyle = "rgba(237,235,231,0.6)";
      ctx.lineWidth = 1.5;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.stroke();
    }
    function ec() {
      if (pts.length < 20) return false;
      const s = pts[0],
        e = pts[pts.length - 1];
      const cx = pts.reduce((a, p) => a + p.x, 0) / pts.length,
        cy = pts.reduce((a, p) => a + p.y, 0) / pts.length;
      const rs2 = pts.map((p) => Math.hypot(p.x - cx, p.y - cy)),
        mr = rs2.reduce((a, b) => a + b, 0) / rs2.length;
      if (mr < 40) return false;
      const v = rs2.reduce((s, r) => s + Math.pow(r - mr, 2), 0) / rs2.length;
      if (Math.sqrt(v) / mr >= 0.4) return false;
      let ta = 0;
      for (let i = 1; i < pts.length; i++) {
        let d =
          Math.atan2(pts[i].y - cy, pts[i].x - cx) -
          Math.atan2(pts[i - 1].y - cy, pts[i - 1].x - cx);
        if (d > Math.PI) d -= Math.PI * 2;
        if (d < -Math.PI) d += Math.PI * 2;
        ta += d;
      }
      return (
        Math.hypot(e.x - s.x, e.y - s.y) < mr * 0.9 &&
        Math.abs(ta) > Math.PI * 1.5
      );
    }
    function cd() {
      drawing = false;
      if (solved || scenes[current] !== drawScene) return;
      if (ec()) {
        solved = true;
        drawScene.classList.add("solved");
        setTimeout(() => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          pts = [];
          advance();
        }, 350);
      } else {
        const f = setInterval(() => {
          ctx.fillStyle = "rgba(38,33,29,0.25)";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }, 40);
        setTimeout(() => {
          clearInterval(f);
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          pts = [];
        }, 350);
      }
    }
    canvas.addEventListener("mousedown", (e) => {
      if (solved || scenes[current] !== drawScene) return;
      drawing = true;
      pts = [gp(e)];
    });
    canvas.addEventListener("mousemove", (e) => {
      if (!drawing || solved) return;
      pts.push(gp(e));
      if (pts.length > 400) pts.shift();
      ds();
    });
    addEventListener("mouseup", cd);
    canvas.addEventListener(
      "touchstart",
      (e) => {
        if (solved || scenes[current] !== drawScene) return;
        drawing = true;
        pts = [gp(e)];
      },
      { passive: true },
    );
    canvas.addEventListener(
      "touchmove",
      (e) => {
        if (!drawing || solved) return;
        pts.push(gp(e));
        if (pts.length > 400) pts.shift();
        ds();
      },
      { passive: true },
    );
    canvas.addEventListener("touchend", cd);
    drawScene.resetGate = () => {
      solved = false;
      pts = [];
      drawScene.classList.remove("solved");
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }

  /* ── fragments ── */
  document
    .querySelectorAll(".fragment-card")
    .forEach((c) =>
      c.addEventListener("click", () => c.classList.toggle("open")),
    );

  /* ── hold ── */
  const holdScene = document.querySelector(".scene--hold"),
    holdTarget = document.querySelector(".hold-target"),
    holdRF = document.querySelector(".hold-ring-fill"),
    holdImg = document.querySelector(".hold-image"),
    RL = 452;
  if (holdScene && holdTarget && holdRF) {
    let hs = null,
      hr = null,
      hc = false;
    function hs2(ts) {
      if (!hs) hs = ts;
      const p = Math.min((ts - hs) / 1500, 1);
      holdRF.style.strokeDashoffset = String(RL * (1 - p));
      if (holdImg) holdImg.style.opacity = String(0.22 + p * 0.6);
      if (p >= 1 && !hc) {
        hc = true;
        setTimeout(advance, 300);
        return;
      }
      if (p < 1) hr = requestAnimationFrame(hs2);
    }
    function sh(e) {
      e.preventDefault();
      if (hc || scenes[current] !== holdScene) return;
      hs = null;
      cancelAnimationFrame(hr);
      hr = requestAnimationFrame(hs2);
    }
    function rh() {
      if (hc) return;
      cancelAnimationFrame(hr);
      let c = parseFloat(holdRF.style.strokeDashoffset || RL);
      (function r() {
        c = Math.min(c + 14, RL);
        holdRF.style.strokeDashoffset = String(c);
        if (holdImg)
          holdImg.style.opacity = String(0.22 + Math.max(1 - c / RL, 0) * 0.6);
        if (c < RL) requestAnimationFrame(r);
      })();
    }
    holdTarget.addEventListener("mousedown", sh);
    holdTarget.addEventListener("touchstart", sh, { passive: false });
    ["mouseup", "mouseleave"].forEach((e) =>
      holdTarget.addEventListener(e, rh),
    );
    ["touchend", "touchcancel"].forEach((e) =>
      holdTarget.addEventListener(e, rh),
    );
    holdScene.resetGate = () => {
      hc = false;
      cancelAnimationFrame(hr);
      holdRF.style.strokeDashoffset = String(RL);
      if (holdImg) holdImg.style.opacity = ".22";
    };
  }

  /* ── tilt ── */
  const iScene = document.querySelector(".scene--interactive"),
    tFrame = document.querySelector(".tilt-frame"),
    tImg = document.querySelector(".tilt-image");
  if (iScene && tFrame && tImg) {
    if (!isTouch) {
      tFrame.addEventListener("mousemove", (e) => {
        const r = tFrame.getBoundingClientRect();
        tImg.style.transform = `scale(1.08) translate(${((e.clientX - r.left) / r.width - 0.5) * -18}px,${((e.clientY - r.top) / r.height - 0.5) * -18}px)`;
      });
      tFrame.addEventListener("mouseleave", () => {
        tImg.style.transform = "scale(1) translate(0,0)";
      });
    } else
      tFrame.addEventListener(
        "touchstart",
        () => tFrame.classList.add("touched"),
        { passive: true },
      );
    tFrame.addEventListener("click", () => {
      if (scenes[current] !== iScene || animating) return;
      tFrame.classList.add("touched");
      setTimeout(advance, 450);
    });
    iScene.resetGate = () => tFrame.classList.remove("touched");
  }

  /* ── restart ── */
  document.querySelector(".restart")?.addEventListener("click", () => {
    fireFlash("to-light");
    scenes.forEach((s) => {
      s.classList.remove("active", "prev");
      ENTER_CLASSES.forEach((c) => s.classList.remove(c));
      EXIT_CLASSES.forEach((c) => s.classList.remove(c));
      if (typeof s.resetGate === "function") s.resetGate();
    });
    resetFinal();
    if (tImg) tImg.style.transform = "scale(1) translate(0,0)";
    dots.forEach((d) => d.classList.remove("active", "visited"));
    LB_CLASSES.forEach((c) => body.classList.remove(c));
    current = 0;
    scenes[0].classList.add("active");
    armedAt = Date.now();
    updateProgress();
  });
})();
