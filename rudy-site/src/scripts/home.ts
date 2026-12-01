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
function eyesFollow(svg: SVGElement | null, eyesSel: string, range = 14, active: () => boolean = () => true) {
  if (!svg) return;
  const eyes = $$(eyesSel, svg);
  const xTo = eyes.map((e) => gsap.quickTo(e, "x", { duration: 0.6, ease: "power3.out" }));
  const yTo = eyes.map((e) => gsap.quickTo(e, "y", { duration: 0.6, ease: "power3.out" }));
  window.addEventListener(
    "pointermove",
    (ev) => {
      const r = svg.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh() || !active()) return;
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
    .from(".hero__rudy", { yPercent: 40, rotation: -8, autoAlpha: 0, transformOrigin: "50% 100%", duration: 1.3, ease: "expo.out" }, 0.45)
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
  eyesFollow($(".hero__rudy") as unknown as SVGElement, ".r-eye", 16, () => window.scrollY < 8);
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
      end: desktop ? "+=160%" : "+=115%",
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
    .to(".hero__rudy .r-eye", { x: 18, y: -34, duration: 0.08 }, 0)
    .to(".hero__rudy .r-brow", { y: -36, duration: 0.06, transformOrigin: "50% 50%" }, 0.02)
    .to(".hero__rudy", { yPercent: 120, rotation: 10, duration: 0.3, ease: "power2.in" }, 0.24)
    .to(main, { x: dx, y: dy, scale, duration: 0.42, ease: "power2.inOut" }, 0.06);

  // Rudy's bow lifts off her head and becomes the bow of the navbar logo
  const fly = document.querySelector<SVGSVGElement>(".hero__flybow");
  const wrap = $(".hero__rudywrap");
  const logoBow = document.querySelector<SVGElement>("[data-nav] .logo__bow");
  if (fly && logoBow) {
    document.body.appendChild(fly);
    const [bx, by, bw, bh] = (fly.getAttribute("viewBox") ?? "0 0 1 1").split(" ").map(Number);
    const RW = 1162;
    const from = () => {
      const p = pin.getBoundingClientRect();
      const r = wrap.getBoundingClientRect();
      const s = r.width / RW;
      return { x: r.left - p.left + bx * s, y: r.top - p.top + by * s, w: bw * s };
    };
    const to = () => {
      const l = logoBow.getBoundingClientRect();
      const f = from();
      const tw = l.width * 0.84;
      const cx = l.left + l.width * 0.473;
      const cy = l.top + l.height * 0.585;
      return { x: cx - f.w / 2, y: cy - (f.w * bh) / bw / 2, s: tw / f.w };
    };
    gsap.set(logoBow, { autoAlpha: 0 });
    // size + place the flying bow before it can ever be shown
    const place = () => {
      const f = from();
      gsap.set(fly, { width: f.w, height: (f.w * bh) / bw, x: f.x, y: f.y, scale: 1, rotation: 0, transformOrigin: "50% 50%" });
    };
    place();
    ScrollTrigger.addEventListener("refreshInit", () => gsap.set(fly, { visibility: "hidden" }));
    tl.fromTo(
        fly,
        { width: () => from().w, height: () => (from().w * bh) / bw, x: () => from().x, y: () => from().y, scale: 1, rotation: 0, transformOrigin: "50% 50%" },
        { width: () => from().w, height: () => (from().w * bh) / bw, x: () => to().x, y: () => to().y, scale: () => to().s, rotation: -360, duration: 0.2, ease: "power2.inOut" },
        0
      )
      .set(fly, { visibility: "visible" }, 0.002)
      .set(".hero__rudy .r-bow", { autoAlpha: 0 }, 0.002)
      .fromTo(logoBow, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01, immediateRender: false }, 0.2)
      .set(fly, { visibility: "hidden" }, 0.212);
  }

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
    scrollTrigger: { trigger: ".access", start: "top top", end: desktop ? "+=190%" : "+=150%", pin: ".access__pin", anticipatePin: 1, scrub: 1 },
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
    .fromTo(".access__phone", { yPercent: 110, autoAlpha: 1 }, { yPercent: desktop ? 30 : 22, duration: 0.1, ease: "power3.out" }, 0.9)
    .fromTo(".access__toast", { autoAlpha: 0, y: 24, scale: 0.92 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.05, ease: "back.out(1.6)" }, 0.99)
    .to({}, { duration: 0.08 });

  wordsIn(".acc-w", ".access", "top 60%");
  gsap.from(".access__body", { y: 30, autoAlpha: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".access", start: "top 50%", toggleActions: "play none none reverse" } });
}

