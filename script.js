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

