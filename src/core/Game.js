import { AssetManager } from "./AssetManager.js";
import { AtlasRegistry } from "./AtlasRegistry.js";
import { AnimationController } from "../animation/AnimationController.js";
import { SpriteRenderer } from "../render/SpriteRenderer.js";

const NAME_STORAGE_KEY = "pixel_world_rebuild_player_name";

export function createGame({ canvas }) {
  const ctx = canvas.getContext("2d", { alpha: false });
  const assets = new AssetManager();
  let running = false, raf = 0, last = 0, data, registry, renderer;
  let pausedForName = false;

  const keys = new Set();
  const state = {
    name: localStorage.getItem(NAME_STORAGE_KEY) || "",
    x: 0,
    z: 0,
    walk: false,
    run: false,
    dir: 0,
    time: 0
  };

  const keydown = (e) => {
    if (pausedForName) return;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
      e.preventDefault();
    }
    keys.add(e.key.toLowerCase());
  };

  const keyup = (e) => {
    keys.delete(e.key.toLowerCase());
  };

  const triggerSparkle = () => {
    const clip = registry?.animation("vfx", "sparkle_burst");
    if (clip && vfxAnim) {
      vfxAnim.set(clip);
      vfxAnim.elapsed = 0;
      vfxAnim.finished = false;
    }
  };

  const bindTouch = () => {
    document.querySelectorAll("#mobile-controls [data-key], #action-controls [data-key]").forEach((btn) => {
      const k = btn.dataset.key;
      const down = (e) => {
        if (pausedForName) return;
        e.preventDefault();
        if (btn.setPointerCapture && e.pointerId != null) {
          try { btn.setPointerCapture(e.pointerId); } catch (_) {}
        }
        keys.add(k);
      };
      const up = (e) => {
        e.preventDefault();
        keys.delete(k);
      };
      btn.addEventListener("pointerdown", down);
      btn.addEventListener("pointerup", up);
      btn.addEventListener("pointercancel", up);
      btn.addEventListener("lostpointercapture", up);
    });

    const sparkleBtn = document.querySelector('#action-controls [data-action="sparkle"]');
    if (sparkleBtn) {
      sparkleBtn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        triggerSparkle();
      });
    }
  };

  const promptPlayerName = () => new Promise((resolve) => {
    const modal = document.querySelector("#name-modal");
    const form = document.querySelector("#name-form");
    const input = document.querySelector("#player-name-input");

    if (!modal || !form || !input) {
      state.name = state.name || "Player";
      resolve(state.name);
      return;
    }

    pausedForName = true;
    keys.clear();
    input.value = state.name;
    modal.classList.remove("hidden");
    setTimeout(() => input.focus(), 50);

    const onSubmit = (e) => {
      e.preventDefault();
      const cleanName = input.value.trim().slice(0, 16) || "Player";
      state.name = cleanName;
      localStorage.setItem(NAME_STORAGE_KEY, cleanName);
      form.removeEventListener("submit", onSubmit);
      modal.classList.add("hidden");
      pausedForName = false;
      resolve(cleanName);
    };

    form.addEventListener("submit", onSubmit);
  });

  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  let playerAnim, finnAnim, fishAnim, vfxAnim;

  function drawGround(w, h) {
    ctx.fillStyle = "#172c2c";
    ctx.fillRect(0, 0, w, h);
    const cx = w / 2, cy = h * 0.56, step = 44;
    for (let z = -12; z < 13; z++) {
      for (let x = -18; x < 19; x++) {
        const px = cx + (x - z) * step;
        const py = cy + (x + z) * step * 0.48;
        ctx.beginPath();
        ctx.moveTo(px, py - step * 0.48);
        ctx.lineTo(px + step, py);
        ctx.lineTo(px, py + step * 0.48);
        ctx.lineTo(px - step, py);
        ctx.closePath();
        ctx.fillStyle = ((x + z) & 1) ? "#29443b" : "#2d4b40";
        ctx.fill();
        ctx.strokeStyle = "rgba(130,170,125,.12)";
        ctx.stroke();
      }
    }
  }

  function render() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    drawGround(w, h);
    const cx = w / 2, cy = h * 0.56;
    const world = (x, z) => ({ x: cx + (x - z) * 44, y: cy + (x + z) * 21 });

    const oak = registry.staticSprite("world", "tree_oak");
    const bush = registry.staticSprite("world", "bush_berry");
    const rock = registry.staticSprite("world", "rock_boulder");
    const p = world(state.x, state.z);

    if (oak) renderer.drawStatic(oak, cx - 210, cy - 110, 112, 116);
    if (bush) renderer.drawStatic(bush, cx + 190, cy - 55, 58, 56);
    if (rock) renderer.drawStatic(rock, cx + 230, cy + 55, 54, 52);

    const finn = world(-2, 1);
    renderer.drawClip(finnAnim.clip, finnAnim.frame, finn.x, finn.y - 66, 0.62);
    renderer.drawClip(fishAnim.clip, fishAnim.frame, cx + 210, cy + 145, 0.42);

    // Chia đều frame theo 8 hướng nếu clip có directions
    let pf = playerAnim.frame;
    if (state.walk && playerAnim.clip?.directions?.length) {
      const slice = Math.max(1, Math.floor(playerAnim.clip.frameCount / playerAnim.clip.directions.length));
      pf = (state.dir * slice) + (playerAnim.frame % slice);
    }

    const drawX = p.x;
    const drawY = p.y - 126;
    renderer.drawClip(playerAnim.clip, pf, drawX, drawY, 0.72, state.dir === 2 || state.dir === 3);

    // Hiển thị tên phía trên nhân vật
    if (state.name) {
      ctx.save();
      ctx.font = "600 12px system-ui";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(9,18,22,.72)";
      const tw = ctx.measureText(state.name).width + 12;
      ctx.fillRect(drawX - tw / 2, drawY - 18, tw, 18);
      ctx.fillStyle = "#eef7ec";
      ctx.fillText(state.name, drawX, drawY - 5);
      ctx.restore();
    }

    if (vfxAnim.clip && !vfxAnim.finished) {
      renderer.drawClip(vfxAnim.clip, vfxAnim.frame, p.x, p.y - 80, 0.48);
    }

    // Top HUD
    ctx.fillStyle = "rgba(9,18,22,.78)";
    ctx.fillRect(14, 14, Math.min(360, w - 28), 58);
    ctx.fillStyle = "#e8f3e7";
    ctx.font = "600 14px system-ui";
    ctx.fillText(`PIXEL WORLD · ${state.name || "Player"}`, 28, 36);
    ctx.fillStyle = "#a9c7b3";
    ctx.font = "12px system-ui";
    ctx.fillText("WASD / Mũi tên: đi · Shift: chạy · ★: hiệu ứng", 28, 56);
  }

  function tick(now) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000 || 0, 0.05);
    last = now;

    if (!pausedForName) {
      const dx = (keys.has("d") || keys.has("arrowright") ? 1 : 0) - (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
      const dz = (keys.has("s") || keys.has("arrowdown") ? 1 : 0) - (keys.has("w") || keys.has("arrowup") ? 1 : 0);
      state.walk = !!(dx || dz);
      state.run = state.walk && keys.has("shift");

      if (state.walk) {
        const len = Math.hypot(dx, dz);
        const speed = state.run ? 3.8 : 2.4;
        state.x += (dx / len) * dt * speed;
        state.z += (dz / len) * dt * speed;
        const dirs = [[0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1], [1, 0], [1, 1]];
        const idx = dirs.findIndex(([a, b]) => a === Math.sign(dx) && b === Math.sign(dz));
        state.dir = idx >= 0 ? idx : (dz > 0 ? 0 : 4);
      }
    } else {
      state.walk = false;
      state.run = false;
    }

    const animName = state.walk
      ? (state.run && registry.animation("player", "run_8dir") ? "run_8dir" : "walk_8dir")
      : "idle";
    playerAnim.set(registry.animation("player", animName));
    playerAnim.update(dt);
    finnAnim.update(dt);
    fishAnim.update(dt);
    vfxAnim.update(dt);

    render();
    raf = requestAnimationFrame(tick);
  }

  async function start() {
    if (running) return;
    const indexUrl = new URL("../assets/metadata/index.json", import.meta.url).href;
    data = await assets.loadAnimationAtlas(indexUrl);
    registry = new AtlasRegistry(data);
    renderer = new SpriteRenderer(ctx);

    playerAnim = new AnimationController(registry.animation("player", "idle"));
    finnAnim = new AnimationController(registry.animation("npc_angler_finn", "idle"));
    fishAnim = new AnimationController(registry.animation("creatures_fish", "amber_swim"));
    vfxAnim = new AnimationController(registry.animation("vfx", "sparkle_burst"));

    window.addEventListener("keydown", keydown);
    window.addEventListener("keyup", keyup);
    bindTouch();
    window.addEventListener("resize", resize);
    resize();

    const hint = document.querySelector("#loading-status");
    if (hint) hint.remove();

    if (!state.name) {
      await promptPlayerName();
    }

    running = true;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(raf);
    window.removeEventListener("keydown", keydown);
    window.removeEventListener("keyup", keyup);
    window.removeEventListener("resize", resize);
  }

  return { start, stop };
}
