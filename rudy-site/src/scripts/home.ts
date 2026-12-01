/**
 * کارگردانی حرکتی صفحه اصلی
 * هر صحنه یک تابع مستقل دارد. حالت‌های دسکتاپ/موبایل/کاهش حرکت با gsap.matchMedia
 * از هم جدا شده‌اند و همه چیز با اسکرول معکوس نیز درست رفتار می‌کند.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin, DrawSVGPlugin);
ScrollTrigger.config({ ignoreMobileResize: true });

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!;
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));
const vw = () => window.innerWidth;
const vh = () => window.innerHeight;
const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Start/stop an infinite loop only while its scene is on screen */
function whileVisible(trigger: Element, anim: gsap.core.Animation) {
  anim.pause();
  return ScrollTrigger.create({ trigger, start: "top bottom", end: "bottom top", onToggle: (s) => (s.isActive ? anim.play() : anim.pause()) });
}

/** Kinetic headline: words rise out of masks */
function wordsIn(sel: string, trigger: string, start = "top 70%") {
  gsap.from($$(`${sel} > span`), {
    yPercent: 115,
    rotate: 4,
    duration: 1.1,
    ease: "expo.out",
    stagger: 0.08,
    scrollTrigger: { trigger, start, toggleActions: "play none none reverse" },
  });
}

/** Eyes follow the pointer */
function eyesFollow(svg: SVGElement | null, eyesSel: string, range = 14) {
  if (!svg) return;
  const eyes = $$(eyesSel, svg);
  const xTo = eyes.map((e) => gsap.quickTo(e, "x", { duration: 0.6, ease: "power3.out" }));
  const yTo = eyes.map((e) => gsap.quickTo(e, "y", { duration: 0.6, ease: "power3.out" }));
  window.addEventListener(
    "pointermove",
    (ev) => {
      const r = svg.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh()) return;
      const dx = gsap.utils.clamp(-1, 1, (ev.clientX - (r.left + r.width / 2)) / (vw() / 2));
      const dy = gsap.utils.clamp(-1, 1, (ev.clientY - (r.top + r.height / 2)) / (vh() / 2));
      xTo.forEach((f) => f(dx * range));
      yTo.forEach((f) => f(dy * range * 0.6));
    },
    { passive: true }
  );
}

function blink(eyes: Element[], min = 2, max = 5) {
  const tl = gsap.timeline({ repeat: -1, repeatRefresh: true });
  tl.to(eyes, { scaleY: 0.1, duration: 0.07, ease: "power2.in", transformOrigin: "50% 60%" })
    .to(eyes, { scaleY: 1, duration: 0.14, ease: "power2.out" })
    .to({}, { duration: () => gsap.utils.random(min, max) });
  return tl;
}

/* =================================================================
   01 — HERO
================================================================= */
function heroIntro() {
  gsap.set(".hp-l", { xPercent: -62, yPercent: 6, rotation: -9 });
  gsap.set(".hp-r", { xPercent: 60, yPercent: -4, rotation: 7 });
  const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
  tl.from(".hero__word", { yPercent: 105, duration: 1.4 }, 0)
    .from(".hero__lw > span", { yPercent: 110, duration: 1.1, stagger: 0.045 }, 0.18)
    .from(".hero__pill", { y: 14, autoAlpha: 0, duration: 0.8 }, 0.1)
    .from(".hero__cta .btn", { y: 18, autoAlpha: 0, duration: 0.8, stagger: 0.08 }, 0.4)
    .from(".hp-main", { y: 160, rotation: 5, autoAlpha: 0, duration: 1.5 }, 0.05)
    .from(".hp-l", { y: 220, rotation: 0, autoAlpha: 0, duration: 1.6 }, 0.18)
    .from(".hp-r", { y: 220, rotation: 0, autoAlpha: 0, duration: 1.6 }, 0.24)
    .from(".hero__rudy", { scale: 0, rotation: -40, duration: 1.2, ease: "back.out(1.7)" }, 0.7)
    .from(".hero__bgbow", { rotation: -14, scale: 0.86, autoAlpha: 0, duration: 2.2 }, 0);

  // pointer parallax on the phone cluster
  const stage = $(".hero__phones");
  const px = gsap.quickTo(stage, "x", { duration: 1, ease: "power3.out" });
  const py = gsap.quickTo(stage, "y", { duration: 1, ease: "power3.out" });
  const bgx = gsap.quickTo(".hero__bgbow", "x", { duration: 1.4, ease: "power3.out" });
  $(".hero").addEventListener("pointermove", (e) => {
    const nx = e.clientX / vw() - 0.5;
    const ny = e.clientY / vh() - 0.5;
    px(nx * -18);
    py(ny * -12);
    bgx(nx * 30);
  });
  eyesFollow($(".hero__rudy") as unknown as SVGElement, ".r-eye", 16);
  const browUp = gsap.timeline({ paused: true }).to(".hero__rudy .r-brow-r", { y: -40, rotation: -6, duration: 0.3, ease: "back.out(3)", transformOrigin: "50% 50%" });
  $(".hero__rudy").addEventListener("pointerenter", () => browUp.play());
  $(".hero__rudy").addEventListener("pointerleave", () => browUp.reverse());
}