/* =================================================================
   03 — EXPERIENCE (controller works independently of scroll)
================================================================= */
const EXP_LIGHT = { "--x-bg": "#ffffff", "--x-fg": "#000000", "--x-fg2": "#737373", "--x-chip": "#e5e5e5", "--x-rule": "#d4d4d4" };
const EXP_DARK = { "--x-bg": "#141414", "--x-fg": "#ffffff", "--x-fg2": "#a3a3a3", "--x-chip": "#262626", "--x-rule": "#333333" };

/** theme toggle — works on its own, independent of scrolling */
function experienceController() {
  const root = $(".exp");
  const darks = $$(".exp__dark", root);
  const d = (t: number) => (reduce() ? 0 : t);
  const press = (on: boolean) =>
    $$("[data-theme-set]", root).forEach((b) => b.setAttribute("aria-pressed", String((b.dataset.themeSet === "dark") === on)));
  function setTheme(on: boolean) {
    gsap.to(darks, { clipPath: on ? "circle(160% at 86% 4%)" : "circle(0% at 86% 4%)", duration: d(1.1), ease: "power3.inOut", stagger: d(0.06), overwrite: true });
    gsap.to(root, { ...(on ? EXP_DARK : EXP_LIGHT), duration: d(0.9), ease: "power2.inOut", overwrite: true });
    root.dataset.navTheme = on ? "dark" : "light";
    const nav = document.querySelector<HTMLElement>("[data-nav]");
    if (nav && root.classList.contains("nav-active")) nav.dataset.theme = on ? "dark" : "light";
    press(on);
  }
  $$("[data-theme-set]", root).forEach((b) => b.addEventListener("click", () => setTheme(b.dataset.themeSet === "dark")));
  return { setTheme, press };
}

