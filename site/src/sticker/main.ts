import { rng, seedFromString } from "../h2h/data";
import { asLocale } from "../lib/i18n";
import { BankShot, HEIGHT, KICKS, MAX_ANGLE, pitches, SPOT, STEP, WIDTH, type Effect } from "./bank";
import { SquadDrop, capacity, clampX, tiers } from "./drop";
import { catalog, text } from "./copy";
import { background, paintBank, paintDrop, pop } from "./render";

function seoulDate() {
  return new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
}

function dailyGame(date: string) {
  return new SquadDrop(rng(seedFromString(`squad-drop-${date}`)));
}

export async function mount(root: HTMLElement) {
  const asked = asLocale(root.dataset.locale);
  const locale = asked === "ja" ? "en" : asked;
  const bank = root.dataset.game === "bank-shot";
  const t = text(locale);
  const instructions = catalog[locale][bank ? "bank-shot" : "squad-drop"];
  const get = (attr: string) => root.querySelector<HTMLElement>(`[data-${attr}]`)!;
  const button = (action: string) => root.querySelector<HTMLButtonElement>(`[data-action="${action}"]`)!;
  const canvas = root.querySelector("canvas")!;
  const c = canvas.getContext("2d")!;
  c.scale(2, 2);
  const levels = root.querySelectorAll<HTMLButtonElement>("[data-pitch]");
  const first = get("first"), second = get("second"), third = get("third"), hint = get("hint");
  const record = get("record"), veil = get("veil"), banner = get("banner"), summary = get("summary");
  const primary = button("primary"), secondary = button("secondary");
  const next = root.querySelector<HTMLImageElement>("[data-next]");
  const clear = root.querySelector<HTMLButtonElement>('[data-action="clear"]');
  const sprites = new Map<number, HTMLImageElement>();
  const plate = background(bank);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const starKey = (i: number) => `bank-shot-stars-${i}`;
  const bestKey = "squad-drop-best";
  function stored(key: string) {
    try {
      const n = Number(localStorage.getItem(key));
      return Number.isSafeInteger(n) && n > 0 ? n : 0;
    } catch {
      get("storage").hidden = false;
      return 0;
    }
  }
  function save(key: string, n: number) {
    try { localStorage.setItem(key, String(Math.max(n, stored(key)))); }
    catch { get("storage").hidden = false; }
  }
  const stars = pitches.map((_, i) => bank ? Math.min(3, stored(starKey(i))) : 0);
  let best = bank ? 0 : stored(bestKey);
  let day = seoulDate();
  let sim: BankShot | SquadDrop = bank ? new BankShot(Math.max(0, stars.indexOf(0))) : dailyGame(day);
  let aim = bank ? 0 : WIDTH / 2;
  let pointer: number | undefined;
  let overlay: "pause" | "restart" | "result" | null = null;
  let particles: { effect: Effect; age: number }[] = [];
  const head = (num: number) => `${root.dataset.base}h2h/heads/${num}.webp`;
  const numbers = bank ? [0, 1, ...pitches.flatMap(f => f.players.map(p => p.num))] : tiers.map(p => p.num);
  try {
    await Promise.all([...new Set(numbers)].map(async num => {
      const img = new Image();
      img.src = !bank ? head(num) : num ? `${root.dataset.base}h2h/stickers/${num}-home.webp` : `${root.dataset.base}ball-still.webp`;
      await img.decode();
      sprites.set(num, img);
    }));
  } catch (err) {
    console.error("Sticker arcade artwork failed to load", err);
    banner.textContent = t.error;
    return;
  }

  function set(el: HTMLElement, value: string | number) {
    if (el.textContent !== String(value)) el.textContent = String(value);
  }
  function updateLevels() {
    if (sim instanceof SquadDrop) {
      set(record, day);
      return;
    }
    const current = sim.level;
    levels.forEach((el, i) => {
      el.setAttribute("aria-pressed", String(i === current));
      el.setAttribute("aria-label", `${t.pitch} ${i + 1}, ${t.stars}: ${stars[i]}`);
      set(el.querySelector("small")!, "★".repeat(stars[i]) + "·".repeat(3 - stars[i]));
    });
    set(record, `${stars.reduce((total, n) => total + n, 0)} / ${3 * pitches.length}`);
  }
  function hud() {
    if (sim instanceof BankShot) {
      set(first, String(sim.level + 1).padStart(2, "0"));
      set(second, sim.kicks);
      set(third, `${sim.lit.size} / ${sim.field.players.length}`);
      set(hint, sim.open ? t.ready : sim.kicks === KICKS ? instructions.aim : t.pass);
    } else if (next && clear) {
      if (sim.score > best) {
        best = sim.score;
        save(bestKey, best);
      }
      set(first, sim.score);
      const num = tiers[sim.next].num;
      if (next.getAttribute("src") !== head(num)) next.src = head(num);
      set(second, `#${num}`);
      set(third, best);
      set(hint, sim.danger ? t.overflow : sim.combo > 1 ? `${t.combo} ×${sim.combo}` : instructions.aim);
      const disabled = sim.charge < capacity || !!overlay;
      if (clear.disabled !== disabled) clear.disabled = disabled;
      set(clear, `${t.clear} ${sim.charge}/${capacity}`);
    }
  }
  function draw() {
    c.drawImage(plate, 0, 0, WIDTH, HEIGHT);
    if (sim instanceof BankShot) paintBank(c, sim, sprites, aim);
    else paintDrop(c, sim, sprites, aim);
    for (const fx of particles) pop(c, fx.effect, fx.age);
  }
  function show(mode: typeof overlay) {
    pointer = undefined;
    overlay = mode;
    veil.hidden = !mode;
    button("pause").disabled = !!mode;
    button("restart").disabled = !!mode;
    if (mode) {
      cancelAnimationFrame(raf);
      raf = 0;
      secondary.hidden = mode === "pause";
      primary.hidden = false;
      set(summary, "");
      if (mode === "result" && sim.result) {
        const goal = sim instanceof BankShot && sim.result === "goal";
        const advance = sim instanceof BankShot && goal && sim.level < pitches.length - 1;
        set(banner, goal && !advance ? t.finished : t[sim.result]);
        set(summary, sim instanceof BankShot ? "★".repeat(sim.stars) : `${t.score}: ${sim.score}`);
        set(primary, advance ? t.next : goal ? t.again : t.retry);
        secondary.hidden = !goal;
        set(secondary, t.retry);
      } else {
        set(banner, mode === "pause" ? t.paused : t.confirm);
        set(primary, t.resume);
        set(secondary, t.restart);
      }
      primary.focus({ preventScroll: true });
    } else {
      canvas.focus({ preventScroll: true });
      last = performance.now();
      wake();
    }
    hud();
  }
  function reset(index: number) {
    day = seoulDate();
    sim = bank ? new BankShot(index) : dailyGame(day);
    dropping = false;
    aim = bank ? 0 : WIDTH / 2;
    particles = [];
    updateLevels();
    show(null);
    draw();
  }
  function togglePause() {
    if (overlay === "result") return;
    show(overlay ? null : "pause");
  }
  button("restart").onclick = () => show("restart");
  button("pause").onclick = togglePause;
  primary.onclick = () => {
    if (overlay !== "result") return togglePause();
    reset(sim instanceof BankShot ? (sim.level + (sim.stars ? 1 : 0)) % pitches.length : 0);
  };
  secondary.onclick = () => reset(sim instanceof BankShot ? sim.level : 0);
  levels.forEach((el, i) => {
    el.disabled = false;
    el.onclick = () => {
      if (sim instanceof BankShot && i === sim.level && !overlay) return;
      reset(i);
      root.querySelector(".machine")!.scrollIntoView({ block: "nearest" });
    };
  });
  if (clear) clear.onclick = () => {
    if (overlay || !(sim instanceof SquadDrop)) return;
    sim.clearSmallest();
    wake();
    canvas.focus({ preventScroll: true });
  };
  function play() {
    if (overlay) return;
    if (sim instanceof BankShot) {
      if (sim.flight) return;
      sim.shoot(aim);
    } else if (sim.drop(aim)) {
      dropping = true;
      aim = clampX(aim, sim.current);
    }
    wake();
  }
  function aimAt(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    const x = WIDTH * (e.clientX - rect.left) / rect.width;
    const y = HEIGHT * (e.clientY - rect.top) / rect.height;
    aim = sim instanceof BankShot
      ? Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, Math.atan2(x - WIDTH / 2, Math.max(1, SPOT - y))))
      : clampX(x, sim.current);
    wake();
  }
  canvas.onpointerdown = e => {
    if (overlay || pointer !== undefined || e.button !== 0 || (sim instanceof BankShot && sim.flight)) return;
    canvas.focus({ preventScroll: true });
    canvas.setPointerCapture(e.pointerId);
    pointer = e.pointerId;
    aimAt(e);
  };
  canvas.onpointermove = e => {
    if (!overlay && (e.pointerId === pointer || (pointer === undefined && e.pointerType === "mouse"))) aimAt(e);
  };
  canvas.onpointerup = e => {
    if (pointer !== e.pointerId) return;
    pointer = undefined;
    aimAt(e);
    play();
  };
  canvas.onlostpointercapture = () => { pointer = undefined; };
  canvas.onkeydown = e => {
    if (overlay) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      const d = e.key === "ArrowLeft" ? -1 : 1;
      aim = sim instanceof BankShot
        ? Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, aim + d * (e.shiftKey ? .005 : .025)))
        : clampX(aim + d * (e.shiftKey ? 2 : 10), sim.current);
      wake();
    } else if (e.code === "Space" || e.key === "Enter") {
      if (!e.repeat) play();
    } else return;
    e.preventDefault();
  };
  root.onkeydown = e => {
    if (!e.repeat && (e.code === "KeyP" || e.key === "Escape")) togglePause();
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && !overlay) show("pause");
  });

  function tick() {
    sim.step();
    for (const effect of sim.effects) {
      if (!reduced) particles.push({ effect, age: 0 });
    }
    sim.effects.length = 0;
    if (particles.length) particles = particles.filter(p => (p.age += STEP * 1.8) < 1);
    if (!sim.result) return;
    if (sim instanceof BankShot && sim.stars > stars[sim.level]) {
      stars[sim.level] = sim.stars;
      save(starKey(sim.level), sim.stars);
      updateLevels();
    }
    show("result");
  }
  let last = performance.now(), elapsed = 0, raf = 0;
  let dropping = false;
  function wake() {
    if (raf || overlay) return;
    raf = requestAnimationFrame(frame);
  }
  function frame(now: number) {
    raf = 0;
    if (!overlay) {
      if (sim instanceof BankShot && !sim.flight && !sim.field.speed && !particles.length && now - last < 40) {
        wake();
        return;
      }
      elapsed += Math.min(.1, (now - last) / 1000);
      while (elapsed >= STEP && !overlay) {
        tick();
        elapsed -= STEP;
      }
      draw();
      hud();
    }
    last = now;
    if (!overlay && (bank || dropping)) wake();
  }
  updateLevels();
  veil.hidden = true;
  button("restart").disabled = button("pause").disabled = false;
  hud();
  draw();
  wake();
}