function heroScroll(desktop: boolean) {
  const pin = $(".hero__pin");
  const stage = $(".hero__stage");
  const main = $(".hp-main");

  const centre = () => {
    const p = pin.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    return { x: s.left - p.left + s.width / 2, y: s.top - p.top + s.height / 2 };
  };
  const dx = () => pin.offsetWidth / 2 - centre().x;
  const dy = () => pin.offsetHeight / 2 - centre().y;
  const scale = () => (pin.offsetHeight * (desktop ? 0.8 : 0.66)) / main.offsetHeight;
  const phoneClip = () => {
    const s = scale();
    const w = main.offsetWidth * s;
    const h = main.offsetHeight * s;
    const t = (pin.offsetHeight - h) / 2;
    const l = (pin.offsetWidth - w) / 2;
    return `inset(${t}px ${l}px ${t}px ${l}px round ${w * 0.15}px)`;
  };

  const spread = desktop
    ? [
        [-0.33, -0.27, -5],
        [0.31, -0.2, 4],
        [-0.35, 0.13, 3],
        [0.33, 0.22, -4],
        [-0.2, 0.34, 2],
        [0.24, -0.38, -3],
      ]
    : [
        [-0.22, -0.34, -4],
        [0.18, -0.25, 3],
        [-0.2, 0.3, 3],
        [0.2, 0.37, -3],
        [0.16, -0.42, 2],
        [-0.12, 0.42, -2],
      ];

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: ".hero",
      start: "top top",
      end: desktop ? "+=170%" : "+=130%",
      pin,
      scrub: 0.8,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const nav = document.querySelector<HTMLElement>("[data-nav]");
        if (nav) nav.dataset.theme = self.progress > 0.9 ? "dark" : "light";
      },
    },
  });

  tl.to(".hero__cue", { autoAlpha: 0, duration: 0.05 }, 0)
    .to(".hero__copy", { y: -140, autoAlpha: 0, duration: 0.3, ease: "power2.in" }, 0)
    .to(".hero__bgbow", { rotation: 30, scale: 1.25, autoAlpha: 0, duration: 0.5 }, 0)
    .to(".hp-l", { xPercent: -170, yPercent: 40, rotation: -26, autoAlpha: 0, duration: 0.42, ease: "power2.in" }, 0.02)
    .to(".hp-r", { xPercent: 170, yPercent: -30, rotation: 24, autoAlpha: 0, duration: 0.42, ease: "power2.in" }, 0.02)
    .to(".hero__rudy", { y: 320, rotation: 24, duration: 0.35, ease: "power2.in" }, 0.04)
    .to(main, { x: dx, y: dy, scale, duration: 0.42, ease: "power2.inOut" }, 0.06);

  $$(".frag").forEach((f, i) => {
    const [fx, fy, r] = spread[i] ?? [0, 0, 0];
    tl.fromTo(
      f,
      { x: dx, y: dy, scale: 0.35, rotation: 0, autoAlpha: 0 },
      { x: () => dx() + fx * pin.offsetWidth, y: () => dy() + fy * pin.offsetHeight, scale: 1, rotation: r, autoAlpha: 1, duration: 0.26, ease: "power3.out", immediateRender: false },
      0.34 + i * 0.035
    ).to(f, { x: dx, y: dy, scale: 0.25, rotation: 0, autoAlpha: 0, duration: 0.2, ease: "power3.in" }, 0.7 + i * 0.012);
  });

  tl.set(".hero__curtain", { visibility: "visible" }, 0.84)
    .fromTo(
      ".hero__curtain",
      { clipPath: phoneClip, backgroundColor: "#000" },
      { clipPath: "inset(0px 0px 0px 0px round 0px)", backgroundColor: "#141414", duration: 0.16, ease: "power2.inOut", immediateRender: false },
      0.84
    );
  return tl;
}

