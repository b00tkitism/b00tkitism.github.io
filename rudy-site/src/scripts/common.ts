import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------------- Navigation ---------------- */
const nav = document.querySelector<HTMLElement>("[data-nav]");
if (nav) {
  const onScroll = () => {
    nav.classList.toggle("is-scrolled", window.scrollY > 8);
    // at the very top every page starts on a light section: never leave the nav in its dark style there
    if (window.scrollY < 24 && !nav.classList.contains("is-open")) nav.dataset.theme = "light";
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Nav colour follows the section under it
  const themed = document.querySelectorAll<HTMLElement>("[data-nav-theme]");
  themed.forEach((el) => {
    ScrollTrigger.create({
      trigger: el,
      start: "top 36px",
      end: "bottom 36px",
      onToggle: (self) => {
        if (self.isActive) nav.dataset.theme = el.dataset.navTheme ?? "light";
        else if (!document.querySelector("[data-nav-theme].nav-active")) nav.dataset.theme = "light";
      },
      onEnter: () => el.classList.add("nav-active"),
      onEnterBack: () => el.classList.add("nav-active"),
      onLeave: () => el.classList.remove("nav-active"),
      onLeaveBack: () => el.classList.remove("nav-active"),
    });
  });

  // Mobile menu
  const toggle = nav.querySelector<HTMLButtonElement>(".nav__toggle");
  const menu = nav.querySelector<HTMLElement>("#mobile-menu");
  if (toggle && menu) {
    let open = false;
    const items = menu.querySelectorAll(".menu__item a");
    const foot = menu.querySelector(".menu__foot");
    const setOpen = (v: boolean) => {
      open = v;
      toggle.setAttribute("aria-expanded", String(v));
      nav.classList.toggle("is-open", v);
      document.documentElement.style.overflow = v ? "hidden" : "";
      if (v) {
        menu.hidden = false;
        if (!reduceMotion()) {
          gsap.fromTo(menu, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.7, ease: "expo.out" });
          gsap.fromTo(items, { yPercent: 110 }, { yPercent: 0, duration: 0.8, stagger: 0.05, ease: "expo.out", delay: 0.1 });
          gsap.fromTo(foot, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, delay: 0.35 });
        }
        (items[0] as HTMLElement | undefined)?.focus({ preventScroll: true });
      } else {
        if (reduceMotion()) menu.hidden = true;
        else
          gsap.to(menu, {
            clipPath: "inset(0 0 100% 0)",
            duration: 0.5,
            ease: "expo.inOut",
            onComplete: () => {
              if (!open) menu.hidden = true;
            },
          });
        toggle.focus({ preventScroll: true });
      }
    };
    toggle.addEventListener("click", () => setOpen(!open));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && open) setOpen(false);
      if (e.key === "Tab" && open) {
        const f = Array.from(menu.querySelectorAll<HTMLElement>("a[href], button")).concat(toggle);
        const i = f.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && i === f.length - 1) {
          e.preventDefault();
          f[0].focus();
        }
      }
    });
    window.matchMedia("(min-width: 901px)").addEventListener("change", (m) => m.matches && open && setOpen(false));
  }
}

/* ---------------- Generic reveals (sub pages + simple blocks) ---------------- */
if (!reduceMotion()) {
  gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
    const kind = el.dataset.reveal;
    const delay = parseFloat(el.dataset.delay ?? "0");
    if (kind === "lines") {
      const lines = el.querySelectorAll(".line-mask > *");
      gsap.from(lines, {
        yPercent: 105,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.08,
        delay,
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
      });
    } else if (kind === "stagger") {
      gsap.from(el.children, {
        y: 36,
        opacity: 0,
        duration: 0.9,
        ease: "expo.out",
        stagger: 0.07,
        delay,
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
    } else if (kind === "rule") {
      gsap.from(el, { scaleX: 0, transformOrigin: "right", duration: 1.2, ease: "expo.inOut", scrollTrigger: { trigger: el, start: "top 92%", once: true } });
    } else {
      gsap.from(el, {
        y: 40,
        opacity: 0,
        duration: 1,
        ease: "expo.out",
        delay,
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
      });
    }
  });
}

/* ---------------- Idle character life (all pages) ---------------- */
export function blinkLoop(eyes: Element[] | NodeListOf<Element>, opts: { min?: number; max?: number } = {}) {
  if (reduceMotion() || !eyes.length) return;
  const { min = 2.2, max = 5.5 } = opts;
  const tl = gsap.timeline({ repeat: -1, repeatRefresh: true, delay: gsap.utils.random(0.5, 2) });
  tl.to(eyes, { scaleY: 0.1, duration: 0.07, ease: "power2.in", transformOrigin: "50% 60%" })
    .to(eyes, { scaleY: 1, duration: 0.12, ease: "power2.out" })
    .to({}, { duration: () => gsap.utils.random(min, max) });
  return tl;
}

document.querySelectorAll<SVGElement>("svg.rudy[data-alive], svg.servers[data-alive], svg.robot[data-alive]").forEach((svg) => {
  const eyes = svg.querySelectorAll(".r-eye, .s-eye, .rb-eye");
  const tl = blinkLoop(eyes);
  if (tl) ScrollTrigger.create({ trigger: svg, onToggle: (s) => (s.isActive ? tl.play() : tl.pause()) });
});

/* ---------------- Bow lines flicker (all pages) ---------------- */
if (!reduceMotion()) {
  document.querySelectorAll<SVGElement>("svg[data-flick]").forEach((svg) => {
    const lines = svg.querySelectorAll(".bow-line, .rb-line, .s-line");
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 2.6 });
    tl.fromTo(lines, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.5, stagger: 0.08, ease: "back.out(3)" });
    ScrollTrigger.create({ trigger: svg, onToggle: (s) => (s.isActive ? tl.play() : tl.pause()) });
  });
}
