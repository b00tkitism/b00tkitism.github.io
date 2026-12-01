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

  // idle float of the side phones once the intro has landed
  const float = gsap.timeline({ repeat: -1, yoyo: true, delay: 1.9, defaults: { ease: "sine.inOut", duration: 3.2 } });
  float.to(".hp-l", { y: -16 }, 0).to(".hp-r", { y: 14 }, 0.4);
  whileVisible($(".hero"), float);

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
    return `inset(${t}px ${l}px ${t}px ${l}px round ${w * 0.13}px)`;
  };

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: ".hero",
      start: "top top",
      end: desktop ? "+=170%" : "+=130%",
      pin,
      anticipatePin: 1,
      scrub: 1,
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

  // the phone turns dark as it becomes the next scene
  tl.to(main.querySelector(".hp-dark"), { clipPath: "circle(150% at 88% 6%)", duration: 0.3, ease: "power2.inOut" }, 0.42)
    .to(main, { rotation: 0, duration: 0.3 }, 0.42);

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
    scrollTrigger: { trigger: ".access", start: "top top", end: desktop ? "+=300%" : "+=240%", pin: ".access__pin", anticipatePin: 1, scrub: 1 },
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
type View = "chats" | "chat" | "inbox" | "botprofile" | "profile";
const ORDER: View[] = ["chats", "chat", "inbox", "botprofile", "profile"];
const STEP_VIEW: View[] = ["chats", "chat", "inbox", "botprofile", "profile", "profile"];

function experienceController() {
  const root = $(".exp");
  const darkLayer = $(".exp__layer--dark", root);
  const phone = $(".exp__phone", root);
  const twin = $(".exp__twinwrap", root);
  const panels = $$(".xp", root);
  const dots = $$(".exp__dot", root);
  const fill = $(".exp__railfill", root);
  const d = (t: number) => (reduce() ? 0 : t);
  const n = panels.length;
  let view: View = "chats";
  let current = -1;
  let twinOut = false;

  ORDER.forEach((k, i) =>
    gsap.set($$(`.sc-${k}`, root), { x: 0, xPercent: i === 0 ? 0 : 100, force3D: true })
  );
  if (!reduce()) gsap.set(panels.slice(1), { autoAlpha: 0 });

  const press = (sel: string, attr: string, val: string) =>
    $$(sel, root).forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute(attr) === val)));

  /** app-like push / pop between real screens */
  function setView(v: View) {
    if (v === view) return;
    const from = ORDER.indexOf(view);
    const to = ORDER.indexOf(v);
    const fwd = to > from;
    ORDER.forEach((k, i) => {
      const els = $$(`.sc-${k}`, root);
      const shade = $$(`.sc-${k} .sc__shade`, root);
      const x = i === to ? 0 : i < to ? -30 : 100;
      gsap.to(els, { xPercent: x, duration: d(0.95), ease: "expo.inOut", overwrite: true });
      gsap.to(shade, { opacity: i < to ? 0.45 : 0, duration: d(0.95), ease: "expo.inOut", overwrite: true });
    });
    if (!reduce()) {
      gsap.fromTo(phone, { rotationY: fwd ? -7 : 7, scale: 0.975 }, { rotationY: 0, scale: 1, duration: 1.3, ease: "expo.out", overwrite: "auto" });
    }
    view = v;
    press("[data-view-set]", "data-view-set", v);
  }

  function setTheme(on: boolean) {
    gsap.to(darkLayer, { clipPath: on ? "circle(160% at 86% 4%)" : "circle(0% at 86% 4%)", duration: d(1.2), ease: "power3.inOut", overwrite: true });
    root.classList.toggle("is-dark", on);
    root.dataset.navTheme = on ? "dark" : "light";
    const nav = document.querySelector<HTMLElement>("[data-nav]");
    if (nav && root.classList.contains("nav-active")) nav.dataset.theme = on ? "dark" : "light";
    press("[data-theme-set]", "data-theme-set", on ? "dark" : "light");
  }

  /** a second phone slides out to show both themes side by side */
  function showTwin(on: boolean) {
    if (on === twinOut || reduce()) return;
    twinOut = on;
    const mobile = window.innerWidth < 1024;
    const dx = mobile ? 26 : 34;
    gsap.to(twin, { autoAlpha: on ? 1 : 0, xPercent: on ? -dx : 0, rotation: on ? -5 : 0, scale: on ? 0.94 : 0.9, duration: 1.1, ease: "expo.inOut", overwrite: true });
    gsap.to($(".exp__phonewrap", root), { xPercent: on ? dx * 0.75 : 0, rotation: on ? 3 : 0, duration: 1.1, ease: "expo.inOut", overwrite: true });
  }

  function showPanel(i: number, prev: number) {
    if (reduce()) return;
    const dir = prev < 0 || i > prev ? 1 : -1;
    panels.forEach((p, j) => {
      const num = $(".xp-num", p);
      const title = $(".xp-title .line-mask > span", p);
      const rest = [$(".xp-body", p), ...$$(".xp-chips li", p)];
      if (j === i) {
        gsap.set(p, { autoAlpha: 1 });
        gsap.fromTo(num, { yPercent: 60 * dir, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1, ease: "expo.out", overwrite: true });
        gsap.fromTo(title, { yPercent: 110 * dir }, { yPercent: 0, duration: 1.1, ease: "expo.out", delay: 0.08, overwrite: true });
        gsap.fromTo(rest, { y: 22 * dir, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, ease: "expo.out", stagger: 0.05, delay: 0.18, overwrite: true });
      } else if (j === prev) {
        gsap.to(num, { yPercent: -60 * dir, autoAlpha: 0, duration: 0.45, ease: "power3.in", overwrite: true });
        gsap.to(title, { yPercent: -110 * dir, duration: 0.5, ease: "power3.in", overwrite: true });
        gsap.to(rest, { y: -16 * dir, autoAlpha: 0, duration: 0.35, ease: "power2.in", overwrite: true, onComplete: () => { if (current !== j) gsap.set(p, { autoAlpha: 0 }); } });
      } else {
        gsap.set(p, { autoAlpha: 0 });
      }
    });
  }

  function apply(i: number) {
    if (i === current) return;
    const prev = current;
    current = i;
    dots.forEach((b, j) => b.classList.toggle("is-active", j === i));
    gsap.to(fill, { scaleX: (i + 1) / n, duration: d(0.8), ease: "expo.out", overwrite: true });
    showPanel(i, prev);
    const isTheme = i === n - 1;
    setView(STEP_VIEW[i]);
    setTheme(isTheme);
    showTwin(isTheme);
  }

  $$("[data-theme-set]", root).forEach((b) => b.addEventListener("click", () => setTheme(b.dataset.themeSet === "dark")));
  $$("[data-view-set]", root).forEach((b) => b.addEventListener("click", () => setView(b.dataset.viewSet as View)));

  return { apply, count: n };
}

