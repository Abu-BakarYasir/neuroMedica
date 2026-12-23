import { icon, SCENE_NAV, SCENES, type SceneName, type ScenePlayer } from "./app-scenes";

/**
 * Plays short scripted scenes of the product inside `box`.
 *
 * The window is drawn at a fixed design width and scaled to fit, so it stays
 * legible at any size. React never renders children into `box`; this module
 * owns that subtree, and `destroy` removes it.
 */
export interface AppWindow {
  /** Resolves true when the scene ran to its end, false when it was replaced. */
  play(scene: SceneName): Promise<boolean>;
  /** Shows the finished state of a scene without animating. */
  finish(scene: SceneName): void;
  pause(paused: boolean): void;
  stop(): void;
  destroy(): void;
}

const NARROW_BELOW = 560;
const NARROW_DESIGN = 400;
const STOPPED = Symbol("stopped");

const CURSOR = `<div class="cu"><svg viewBox="0 0 24 24"><path d="M4 2l16 11-7.500 1.200L9 21z" fill="#10232b" stroke="#fff" stroke-width="1.500"/></svg></div>`;

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function createAppWindow(box: HTMLElement, designWidth = 1000): AppWindow {
  const app = document.createElement("div");
  app.className = "app";
  app.setAttribute("aria-hidden", "true");
  box.appendChild(app);

  let token = 0;
  let current: SceneName | null = null;
  let paused = false;
  let narrow = false;
  let scale = 1;
  let waiting: (() => void)[] = [];

  const one = (s: string) => app.querySelector(s) as HTMLElement;
  const all = (s: string) => Array.from(app.querySelectorAll<HTMLElement>(s));
  const release = () => waiting.splice(0).forEach((resume) => resume());

  function fit() {
    const width = box.clientWidth;
    const height = box.clientHeight;
    if (!width || !height) return;
    narrow = width < NARROW_BELOW;
    const design = narrow ? NARROW_DESIGN : designWidth;
    scale = width / design;
    app.classList.toggle("ph", narrow);
    const canvas = one(".cv");
    if (!canvas) return;
    canvas.style.width = `${design}px`;
    canvas.style.height = `${(height - 2) / scale}px`;
    canvas.style.transform = `scale(${scale})`;
  }

  function build(name: SceneName) {
    const scene = SCENES[name];
    current = name;
    const nav = SCENE_NAV.map(
      ([ic, label], i) => `<span class="${i === scene.nav ? "on" : ""}">${icon(ic)}${label}</span>`,
    ).join("");
    app.innerHTML = `<div class="cv"><div class="sd"><img src="/site/logo.svg" alt="">${nav}</div>
      <div class="mn"><div class="hh"><span>${scene.title}</span><span class="ab">${scene.action}</span></div>${scene.html}${CURSOR}</div></div>`;
    fit();
    scene.setup?.({ narrow, one });
  }

  function finish(name: SceneName) {
    token++;
    build(name);
    all(".r").forEach((el) => el.classList.add("in"));
    one(".tw")?.classList.add("go");
  }

  function player(id: number): ScenePlayer {
    const gate = async () => {
      if (id !== token) throw STOPPED;
      while (paused) {
        await new Promise<void>((resolve) => waiting.push(resolve));
        if (id !== token) throw STOPPED;
      }
    };
    const wait = async (ms: number) => {
      await new Promise((resolve) => setTimeout(resolve, ms));
      await gate();
    };
    return {
      narrow,
      one,
      all,
      wait,
      show: (s) => one(s).classList.add("in"),
      async showEach(s, gap) {
        for (const el of all(s)) {
          el.classList.add("in");
          await wait(gap);
        }
      },
      async type(s, text) {
        const el = one(s);
        el.textContent = "";
        for (let i = 0; i < text.length; i += 2) {
          el.textContent = text.slice(0, i + 2);
          await wait(26);
        }
      },
      async click(target) {
        const el = typeof target === "string" ? one(target) : target;
        const cursor = one(".cu");
        const area = one(".mn").getBoundingClientRect();
        const rect = el.getBoundingClientRect();
        const move = (x: number, y: number) => {
          cursor.style.transform = `translate(${x / scale}px, ${y / scale}px)`;
        };
        if (!cursor.classList.contains("in")) {
          move(area.width * 0.6, area.height * 0.8);
          cursor.classList.add("in");
          await wait(60);
        }
        move(rect.left - area.left + rect.width * 0.55, rect.top - area.top + rect.height * 0.5);
        await wait(650);
        cursor.classList.add("dn");
        await wait(130);
        cursor.classList.remove("dn");
      },
      done(label) {
        const button = one(".ab");
        button.textContent = label;
        button.classList.add("ok");
        one(".cu").classList.remove("in");
      },
    };
  }

  async function play(name: SceneName) {
    const id = ++token;
    release();
    if (prefersReducedMotion()) {
      finish(name);
      return true;
    }
    build(name);
    const w = player(id);
    try {
      await w.wait(250);
      await SCENES[name].play(w);
      return id === token;
    } catch (error) {
      if (error !== STOPPED) throw error;
      return false;
    }
  }

  const onResize = () => {
    const was = narrow;
    fit();
    if (current && was !== narrow) finish(current);
  };
  const observer = new ResizeObserver(onResize);
  observer.observe(box);

  return {
    play,
    finish,
    pause(next) {
      paused = next;
      if (!next) release();
    },
    stop() {
      token++;
      release();
    },
    destroy() {
      token++;
      release();
      waiting = [];
      observer.disconnect();
      app.remove();
    },
  };
}