/** horizontal film strip, scrubbed continuously by the vertical scroll */
function experienceScroll(ctrl: ReturnType<typeof experienceController>, desktop: boolean) {
  const root = $(".exp");
  const track = $(".exp__track", root);
  const viewport = $(".exp__viewport", root);
  const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
  const flip = () => window.innerHeight * 0.7; // extra scroll for the light → dark finale

  ScrollTrigger.create({
    trigger: root,
    start: "top top",
    end: () => `+=${distance() + flip()}`,
    pin: ".exp__pin",
    anticipatePin: 1,
    invalidateOnRefresh: true,
  });

  // RTL: the strip overflows to the left, so it travels to the right
  const move = gsap.to(track, {
    x: () => distance(),
    ease: "none",
    scrollTrigger: { trigger: root, start: "top top", end: () => `+=${distance()}`, scrub: 1, invalidateOnRefresh: true },
  });
  gsap.to(".exp__progress span", {
    scaleX: 1,
    ease: "none",
    scrollTrigger: { trigger: root, start: "top top", end: () => `+=${distance() + flip()}`, scrub: 1, invalidateOnRefresh: true },
  });

  // depth: each phone turns towards the viewer as it reaches the centre
  $$(".exp__item", root).forEach((item) => {
    const phone = $(".exp__phone", item);
    const cap = $(".exp__cap", item);
    gsap.fromTo(
      phone,
      { rotationY: -28, scale: 0.84, y: 30 },
      { rotationY: 0, scale: 1, y: 0, ease: "power1.out", scrollTrigger: { trigger: item, containerAnimation: move, start: "right left", end: "center center", scrub: true } }
    );
    gsap.fromTo(
      phone,
      { rotationY: 0, scale: 1, y: 0 },
      { rotationY: 28, scale: 0.84, y: 30, ease: "power1.in", immediateRender: false, scrollTrigger: { trigger: item, containerAnimation: move, start: "center center", end: "left right", scrub: true } }
    );
    gsap.fromTo(cap, { autoAlpha: 0.25, y: 16 }, { autoAlpha: 1, y: 0, ease: "power1.out", scrollTrigger: { trigger: item, containerAnimation: move, start: "right 25%", end: "center center", scrub: true } });
  });

  // the open-source note slides in while the chat screen is in the centre
  const toast = $(".exp__toast", root);
  gsap.set(toast, { autoAlpha: 0, y: 20, scale: 0.92 });
  const chatItem = $(".exp__item--chat", root);
  ScrollTrigger.create({
    trigger: chatItem,
    containerAnimation: move,
    start: "center 30%",
    end: "center 70%",
    onToggle: (s) =>
      gsap.to(toast, s.isActive ? { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, ease: "back.out(1.6)", overwrite: true } : { autoAlpha: 0, y: -12, scale: 0.96, duration: 0.35, ease: "power2.in", overwrite: true }),
  });

  // finale: every phone flips to the dark theme and the section follows
  const finale = gsap.timeline({
    scrollTrigger: { trigger: root, start: () => `top top-=${distance()}`, end: () => `+=${flip() * 0.8}`, scrub: 1, invalidateOnRefresh: true },
  });
  finale
    .to($$(".exp__dark", root), { clipPath: "circle(160% at 86% 4%)", ease: "power2.inOut", stagger: 0.08, duration: 0.6 }, 0)
    .fromTo(root, EXP_LIGHT, { ...EXP_DARK, ease: "power2.inOut", duration: 0.6, immediateRender: false }, 0.1);
  ScrollTrigger.create({
    trigger: root,
    start: () => `top top-=${distance() + flip() * 0.4}`,
    end: () => `+=${flip()}`,
    invalidateOnRefresh: true,
    onToggle: (s) => {
      const dark = s.isActive || s.progress === 1;
      root.dataset.navTheme = dark ? "dark" : "light";
      ctrl.press(dark);
      const nav = document.querySelector<HTMLElement>("[data-nav]");
      if (nav && root.classList.contains("nav-active")) nav.dataset.theme = dark ? "dark" : "light";
    },
  });

  // entrance
  wordsIn(".exp-w", ".exp", "top 65%");
  gsap.from(".exp__viewport", { x: () => (desktop ? -160 : -80), autoAlpha: 0, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: ".exp", start: "top 60%", toggleActions: "play none none reverse" } });
  gsap.from(".exp__headside > *", { y: 24, autoAlpha: 0, stagger: 0.08, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".exp", start: "top 60%", toggleActions: "play none none reverse" } });
}