/* =================================================================
   02 — ACCESS
================================================================= */
function access(desktop: boolean) {
  const svg = $<SVGSVGElement>(desktop ? ".acc-stage--d" : ".acc-stage--m");
  const S = (s: string) => $$<SVGElement>(s, svg);
  const wx = Number(svg.dataset.wingX);
  const wy = Number(svg.dataset.wingY);
  const bowG = $<SVGGElement>(".acc-bow", svg);
  const scale = Number(/scale\(([\d.]+)\)/.exec(bowG.getAttribute("transform") ?? "")?.[1] ?? 1);
  const inner = $(".acc-bow__inner", svg);
  const knotOrigin = "389px 422px";
  const routes = S(".acc-route");
  const up = $(".acc-route--up", svg);
  const mid = $(".acc-route--mid", svg);
  const down = $(".acc-route--down", svg);
  const packets = S(".acc-packet");

  gsap.set(routes, { drawSVG: "0%" });
  gsap.set(S(".acc-nodes circle"), { scale: 0, transformOrigin: "50% 50%" });
  gsap.set(S(".acc-label"), { autoAlpha: 0 });
  gsap.set(S(".acc-dev"), { autoAlpha: 0, scale: 0.85, transformOrigin: "50% 50%" });
  gsap.set(S(".acc-grid line"), { drawSVG: "0%" });

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: ".access", start: "top top", end: desktop ? "+=300%" : "+=240%", pin: ".access__pin", scrub: 0.9 },
  });

  // on small screens the copy steps aside so the stage can use the whole viewport
  if (!desktop) {
    tl.to(".access__copy", { autoAlpha: 0, y: -40, duration: 0.06, ease: "power2.in" }, 0.02).to(".access__copy", { autoAlpha: 1, y: 0, duration: 0.06 }, 0.9);
  }

  // 1. bow arrives in the centre
  tl.fromTo(inner, { scale: 0.15, rotation: -40, autoAlpha: 0, transformOrigin: knotOrigin }, { scale: 1, rotation: 0, autoAlpha: 1, duration: 0.12, ease: "back.out(1.4)" }, 0)
    .from(S(".acc-bow__line"), { scale: 0, autoAlpha: 0, transformOrigin: "0% 100%", stagger: 0.015, duration: 0.05, ease: "back.out(3)" }, 0.08)
    .to(S(".acc-grid line"), { drawSVG: "100%", duration: 0.2, stagger: 0.02 }, 0.02);

  // 2. the bow comes apart
  tl.set(S(".acc-bow__full"), { autoAlpha: 0 }, 0.17)
    .set(S(".acc-wing, .acc-knot"), { autoAlpha: 1 }, 0.17)
    .to($(".acc-wing-l", svg), { x: -wx / scale, y: -wy / scale, rotation: -16, opacity: 0.4, transformOrigin: "100% 50%", duration: 0.12, ease: "power3.inOut" }, 0.17)
    .to($(".acc-wing-r", svg), { x: wx / scale, y: wy / scale, rotation: 16, opacity: 0.4, transformOrigin: "0% 50%", duration: 0.12, ease: "power3.inOut" }, 0.17)
    .to($(".acc-knot", svg), { scale: 1.3, transformOrigin: knotOrigin, duration: 0.12, ease: "power3.inOut" }, 0.17)
    .to(S(".acc-bow__line"), { y: -180, autoAlpha: 0, stagger: 0.01, duration: 0.08, ease: "power2.in" }, 0.17);

  // 3. geometric routes between two devices
  tl.to(S(".acc-dev"), { autoAlpha: 1, scale: 1, duration: 0.08, stagger: 0.03, ease: "power3.out" }, 0.24)
    .to(routes, { drawSVG: "100%", duration: 0.14, stagger: 0.03, ease: "power1.inOut" }, 0.28)
    .to(S(".acc-nodes circle"), { scale: 1, duration: 0.04, stagger: 0.01, ease: "back.out(3)" }, 0.34)
    .to(S(".acc-label"), { autoAlpha: 1, duration: 0.05 }, 0.38);

  // 4. messages travel along the routes (both directions)
  const trips: [SVGElement, number, number][] = [
    [up, 0, 1],
    [down, 1, 0],
    [mid, 0, 1],
    [up, 1, 0],
  ];
  packets.forEach((p, i) => {
    const [path, start, end] = trips[i % trips.length];
    const at = 0.44 + i * 0.07;
    tl.set(p, { autoAlpha: 1 }, at)
      .fromTo(p, { motionPath: { path, align: path, alignOrigin: [0.5, 0.5], start, end: start } }, { motionPath: { path, align: path, alignOrigin: [0.5, 0.5], start, end }, duration: 0.16, ease: "power1.inOut", immediateRender: false }, at)
      .set(p, { autoAlpha: 0 }, at + 0.16);
    const dev = S(`.acc-dev-${end === 1 ? 1 : 0} .acc-dev__row`)[i % 5];
    if (dev) tl.to(dev, { fill: "#ffffff", duration: 0.02 }, at + 0.15).to(dev, { fill: "#5c5c5c", duration: 0.04 }, at + 0.18);
  });
  tl.to($(".acc-knot", svg), { scale: 1.45, duration: 0.03, yoyo: true, repeat: 5, transformOrigin: knotOrigin }, 0.48);

  // 5. back to the bow
  tl.to(routes, { drawSVG: "100% 100%", duration: 0.1, stagger: 0.02 }, 0.76)
    .to(S(".acc-nodes circle"), { scale: 0, duration: 0.04, stagger: 0.005 }, 0.76)
    .to(S(".acc-label"), { autoAlpha: 0, duration: 0.04 }, 0.76)
    .to(S(".acc-dev"), { autoAlpha: 0, scale: 0.85, duration: 0.06 }, 0.8)
    .to(S(".acc-wing"), { x: 0, y: 0, rotation: 0, opacity: 1, duration: 0.1, ease: "power3.inOut" }, 0.8)
    .to($(".acc-knot", svg), { scale: 1, duration: 0.1, ease: "power3.inOut" }, 0.8)
    .to(S(".acc-bow__line"), { y: 0, autoAlpha: 1, stagger: 0.01, duration: 0.06, ease: "back.out(2)" }, 0.86)
    .set(S(".acc-bow__full"), { autoAlpha: 1 }, 0.9)
    .set(S(".acc-wing, .acc-knot"), { autoAlpha: 0 }, 0.9);

  // 6. …and into a real conversation
  tl.to(inner, { scale: 0.4, y: 260, autoAlpha: 0, duration: 0.1, ease: "power2.in" }, 0.9)
    .to(S(".acc-grid line"), { autoAlpha: 0, duration: 0.06 }, 0.9)
    .fromTo(".access__phone", { yPercent: 110, autoAlpha: 1 }, { yPercent: desktop ? 30 : 22, duration: 0.1, ease: "power3.out" }, 0.9);

  wordsIn(".acc-w", ".access", "top 60%");
  gsap.from(".access__body", { y: 30, autoAlpha: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".access", start: "top 50%", toggleActions: "play none none reverse" } });
}

/* =================================================================
   03 — EXPERIENCE (controller works independently of scroll)
================================================================= */
type View = "chats" | "chat" | "inbox" | "profile";
const ORDER: View[] = ["chats", "chat", "inbox", "profile"];