function experienceScroll(ctrl: ReturnType<typeof experienceController>, desktop: boolean) {
  const n = ctrl.count;
  const st = ScrollTrigger.create({
    trigger: ".exp",
    start: "top top",
    end: `+=${n * (desktop ? 75 : 65)}%`,
    pin: ".exp__pin",
    anticipatePin: 1,
    onUpdate: (self) => ctrl.apply(Math.min(n - 1, Math.floor(self.progress * n * 0.999))),
    onEnter: () => ctrl.apply(0),
    onLeaveBack: () => ctrl.apply(0),
  });
  $$<HTMLButtonElement>("[data-goto]").forEach((b) => {
    b.onclick = () => {
      const i = Number(b.dataset.goto);
      window.scrollTo({ top: st.start + ((i + 0.5) / n) * (st.end - st.start), behavior: "smooth" });
    };
  });

  // continuous, scrubbed life while the steps change
  const span = () => `+=${st.end - st.start}`;
  if (desktop) gsap.fromTo(".exp__stage", { y: 30 }, { y: -30, ease: "none", scrollTrigger: { trigger: ".exp", start: "top top", end: span, scrub: 1.2 } });
  gsap.to(".exp__bgbow", { rotation: 50, ease: "none", scrollTrigger: { trigger: ".exp", start: "top top", end: span, scrub: 1.2 } });

  // entrance
  const intro = gsap.timeline({ scrollTrigger: { trigger: ".exp", start: "top 70%", toggleActions: "play none none reverse" }, defaults: { ease: "expo.out" } });
  intro
    .from(".exp__phonewrap", { y: 140, rotation: -6, autoAlpha: 0, duration: 1.4 })
    .from(".exp__bgbow", { rotation: -40, scale: 0.7, autoAlpha: 0, duration: 1.8 }, 0)
    .from(".exp__head > *", { y: 30, autoAlpha: 0, stagger: 0.08, duration: 1 }, 0.1)
    .from(".exp__rail, .exp__controls", { y: 20, autoAlpha: 0, stagger: 0.08, duration: 1 }, 0.3);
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
    scrollTrigger: { trigger: ".calls", start: "top top", end: desktop ? "+=240%" : "+=200%", pin: ".calls__pin", anticipatePin: 1, scrub: 1, invalidateOnRefresh: true },
  });

  const stage = $(".calls__stage");
  const maxH = () => stage.offsetHeight * (desktop ? 0.78 : 0.72);
  const vidW = () => (desktop ? Math.min(900, vw() * 0.6, maxH() / 0.5625) : vw() * 0.86);
  const vidH = () => (desktop ? vidW() * 0.5625 : Math.min(vidW() * 1.2, maxH()));
  const small = () => (desktop ? 220 : 160);

  tl.fromTo(".calls__header", { y: 120, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.1, ease: "power3.out" }, 0)
    .fromTo(".calls__ring", { scale: 0.5, autoAlpha: 0 }, { scale: 1.5, autoAlpha: 1, duration: 0.06 }, 0.1)
    .to(".calls__ring", { scale: 2.2, autoAlpha: 0, duration: 0.06 }, 0.16)
    .fromTo(".calls__ring", { scale: 0.5, autoAlpha: 0 }, { scale: 1.5, autoAlpha: 1, duration: 0.05, immediateRender: false }, 0.2)
    .to(".calls__header", { scale: 0.2, autoAlpha: 0, duration: 0.1, ease: "power3.in" }, 0.25)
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
    scrollTrigger: { trigger: ".beta", start: "top top", end: "+=260%", pin: ".beta__pin", anticipatePin: 1, scrub: 1, invalidateOnRefresh: true },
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
  const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".bots__stage", start: "top 85%", end: "center 45%", scrub: 1 } });
  tl.from(".bots__robotwrap", { yPercent: 50, rotation: -22, scale: 0.55, autoAlpha: 0, duration: 0.4, ease: "power3.out" }, 0)
    .from(".bots__phonewrap", { y: 160, rotation: -8, autoAlpha: 0, duration: 0.4, ease: "power3.out" }, 0.15)
    .to(".bots__rudy", { yPercent: 30, duration: 0.2, ease: "power3.out" }, 0.72)
    .to(".bots__robot .rb-tilt", { rotation: -8, transformOrigin: "50% 100%", duration: 0.2 }, 0.74);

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
  const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".dl", start: "top 90%", end: "top 10%", scrub: 1 } });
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