/* =================================================================
   04 — CALLS
================================================================= */
function calls(desktop: boolean) {
  const pin = $(".calls__pin");
  const phone = $(".calls__phone");
  const paths = $$<SVGPathElement>(".cw");
  const timers = $$(".cv__timer");
  const wave = { amp: 0, spread: 0.02, calm: 1 };

  const tl = gsap.timeline({
    defaults: { ease: "power2.inOut" },
    scrollTrigger: { trigger: ".calls", start: "top top", end: desktop ? "+=200%" : "+=160%", pin, anticipatePin: 1, scrub: 1 },
  });

  tl.from(phone, { y: 140, rotationX: 18, autoAlpha: 0, duration: 0.12, ease: "power3.out" }, 0)
    // the real Call button on the profile is pressed
    .fromTo(".calls__btn--call", { autoAlpha: 0, scale: 1.25 }, { autoAlpha: 1, scale: 1, duration: 0.05 }, 0.12)
    .to(".calls__btn--call", { scale: 0.92, duration: 0.03, yoyo: true, repeat: 1 }, 0.18)
    // concept call view grows out of the button
    .to(".cv", { clipPath: "circle(150% at 61.7% 33.5%)", duration: 0.14 }, 0.22)
    .set(".calls__btn--call", { autoAlpha: 0 }, 0.3)
    .from(".cv__avatar", { scale: 0.4, autoAlpha: 0, duration: 0.08, ease: "back.out(1.8)" }, 0.3)
    .from(".cv__name, .cv__voice .cv__timer", { y: 12, autoAlpha: 0, stagger: 0.02, duration: 0.06 }, 0.33)
    .from(".cv__bar", { yPercent: 140, duration: 0.08, ease: "power3.out" }, 0.32)
    // the voice leaves the phone and spreads across the page
    .to(wave, { amp: 1, spread: 0.55, duration: 0.22, ease: "power2.out" }, 0.34)
    // video
    .to(".cv__b--cam", { backgroundColor: "#ffffff", color: "#000000", scale: 1.15, duration: 0.04 }, 0.58)
    .to(".cv__b--cam", { scale: 1, duration: 0.04 }, 0.62)
    .to(".cv__video", { clipPath: "circle(150% at 50% 24%)", duration: 0.14 }, 0.63)
    .from(".cv__bigface", { scale: 0.6, y: -30, duration: 0.14 }, 0.63)
    .from(".cv__pip", { scale: 0.3, autoAlpha: 0, duration: 0.07, ease: "back.out(2)" }, 0.74)
    .from(".cv__vtop", { autoAlpha: 0, y: -8, duration: 0.05 }, 0.74)
    .to(wave, { amp: 0.35, calm: 0.4, duration: 0.14 }, 0.63)
    // headline swaps voice → video
    .to(".cs-voice > span", { yPercent: -110, duration: 0.06, ease: "power3.in" }, 0.64)
    .fromTo(".cs-video > span", { yPercent: 110 }, { yPercent: 0, duration: 0.08, ease: "power3.out" }, 0.69)
    .to(phone, { rotationY: desktop ? -8 : 0, rotationZ: desktop ? -2 : 0, duration: 0.2 }, 0.8);
  gsap.set(".cs-video > span", { yPercent: 110 });

  // living sound wave + call timers, only while visible
  let w = 1600;
  let x0 = 800;
  let y0 = 200;
  const measure = () => {
    const p = pin.getBoundingClientRect();
    const r = phone.getBoundingClientRect();
    x0 = ((r.left + r.width / 2 - p.left) / p.width) * w;
    y0 = ((r.top + r.height * 0.42 - p.top) / p.height) * 400;
  };
  let t0 = 0;
  let last = -1;
  const tick = (time: number) => {
    if (!t0) t0 = time;
    const vis = Math.min(1, wave.amp * 4);
    pin.style.setProperty("--wave-o", vis.toFixed(3));
    if (wave.amp > 0.002) {
      const sigma = Math.max(40, Math.min(0.32, wave.spread) * w);
      paths.forEach((path, k) => {
        let d = "";
        for (let x = 0; x <= w; x += 12) {
          const env = Math.exp(-(((x - x0) / sigma) ** 2));
          const y =
            y0 +
            wave.amp * env * 62 * (1 - k * 0.22) *
              (Math.sin(x * 0.018 * wave.calm + time * (3.2 + k * 0.7) + k * 1.3) * 0.65 +
                Math.sin(x * 0.041 - time * 2.1 + k) * 0.35);
          d += `${x ? "L" : "M"}${x} ${y.toFixed(1)}`;
        }
        path.setAttribute("d", d);
      });
    }
    const sec = Math.floor(time - t0);
    if (sec !== last) {
      last = sec;
      const txt = `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
      timers.forEach((el) => (el.textContent = txt));
    }
  };
  ScrollTrigger.create({
    trigger: ".calls",
    start: "top bottom",
    end: "bottom top",
    onToggle: (s) => {
      if (s.isActive) {
        measure();
        t0 = 0;
        gsap.ticker.add(tick);
      } else gsap.ticker.remove(tick);
    },
    onRefresh: measure,
  });
  ScrollTrigger.create({ trigger: ".calls", start: "top top", end: "bottom bottom", onUpdate: measure });

  wordsIn(".cs-voice", ".calls", "top 60%");
  gsap.from(".calls__lead, .calls__note", { y: 24, autoAlpha: 0, stagger: 0.08, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".calls", start: "top 55%", toggleActions: "play none none reverse" } });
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