function experienceController() {
  const root = $(".exp");
  const dark = $(".exp__layer--dark", root);
  const hl = $(".exp__hl", root);
  const tap = $(".exp__tap", root);
  const d = (t: number) => (reduce() ? 0 : t);
  let view: View = "chats";
  let isDark = false;
  let loop: gsap.core.Animation | null = null;
  let co: string | null = null;
  let coTl: gsap.core.Timeline | null = null;

  ORDER.forEach((k, i) => gsap.set($$(`.sc-${k}`, root), { x: 0, xPercent: i === 0 ? 0 : 100 }));

  const press = (sel: string, attr: string, val: string) =>
    $$(sel, root).forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute(attr) === val)));

  function setView(v: View) {
    const idx = ORDER.indexOf(v);
    ORDER.forEach((k, i) => {
      gsap.to($$(`.sc-${k}`, root), {
        xPercent: i === idx ? 0 : i < idx ? -30 : 100,
        duration: d(0.75),
        ease: "expo.out",
        overwrite: true,
      });
    });
    view = v;
    press("[data-view-set]", "data-view-set", v);
  }

  function setTheme(on: boolean) {
    gsap.to(dark, { clipPath: on ? "circle(160% at 88% 6%)" : "circle(0% at 88% 6%)", duration: d(1.1), ease: "power3.inOut", overwrite: true });
    isDark = on;
    press("[data-theme-set]", "data-theme-set", on ? "dark" : "light");
  }

  function tapAt(xPct: number, yPct: number, delay = 0) {
    if (reduce()) return;
    gsap.fromTo(tap, { left: `${xPct}%`, top: `${yPct}%`, scale: 0.2, autoAlpha: 0.9 }, { scale: 2.6, autoAlpha: 0, duration: 0.6, ease: "power2.out", delay });
  }

  function stopLoop() {
    loop?.kill();
    loop = null;
    gsap.to(hl, { autoAlpha: 0, duration: d(0.2) });
  }

  function sweep() {
    if (reduce()) return;
    const rows = [16.3, 24.8, 33.3, 41.8, 50.3, 58.8];
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.6 });
    tl.set(hl, { top: `${rows[0]}%`, autoAlpha: 0 }).to(hl, { autoAlpha: 1, duration: 0.25 });
    rows.slice(1).forEach((r) => tl.to(hl, { top: `${r}%`, duration: 0.28, ease: "power2.inOut" }, "+=0.12"));
    tl.to(hl, { top: `${rows[0]}%`, duration: 0.6, ease: "expo.inOut" }, "+=0.2")
      .add(() => tapAt(50, 20.5))
      .to(hl, { autoAlpha: 0, duration: 0.3 }, "+=0.3");
    loop = tl;
  }

  function hideCallout() {
    if (!co) return;
    const el = $(`.co-${co}`, root);
    coTl?.kill();
    gsap.to(el, { autoAlpha: 0, y: -24, duration: d(0.3), ease: "power2.in", overwrite: true });
    co = null;
  }

  function showCallout(name: string | null) {
    if (co === name) return;
    hideCallout();
    if (!name || reduce()) return;
    co = name;
    const el = $(`.co-${name}`, root);
    const mobile = window.innerWidth < 1024;
    const inFrom = mobile ? { y: 50, x: 0 } : { x: 120, y: 0 };
    gsap.set(el, { autoAlpha: 1, y: 0 });
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    coTl = tl;
    if (name === "send") {
      const status = $(".co__status", el);
      const lbl = $$(".co__statuslabel > span", el);
      tl.fromTo($(".co__in", el), { ...inFrom, autoAlpha: 0, scale: 0.9 }, { x: 0, y: 0, autoAlpha: 1, scale: 1, duration: 0.8 })
        .fromTo($(".co__out", el), { ...inFrom, autoAlpha: 0, scale: 0.9 }, { x: 0, y: 0, autoAlpha: 1, scale: 1, duration: 0.8 }, 0.35)
        .fromTo(status, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 0.55)
        .set(lbl, { autoAlpha: 0 }, 0)
        .set(lbl[0], { autoAlpha: 1 }, 0.55)
        .set($$(".tick-clock", el), { autoAlpha: 1 }, 0)
        .set($$(".tick-1, .tick-2", el), { drawSVG: "0%" }, 0)
        .to($$(".tick-clock", el), { autoAlpha: 0, duration: 0.2 }, 1.4)
        .to($(".tick-1", el), { drawSVG: "100%", duration: 0.35, ease: "power2.out" }, 1.45)
        .set(lbl[0], { autoAlpha: 0 }, 1.45)
        .set(lbl[1], { autoAlpha: 1 }, 1.45)
        .to($(".tick-2", el), { drawSVG: "100%", duration: 0.3, ease: "power2.out" }, 2.3)
        .set(lbl[1], { autoAlpha: 0 }, 2.3)
        .set(lbl[2], { autoAlpha: 1 }, 2.3);
    } else if (name === "photo") {
      tl.fromTo($(".co__img", el), { ...inFrom, scale: 0.4, rotation: 6, autoAlpha: 0, clipPath: "inset(30% 30% 30% 30% round 40px)" }, { x: 0, y: 0, scale: 1, rotation: -2, autoAlpha: 1, clipPath: "inset(0% 0% 0% 0% round 18px)", duration: 1.1 });
    } else if (name === "voice") {
      const head = $(".co__playhead", el);
      const bars = $$(".co__wave span", el);
      tl.fromTo($(".co__img", el), { ...inFrom, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: 0.8 })
        .fromTo(bars, { scaleY: 0 }, { scaleY: 1, duration: 0.6, stagger: { each: 0.015, from: "start" } }, 0.2)
        .fromTo(head, { left: "31%" }, { left: "72%", duration: 3, ease: "none", repeat: -1 }, 0.6)
        .to(bars, { scaleY: 0.3, duration: 0.35, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: { each: 0.05, from: "random", repeat: -1, yoyo: true } }, 0.9);
    } else if (name === "reply") {
      const bow = $(".co__reactbow", el);
      tl.fromTo($(".co__img", el), { ...inFrom, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: 0.8 })
        .fromTo($(".co__react", el), { scale: 0, rotation: -40 }, { scale: 1, rotation: 0, duration: 0.7, ease: "back.out(2.6)" }, 0.5)
        .fromTo(bow, { autoAlpha: 0, scale: 0.3, rotation: -30 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.6, ease: "back.out(2)" }, 0.75)
        .fromTo($$(".bow-line", bow), { autoAlpha: 0 }, { autoAlpha: 1, stagger: 0.08, duration: 0.2, repeat: 3, yoyo: true }, 1);
    } else if (name === "profile") {
      tl.fromTo($$(".co__img", el), { ...inFrom, autoAlpha: 0, rotation: 3 }, { x: 0, y: 0, autoAlpha: 1, rotation: 0, duration: 0.9, stagger: 0.15 });
    }
  }

  const steps = $$(".exp__step", root);
  const ids = steps.map((_, i) => i);
  let current = -1;

  function apply(i: number) {
    if (i === current) return;
    current = i;
    steps.forEach((s, j) => s.classList.toggle("is-active", j === i));
    stopLoop();
    const id = ["list", "open", "send", "photo", "voice", "reply", "profile", "theme"][i];
    switch (id) {
      case "list":
        setTheme(false);
        setView("chats");
        showCallout(null);
        sweep();
        break;
      case "open":
        setTheme(false);
        showCallout(null);
        if (view === "chats") {
          tapAt(50, 20.5);
          gsap.delayedCall(d(0.25), () => setView("chat"));
        } else setView("chat");
        break;
      case "send":
      case "photo":
      case "voice":
      case "reply":
        setTheme(false);
        setView("chat");
        showCallout(id);
        break;
      case "profile":
        setTheme(false);
        setView("profile");
        showCallout("profile");
        break;
      case "theme":
        showCallout(null);
        if (view !== "profile") setView("profile");
        setTheme(true);
        break;
    }
    // keep the active chip visible in the mobile strip
    const strip = $(".exp__steps", root);
    if (strip.scrollWidth > strip.clientWidth) {
      const s = steps[i];
      strip.scrollTo({ left: s.offsetLeft - strip.clientWidth / 2 + s.offsetWidth / 2, behavior: reduce() ? "auto" : "smooth" });
    }
  }

  // manual controls (independent from scroll)
  $$("[data-theme-set]", root).forEach((b) => b.addEventListener("click", () => setTheme(b.dataset.themeSet === "dark")));
  $$("[data-view-set]", root).forEach((b) =>
    b.addEventListener("click", () => {
      stopLoop();
      showCallout(null);
      setView(b.dataset.viewSet as View);
    })
  );

  return { apply, count: ids.length, setView, setTheme };
}

