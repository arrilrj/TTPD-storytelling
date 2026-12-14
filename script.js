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

