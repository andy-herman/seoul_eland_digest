import { asLocale } from "../lib/i18n";
import { text } from "../sticker/copy";
import { words } from "./copy";
import { Board, cellAt, height, marketAction, width, type Point, type Round } from "./draw";
import { Camera, games, Market, neighbors, Scarf, stages, Train } from "./rounds";

function create(game: string, index: number): Round {
  switch (game) {
    case "night-market": return new Market(index);
    case "last-train": return new Train(index);
    case "twelfth-frame": return new Camera(index);
    case "scarf-relay": return new Scarf(index);
    default: throw new Error(`Unknown arcade game: ${game}`);
  }
}

export function mount(root: HTMLElement) {
  const game = games.find(id => id === root.dataset.crew)!;
  const asked = asLocale(root.dataset.locale);
  const lang = asked === "ja" ? "en" : asked;
  const t = words(lang), shared = text(lang);
  const button = (name: string) => root.querySelector<HTMLButtonElement>(`[data-${name}]`)!;
  const el = (name: string) => root.querySelector<HTMLElement>(`[data-${name}]`)!;
  const canvas = root.querySelector("canvas")!;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(2, 2);
  const board = new Board(ctx, t);
  const play = button("play"), restart = button("restart"), undo = button("undo");
  const overlay = el("overlay"), title = el("result"), detail = el("summary");
  const primary = button("primary"), retry = button("retry"), save = button("save");
  const tiles = [...root.querySelectorAll<HTMLButtonElement>("[data-round]")];
  const hud = [...root.querySelectorAll<HTMLElement>("[data-stat]")];
  const award = root.querySelector<HTMLImageElement>("[data-award]")!;
  const hero = root.querySelector<HTMLImageElement>("[data-hero]")!;
  const earned = el("earned");
  const key = (n: number) => `crew-${game}-${n}`;
  const stars = tiles.map((_, i) => {
    try {
      const n = Number(localStorage.getItem(key(i)));
      return Number.isInteger(n) && n > 0 && n <= 3 ? n : 0;
    } catch {
      el("storage").hidden = false;
      return 0;
    }
  });
  let stage = Math.max(0, stars.indexOf(0));
  let round = create(game, stage);
  let mode: "loading" | "ready" | "playing" | "paused" | "confirm" | "end" = "loading";
  let pointer: number | undefined;
  let lastCell = -1;
  let lastTime = 0;
  let request = 0;
  let flashUntil = 0;
  let lastDraw = 0;

  function updateMedals() {
    tiles.forEach((tile, i) => {
      tile.setAttribute("aria-pressed", String(i === stage));
      tile.dataset.earned = String(!!stars[i]);
      tile.setAttribute("aria-label", `${i >= stages ? t.hard : t.normal} ${i % stages + 1}, ${shared.stars}: ${stars[i]}`);
      tile.querySelector("small")!.textContent = "★".repeat(stars[i]) + "·".repeat(3 - stars[i]);
    });
    el("total").textContent = `${stars.filter(Boolean).length} / ${tiles.length}`;
    el("stage").textContent = `${stage < stages ? t.normal : t.hard}  /  ${stage % stages + 1}`;
  }

  function render() {
    board.flash = flashUntil - performance.now();
    board.draw(round);
    if (round instanceof Camera) board.focus(round);
    const data = round instanceof Market ? [`${round.served}/${round.target}`, Math.ceil(round.limit - round.elapsed), round.score]
      : round instanceof Scarf ? [`${round.path.length}/${round.size ** 2}`, Math.ceil(round.limit - round.elapsed), round.rewinds]
      : round instanceof Train ? [`${round.count}/11`, round.budget - round.turns, round.par]
      : [`${round.phase + 1}/3`, Math.max(0, round.length - round.time).toFixed(1), round.score];
    hud.forEach((label, i) => {
      if (label.textContent !== String(data[i])) label.textContent = String(data[i]);
    });
    if (round instanceof Scarf) undo.disabled = round.path.length < 2 || mode !== "playing";
  }

  function panel(state: "paused" | "confirm" | "end") {
    cancelAnimationFrame(request);
    pointer = undefined;
    mode = state;
    overlay.hidden = false;
    play.disabled = restart.disabled = true;
    undo.disabled = true;
    save.hidden = true;
    retry.hidden = state === "paused";
    title.textContent = state === "paused" ? shared.paused : shared.confirm;
    detail.textContent = "";
    earned.hidden = true;
    primary.textContent = shared.resume;
    retry.textContent = shared.restart;
    if (state === "end") {
      const win = round.stars > 0;
      title.textContent = round instanceof Train ? win ? t.train : t.out
        : round instanceof Market ? win ? t.sold : round.hearts <= 0 ? t.lives : t.closed
        : round instanceof Scarf ? win ? t.scarf : t.closed
        : win ? t.photo : t.missed;
      const summary = round instanceof Train ? `${round.turns} / ${round.budget}`
        : round instanceof Market ? `${round.served} / ${round.target} · ${round.score}`
        : round instanceof Scarf ? `${round.path.length} / ${round.size ** 2}`
        : `${round.score} / 300`;
      const medal = ["", t.bronze, t.silver, t.gold][round.stars];
      detail.textContent = `${"★".repeat(round.stars)} ${medal}  ${summary}`;
      if (win && !stars[stage]) {
        earned.textContent = `${t.prize}: ${tiles[stage].title}`;
        earned.hidden = false;
      }
      if (round.stars > stars[stage]) {
        stars[stage] = round.stars;
        try { localStorage.setItem(key(stage), String(round.stars)); }
        catch { el("storage").hidden = false; }
        updateMedals();
      }
      primary.textContent = win ? (stage + 1 === tiles.length ? shared.again : t.advance) : shared.retry;
      retry.textContent = shared.retry;
      retry.hidden = !win;
      save.hidden = !(round instanceof Camera && board.photos.some(Boolean));
    }
    primary.focus({ preventScroll: true });
  }

  async function load(index: number) {
    cancelAnimationFrame(request);
    stage = index;
    mode = "loading";
    pointer = undefined;
    round = create(game, stage);
    const current = round;
    board.cursor = -1;
    board.lens = { x: 240, y: 240 };
    board.photos.length = 0;
    flashUntil = 0;
    board.feedback = "";
    overlay.hidden = false;
    title.textContent = shared.loading;
    detail.textContent = "";
    earned.hidden = true;
    primary.hidden = retry.hidden = save.hidden = true;
    play.disabled = restart.disabled = undo.disabled = true;
    hero.src = award.src = tiles[stage].querySelector("img")!.src;
    hero.alt = el("name").textContent = tiles[stage].title;
    updateMedals();
    try {
      await board.load(round, root.dataset.base!);
    } catch (err) {
      console.error("Could not load the matchday stickers", err);
      if (round === current) title.textContent = shared.error;
      return;
    }
    if (round !== current) return;
    overlay.hidden = true;
    primary.hidden = false;
    mode = "ready";
    play.textContent = t.start;
    play.disabled = restart.disabled = false;
    render();
  }

  function frame(now: number) {
    if (mode !== "playing") return;
    const dt = Math.max(0, (now - lastTime) / 1000);
    lastTime = now;
    if (round instanceof Market || round instanceof Camera) round.tick(dt);
    let changed = true;
    if (round instanceof Scarf) {
      const remaining = round.limit - round.elapsed;
      round.elapsed += dt;
      changed = Math.ceil(remaining) !== Math.ceil(remaining - dt);
    } else if (round instanceof Market) {
      changed = now - lastDraw >= 32;
    }
    // Static boards need a redraw only for a changed clock, feedback or input.
    if (changed || round.done || (lastDraw < flashUntil && now >= flashUntil)) {
      lastDraw = now;
      render();
    }
    if (round.done) panel("end");
    else request = requestAnimationFrame(frame);
  }
  function start() {
    mode = "playing";
    overlay.hidden = true;
    play.disabled = restart.disabled = false;
    play.textContent = shared.pause;
    canvas.focus({ preventScroll: true });
    lastTime = performance.now();
    if (!(round instanceof Train)) request = requestAnimationFrame(frame);
  }
  function pause() {
    if (mode !== "playing") return;
    panel("paused");
  }
  play.onclick = () => mode === "ready" ? start() : pause();
  restart.onclick = () => {
    if (mode !== "playing") return void load(stage);
    panel("confirm");
  };
  primary.onclick = () => {
    if (mode === "end") void load(round.stars ? (stage + 1) % tiles.length : stage);
    else start();
  };
  retry.onclick = () => void load(stage);
  tiles.forEach((tile, i) => {
    tile.onclick = () => {
      void load(i);
      el("machine").scrollIntoView({ block: "nearest" });
    };
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });

  function input(action: number) {
    if (action < 0 || (mode !== "playing" && mode !== "ready")) return;
    if (mode === "ready") {
      start();
      if (round instanceof Camera) return;
    }
    if (round instanceof Market) {
      if (action >= 7) round.selected = action - 7;
      else {
        const served = round.served, score = round.score;
        const good = round.serve(action);
        board.lastDish = action;
        board.feedback = !good ? "−1 ♥" : served !== round.served ? `+${round.score - score}` : "";
        flashUntil = performance.now() + 280;
      }
    } else if (round instanceof Train) round.turn(action);
    else if (round instanceof Scarf) {
      if (!round.visit(action) && action !== round.path.at(-1)) {
        board.feedback = `→ #${round.numbers.get(round.next!)}`;
        flashUntil = performance.now() + 350;
      }
    } else if (round.marks[round.phase] === null) {
      const {x,y} = board.lens;
      board.capture(round, x, y);
      const points = round.snap(x, y);
      board.feedback = `${points} / 100`;
      flashUntil = performance.now() + 380;
    }
    lastDraw = performance.now();
    render();
    if (round.done) panel("end");
  }
  undo.onclick = () => {
    if (round instanceof Scarf && round.path.length > 1) input(round.path.at(-2)!);
  };
  function point(e: PointerEvent): Point {
    const rect = canvas.getBoundingClientRect();
    return { x: (e.clientX - rect.left) * width / rect.width, y: (e.clientY - rect.top) * height / rect.height };
  }
  canvas.onpointerdown = e => {
    if (pointer !== undefined || e.button !== 0 || !overlay.hidden) return;
    pointer = e.pointerId;
    canvas.setPointerCapture(pointer);
    canvas.focus({ preventScroll: true });
    const pos = point(e);
    if (round instanceof Camera) {
      board.lens = pos;
      input(0);
    } else if (round instanceof Market) input(marketAction(pos));
    else {
      board.cursor = lastCell = cellAt(pos, round.size);
      input(lastCell);
    }
  };
  canvas.onpointermove = e => {
    if (mode !== "playing") return;
    const pos = point(e);
    if (round instanceof Camera && e.pointerType === "mouse") board.lens = pos;
    if (round instanceof Scarf && pointer === e.pointerId) {
      const cell = cellAt(pos, round.size);
      if (cell >= 0 && cell !== lastCell) {
        lastCell = board.cursor = cell;
        input(cell);
      }
    }
  };
  canvas.onlostpointercapture = e => { if (pointer === e.pointerId) pointer = undefined; };
  canvas.onkeydown = e => {
    if (!overlay.hidden) return;
    const dir = ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"].indexOf(e.key);
    const space = e.code === "Space" || e.key === "Enter";
    if (round instanceof Market) {
      const action = "1234567qwe".indexOf(e.key.toLowerCase());
      if (action < 0 || e.repeat) return;
      input(action);
    } else if (round instanceof Camera) {
      if (space && !e.repeat) input(0);
      else if (dir >= 0) {
        board.lens.x = Math.max(0, Math.min(width, board.lens.x + [0, 20, 0, -20][dir]));
        board.lens.y = Math.max(0, Math.min(height, board.lens.y + [-20, 0, 20, 0][dir]));
        render();
      } else return;
    } else if (dir >= 0) {
      const origin = round instanceof Scarf ? round.path.at(-1)! : board.cursor < 0 ? round.start : board.cursor;
      const cell = neighbors(origin, round.size)[dir];
      if (cell >= 0) board.cursor = cell;
      if (round instanceof Scarf) input(cell);
      else render();
    } else if (space && round instanceof Train && !e.repeat) input(board.cursor);
    else if (e.key === "Backspace" && round instanceof Scarf) undo.click();
    else return;
    e.preventDefault();
  };
  root.onkeydown = e => {
    if (e.repeat || (e.code !== "KeyP" && e.key !== "Escape")) return;
    if (mode === "playing") pause();
    else if (mode === "paused" || mode === "confirm") start();
  };
  save.onclick = () => {
    if (!(round instanceof Camera)) return;
    const strip = document.createElement("canvas");
    strip.width = 1180; strip.height = 520;
    const c = strip.getContext("2d")!;
    c.fillStyle = "#fffbef"; c.fillRect(0, 0, 1180, 520);
    c.fillStyle = "#111a46";
    c.font = '900 32px "Pretendard Variable", sans-serif';
    c.fillText(`SEOUL E-LAND FC   /   ${root.dataset.title}    •    ${round.score} / 300`, 28, 55);
    for (let i = 0; i < 3; i++) {
      const x = 28 + i * 382;
      c.fillRect(x, 80, 360, 360);
      if (board.photos[i]) c.drawImage(board.photos[i], x, 80);
      c.fillText(`${t.scene[i]}   ${round.marks[i] ?? 0}`, x, 485, 346);
    }
    const link = document.createElement("a");
    link.download = `seoul-frame-${stage + 1}.png`;
    link.href = strip.toDataURL();
    link.click();
  };
  void load(stage);
}