function experienceScroll(ctrl: ReturnType<typeof experienceController>, desktop: boolean) {
  const n = ctrl.count;
  const st = ScrollTrigger.create({
    trigger: ".exp",
    start: "top top",
    end: `+=${n * (desktop ? 60 : 55)}%`,
    pin: ".exp__pin",
    onUpdate: (self) => ctrl.apply(Math.min(n - 1, Math.floor(self.progress * n * 0.999))),
    onEnter: () => ctrl.apply(0),
    onLeaveBack: () => ctrl.apply(0),
  });
  $$<HTMLButtonElement>("[data-goto]").forEach((b) => {
    b.onclick = () => {
      const i = Number(b.dataset.goto);
      const y = st.start + ((i + 0.5) / n) * (st.end - st.start);
      window.scrollTo({ top: y, behavior: "smooth" });
    };
  });

  wordsIn(".exp-w", ".exp", "top 65%");
  gsap.from(".exp__phone", { y: 120, rotation: -4, autoAlpha: 0, duration: 1.3, ease: "expo.out", scrollTrigger: { trigger: ".exp", start: "top 60%", toggleActions: "play none none reverse" } });
  gsap.from(".exp__bgbow", { rotation: -30, scale: 0.7, autoAlpha: 0, duration: 1.8, ease: "expo.out", scrollTrigger: { trigger: ".exp", start: "top 60%", toggleActions: "play none none reverse" } });
  gsap.to(".exp__bgbow", { rotation: 40, ease: "none", scrollTrigger: { trigger: ".exp", start: "top top", end: () => `+=${st.end - st.start}`, scrub: true } });
  return st;
}

/* =================================================================
   04 — CALLS
================================================================= */
function calls(desktop: boolean) {
  const frame = $(".calls__frame");
  const bars = $$<SVGRectElement>(".calls__bars rect");
  const timer = $(".calls__timer");
  const base = bars.map((b) => Number(b.dataset.h));

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: ".calls", start: "top top", end: desktop ? "+=240%" : "+=200%", pin: ".calls__pin", scrub: 0.8, invalidateOnRefresh: true },
  });

  const stage = $(".calls__stage");
  const maxH = () => stage.offsetHeight * (desktop ? 0.78 : 0.72);
  const vidW = () => (desktop ? Math.min(900, vw() * 0.6, maxH() / 0.5625) : vw() * 0.86);
  const vidH = () => (desktop ? vidW() * 0.5625 : Math.min(vidW() * 1.2, maxH()));
  const small = () => (desktop ? 220 : 160);

  tl.fromTo(".calls__header", { y: 80, scale: 0.9, autoAlpha: 0 }, { y: 0, scale: 1.15, autoAlpha: 1, duration: 0.1, ease: "power3.out" }, 0)
    .fromTo(".calls__ring", { scale: 0.5, autoAlpha: 0 }, { scale: 1.5, autoAlpha: 1, duration: 0.06 }, 0.1)
    .to(".calls__ring", { scale: 2.2, autoAlpha: 0, duration: 0.06 }, 0.16)
    .fromTo(".calls__ring", { scale: 0.5, autoAlpha: 0 }, { scale: 1.5, autoAlpha: 1, duration: 0.05, immediateRender: false }, 0.2)
    .to(".calls__header", { scale: 0.3, autoAlpha: 0, y: 40, duration: 0.08, ease: "power3.in" }, 0.25)
    .fromTo(frame, { scale: 0 }, { scale: 1, duration: 0.1, ease: "back.out(1.6)" }, 0.3)
    .from(".calls__face", { yPercent: 40, autoAlpha: 0, duration: 0.08, ease: "power3.out" }, 0.34)
    .to(".calls__wave", { autoAlpha: 1, duration: 0.05 }, 0.38)
    .fromTo(".calls__bars", { scaleX: 0.08, transformOrigin: "50% 50%" }, { scaleX: 1, duration: 0.16, ease: "power2.inOut" }, 0.38)
    .to(".calls__meta", { autoAlpha: 1, duration: 0.05 }, 0.42)
    // voice → video
    .fromTo(frame, { width: small, height: small, borderRadius: "50%" }, { width: vidW, height: vidH, borderRadius: 28, duration: 0.18, ease: "power3.inOut", immediateRender: false }, 0.6)
    .to(frame, { backgroundColor: "#e5e5e5", duration: 0.18 }, 0.6)
    .fromTo(".calls__face", { scale: 1 }, { scale: () => Math.min(vidH() * 0.8, vidW() * 0.5) / (small() * 0.72), duration: 0.18, ease: "power3.inOut", immediateRender: false }, 0.6)
    .to(".calls__wave", { scaleY: 0.35, autoAlpha: 0.25, duration: 0.18 }, 0.6)
    .to(".cl-voice", { yPercent: -100, autoAlpha: 0, duration: 0.05 }, 0.68)
    .fromTo(".cl-video", { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.05 }, 0.7)
    .fromTo(".calls__pip", { scale: 0.4, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.08, ease: "back.out(2)" }, 0.76)
    .to({}, { duration: 0.12 });

  // living waveform + timer while visible
  let t0 = 0;
  const tick = (time: number) => {
    if (!t0) t0 = time;
    for (let i = 0; i < bars.length; i++) {
      const s = 0.35 + 0.65 * Math.abs(Math.sin(time * 3.1 + i * 0.42) * Math.cos(time * 1.7 + i * 0.13));
      bars[i].style.transform = `scaleY(${(0.25 + base[i] * s * 1.1).toFixed(3)})`;
    }
    const sec = Math.floor(time - t0);
    timer.textContent = `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
  };
  ScrollTrigger.create({
    trigger: ".calls",
    start: "top bottom",
    end: "bottom top",
    onToggle: (s) => {
      if (s.isActive) {
        t0 = 0;
        gsap.ticker.add(tick);
      } else gsap.ticker.remove(tick);
    },
  });
  wordsIn(".calls-w", ".calls", "top 60%");
}

/* =================================================================
   05 — BETA
================================================================= */
function betaCardBuild(tl: gsap.core.Timeline, at: number, unit: number) {
  const items = $$(".bl");
  const on = (i: number, t: number) => tl.to(items[i], { opacity: 1, duration: unit * 0.3 }, t);
  tl.fromTo(".bcard__bg", { clipPath: "circle(0% at 50% 38%)" }, { clipPath: "circle(150% at 50% 38%)", duration: unit, ease: "power3.inOut" }, at)
    .from(".bcard__avatar", { scale: 0, rotation: -30, duration: unit * 0.8, ease: "back.out(2)" }, at + unit * 0.4)
    .from(".bcard__name", { y: 20, autoAlpha: 0, duration: unit * 0.6 }, at + unit * 0.6);
  on(0, at);
  tl.from(".badge--prem", { scale: 0, autoAlpha: 0, duration: unit * 0.6, ease: "back.out(2.5)" }, at + unit * 1.4);
  on(1, at + unit * 1.4);
  tl.from(".bcard__time", { y: 24, autoAlpha: 0, duration: unit * 0.6 }, at + unit * 2.4)
    .from(".bt-line", { drawSVG: "0%", duration: unit * 1 }, at + unit * 2.7)
    .from(".bt-dot", { scale: 0, transformOrigin: "50% 50%", stagger: unit * 0.3, duration: unit * 0.4, ease: "back.out(3)" }, at + unit * 2.7)
    .from(".bcard__timecap", { autoAlpha: 0, duration: unit * 0.4 }, at + unit * 3.2);
  on(2, at + unit * 2.4);
  tl.from(".badge--early", { scale: 0, autoAlpha: 0, duration: unit * 0.6, ease: "back.out(2.5)" }, at + unit * 3.8)
    .from(".badge--early .bow-line", { scale: 0, transformOrigin: "0% 100%", stagger: unit * 0.1, duration: unit * 0.3 }, at + unit * 4.1)
    .to(".beta__rudy", { rotation: 8, duration: unit * 0.3, yoyo: true, repeat: 1, transformOrigin: "50% 90%" }, at + unit * 3.8);
  on(3, at + unit * 3.8);
  tl.from(".bcard__fb", { y: 20, autoAlpha: 0, duration: unit * 0.6 }, at + unit * 4.8);
  on(4, at + unit * 4.8);
}

function betaDesktop() {
  const stage = $(".beta__stage");
  const names = $(".beta__names");
  const pick = $(".bn--pick");
  const row1 = $(".bn-row-1");
  const fly = $(".beta__fly");
  const slot = $(".bcard__slot");

  const rel = (el: Element) => {
    const s = stage.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height };
  };
  // where the pick will rest (row 1 stops so the pick sits above the card)
  const targetX = () => rel(stage).x + stage.offsetWidth * 0.5;
  const pickStartX = () => names.getBoundingClientRect().left - stage.getBoundingClientRect().left + pick.offsetLeft;
  const rowShift = () => targetX() - pick.offsetWidth / 2 - pickStartX();
  const pickY = () => names.getBoundingClientRect().top - stage.getBoundingClientRect().top + row1.offsetTop + pick.offsetTop;
  const fontPx = () => parseFloat(getComputedStyle(names).fontSize);
  const slotFont = () => parseFloat(getComputedStyle(slot).fontSize);

  gsap.set(".bl", { opacity: 0.28 });
  gsap.set(".bcard__slot", { autoAlpha: 0 });

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: ".beta", start: "top top", end: "+=260%", pin: ".beta__pin", scrub: 0.8, invalidateOnRefresh: true },
  });
  tl.fromTo(".bn-row-0", { x: 0 }, { x: () => -vw() * 0.35, duration: 1 }, 0)
    .fromTo(".bn-row-2", { x: () => -vw() * 0.4 }, { x: 0, duration: 1 }, 0)
    .fromTo(row1, { x: () => rowShift() + vw() * 0.5 }, { x: rowShift, duration: 0.2, ease: "power2.out" }, 0)
    .to(pick, { color: "#000", webkitTextStrokeColor: "#000", duration: 0.04 }, 0.18)
    .fromTo(".bn__box", { scaleX: 0 }, { scaleX: 1, duration: 0.05, ease: "power2.out" }, 0.19)
    .to(".beta__rudy .r-eye", { x: -26, y: -20, duration: 0.05 }, 0.17)
    .to(".beta__rudy .r-brow-r", { y: -46, rotation: -6, transformOrigin: "50% 50%", duration: 0.04, ease: "back.out(3)" }, 0.2)
    // fly the username into the profile
    .set(fly, { visibility: "visible", x: () => targetX() - pick.offsetWidth / 2, y: pickY, fontSize: fontPx, scale: 1 }, 0.27)
    .set(pick, { autoAlpha: 0 }, 0.27)
    .to(fly, { x: () => rel(slot).x, y: () => rel(slot).y, scale: () => slotFont() / fontPx(), duration: 0.12, ease: "power3.inOut" }, 0.27)
    .to(".beta__rudy .r-eye", { x: 0, y: 10, duration: 0.08 }, 0.3)
    .to(".beta__rudy .r-brow-r", { y: 0, rotation: 0, duration: 0.05 }, 0.32)
    .set(fly, { visibility: "hidden" }, 0.4)
    .set(".bcard__slot", { autoAlpha: 1 }, 0.4)
    .to(".bn-row-0, .bn-row-1 .bn:not(.bn--pick), .bn-row-2", { opacity: 0.45, duration: 0.1 }, 0.3);

  betaCardBuild(tl, 0.3, 0.1);
  tl.to({}, { duration: 0.08 });

  wordsIn(".beta-w", ".beta", "top 60%");
}

function betaMobile() {
  gsap.fromTo(".bn-row-0", { x: 0 }, { x: () => -vw() * 0.6, ease: "none", scrollTrigger: { trigger: ".beta__names", start: "top bottom", end: "bottom top", scrub: true } });
  gsap.fromTo(".bn-row-1", { x: () => -vw() * 0.9 }, { x: () => -vw() * 0.2, ease: "none", scrollTrigger: { trigger: ".beta__names", start: "top bottom", end: "bottom top", scrub: true } });
  gsap.fromTo(".bn-row-2", { x: () => -vw() * 0.5 }, { x: 0, ease: "none", scrollTrigger: { trigger: ".beta__names", start: "top bottom", end: "bottom top", scrub: true } });
  gsap.to(".bn--pick", { color: "#000", webkitTextStrokeColor: "#000", scrollTrigger: { trigger: ".beta__names", start: "top 60%", toggleActions: "play none none reverse" } });
  gsap.fromTo(".bn__box", { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: "expo.out", scrollTrigger: { trigger: ".beta__names", start: "top 55%", toggleActions: "play none none reverse" } });
  const tl = gsap.timeline({ defaults: { ease: "expo.out" }, scrollTrigger: { trigger: ".bcard", start: "top 75%", toggleActions: "play none none reverse" } });
  gsap.set(".bl", { opacity: 1 });
  tl.from(".bcard__user", { autoAlpha: 0, y: -30, scale: 1.6, duration: 0.6 }, 0.4);
  betaCardBuild(tl, 0, 0.35);
  gsap.from(".bl", { y: 30, autoAlpha: 0, stagger: 0.08, duration: 0.8, ease: "expo.out", scrollTrigger: { trigger: ".beta__list", start: "top 85%" } });
  wordsIn(".beta-w", ".beta__copy", "top 80%");
}

/* =================================================================
   06 — BOTS
================================================================= */
function bots() {
  const robot = $(".bots__robot");
  gsap.set(".bots__rudy", { yPercent: 110 });
  const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".bots__stage", start: "top 85%", end: "center 45%", scrub: 0.8 } });
  tl.from(".bots__robotwrap", { yPercent: 50, rotation: -22, scale: 0.55, autoAlpha: 0, duration: 0.4, ease: "power3.out" }, 0)
    .from(".bb-start", { x: -50, y: 30, scale: 0.6, autoAlpha: 0, duration: 0.2, ease: "back.out(2)" }, 0.28)
    .from(".bb-msg", { x: 80, y: 40, scale: 0.8, rotation: 5, autoAlpha: 0, duration: 0.25, ease: "power3.out" }, 0.38)
    .from(".bb-inline", { y: 60, scale: 0.85, rotation: -4, autoAlpha: 0, duration: 0.25, ease: "power3.out" }, 0.52)
    .to(".bots__rudy", { yPercent: 30, duration: 0.2, ease: "power3.out" }, 0.72)
    .to(".bots__robot .rb-tilt", { rotation: 7, transformOrigin: "50% 100%", duration: 0.2 }, 0.74);

  // idle: antenna wiggle, bow-lines flicker, blinking
  const idle = gsap.timeline({ repeat: -1, repeatDelay: 1.2 });
  idle
    .to(".bots__robot .rb-antenna", { rotation: 12, svgOrigin: "240 322", duration: 0.35, ease: "sine.inOut" })
    .to(".bots__robot .rb-antenna", { rotation: -9, svgOrigin: "240 322", duration: 0.45, ease: "sine.inOut" })
    .to(".bots__robot .rb-antenna", { rotation: 0, svgOrigin: "240 322", duration: 0.8, ease: "elastic.out(1.2, 0.35)" })
    .fromTo(".bots__robot .rb-line", { autoAlpha: 0, scale: 0.4, transformOrigin: "0% 100%" }, { autoAlpha: 1, scale: 1, stagger: 0.08, duration: 0.35, ease: "back.out(3)" }, 0.2);
  whileVisible(".bots", idle);
  whileVisible(".bots", blink($$(".bots__robot .rb-eye"), 1.6, 4));
  eyesFollow(robot as unknown as SVGElement, ".rb-eye", 22);

  const boing = () =>
    gsap.fromTo(".bots__robot .rb-antenna", { rotation: 26 }, { rotation: 0, svgOrigin: "240 322", duration: 1.2, ease: "elastic.out(1.4, 0.25)", overwrite: "auto" });
  robot.addEventListener("pointerenter", boing);
  robot.addEventListener("click", boing);
  wordsIn(".bots-w", ".bots", "top 70%");
}

/* =================================================================
   07 — ABOUT
================================================================= */
function about() {
  const leds = $$(".about__servers .s-led");
  const tl = gsap.timeline({ repeat: -1 });
  leds.forEach((l, i) => {
    tl.to(l, { opacity: 0.15, duration: 0.08, repeat: 3, yoyo: true, ease: "steps(1)" }, i * 0.45 + gsap.utils.random(0, 0.3));
  });
  tl.to({}, { duration: 1.2 });
  whileVisible(".about", tl);
  gsap.from(".about__servers", { y: 60, autoAlpha: 0, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: ".about", start: "top 70%" } });
  gsap.from(".about__servers .s-slot", { scaleX: 0, transformOrigin: "0% 50%", stagger: 0.08, duration: 0.8, ease: "expo.out", scrollTrigger: { trigger: ".about", start: "top 60%" } });
}

/* =================================================================
   08 — DOWNLOAD (final composition)
================================================================= */
function download(desktop: boolean) {
  const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".dl", start: "top 90%", end: "top 10%", scrub: 0.8 } });
  tl.from(".dl__bow", { scale: 0.55, rotation: -25, autoAlpha: 0, duration: 1 }, 0)
    .from(".dl__p-l", { x: () => (desktop ? -vw() * 0.3 : -vw() * 0.4), rotation: -30, autoAlpha: 0, duration: 1 }, 0)
    .from(".dl__p-r", { x: () => (desktop ? vw() * 0.3 : vw() * 0.4), rotation: 30, autoAlpha: 0, duration: 1 }, 0)
    .from(".dl__rudy svg", { yPercent: 100, duration: 0.5 }, 0.5);
  gsap.to(".dl__bow", { rotation: 8, ease: "none", scrollTrigger: { trigger: ".dl", start: "top top", end: "bottom top", scrub: true } });
  wordsIn(".dl-w", ".dl", "top 60%");
  gsap.from(".dl__cta .btn, .dl__beta", { y: 30, autoAlpha: 0, stagger: 0.1, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".dl__cta", start: "top 92%", toggleActions: "play none none reverse" } });
}

/* =================================================================
   Boot
================================================================= */
const ctrl = experienceController();
const mm = gsap.matchMedia();

mm.add(
  {
    desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
    mobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
    tall: "(min-width: 1024px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)",
    reduce: "(prefers-reduced-motion: reduce)",
  },
  (ctx) => {
    const { desktop, mobile, tall, reduce: rm } = ctx.conditions as Record<string, boolean>;
    if (rm) {
      $$<HTMLButtonElement>("[data-goto]").forEach((b) => (b.onclick = () => ctrl.apply(Number(b.dataset.goto))));
      ctrl.apply(0);
      return;
    }
    heroIntro();
    heroScroll(!!desktop);
    access(!!desktop);
    experienceScroll(ctrl, !!desktop);
    calls(!!desktop);
    if (tall) betaDesktop();
    else betaMobile();
    bots();
    about();
    download(!!desktop);
    void mobile;
  }
);

// refresh after fonts settle so measured layouts are exact
document.fonts?.ready.then(() => ScrollTrigger.refresh());
