(() => {
  "use strict";

  const stage = document.getElementById("stage");
  const canvas = document.getElementById("fx");
  const ctx = canvas.getContext("2d");

  const state = {
    screen: 1,          // 1..6
    picks: {},          // {2: '🌸', 3:'cook_together', ...}
  };

  // ---------------------------
  // Canvas FX (confetti/petals/sparkles)
  // ---------------------------
  const FX = {
    dpr: Math.max(1, Math.min(2, window.devicePixelRatio || 1)),
    w: 0,
    h: 0,
    particles: [],
    running: false,
    lastT: 0,
  };

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    FX.w = Math.max(1, Math.floor(rect.width));
    FX.h = Math.max(1, Math.floor(rect.height));
    canvas.width = Math.floor(FX.w * FX.dpr);
    canvas.height = Math.floor(FX.h * FX.dpr);
    ctx.setTransform(FX.dpr, 0, 0, FX.dpr, 0, 0);
  }

  window.addEventListener("resize", () => {
    resizeCanvas();
  });

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function addParticles(kind, intensity = 1) {
    const cx = FX.w * rand(0.25, 0.75);
    const cy = FX.h * rand(0.18, 0.30);
    const base = Math.floor(42 * intensity);

    for (let i = 0; i < base; i++) {
      const p = {
        kind,
        x: cx + rand(-40, 40),
        y: cy + rand(-10, 10),
        vx: rand(-140, 140),
        vy: rand(-260, -80),
        g: rand(520, 860),
        rot: rand(0, Math.PI * 2),
        vr: rand(-6, 6),
        life: rand(0.9, 1.5),
        age: 0,
        size: rand(4, 9),
        alpha: 1,
        wobble: rand(0, Math.PI * 2),
      };
      FX.particles.push(p);
    }

    startFX();
  }

  function startFX() {
    if (FX.running) return;
    FX.running = true;
    FX.lastT = performance.now();
    requestAnimationFrame(tickFX);
  }

  function tickFX(t) {
    const dt = Math.min(0.033, (t - FX.lastT) / 1000);
    FX.lastT = t;

    ctx.clearRect(0, 0, FX.w, FX.h);

    const next = [];
    for (const p of FX.particles) {
      p.age += dt;
      const k = p.age / p.life;
      if (k >= 1) continue;

      p.vy += p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      p.wobble += dt * 6;

      p.alpha = (1 - k) * 0.95;

      drawParticle(p);
      next.push(p);
    }
    FX.particles = next;

    if (FX.particles.length > 0) {
      requestAnimationFrame(tickFX);
    } else {
      FX.running = false;
    }
  }

  function drawParticle(p) {
    ctx.save();
    ctx.globalAlpha = p.alpha;

    if (p.kind === "confetti") {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = `hsla(${Math.floor(rand(0, 360))}, 90%, 70%, 1)`;
      const w = p.size * 1.6;
      const h = p.size * 0.8;
      ctx.fillRect(-w / 2, -h / 2, w, h);
    }

    if (p.kind === "sparkles") {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      const r = p.size * 0.9;
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-r, 0); ctx.lineTo(r, 0);
      ctx.moveTo(0, -r); ctx.lineTo(0, r);
      ctx.stroke();
    }

    if (p.kind === "petals") {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot + Math.sin(p.wobble) * 0.6);
      ctx.fillStyle = `rgba(255, 190, 214, 0.92)`;
      const w = p.size * 1.2;
      const h = p.size * 1.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, w, h, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha *= 0.7;
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.beginPath();
      ctx.ellipse(-w * 0.25, -h * 0.2, w * 0.28, h * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function playEffect(effectKey) {
    if (effectKey === "confetti") addParticles("confetti", 1);
    if (effectKey === "sparkles") addParticles("sparkles", 0.85);
    if (effectKey === "petals") addParticles("petals", 1);
    if (effectKey === "petals_confetti") {
      addParticles("confetti", 0.85);
      addParticles("petals", 0.9);
    }
  }

  // ---------------------------
  // Screens data
  // ---------------------------
  const screens = {
    1: {
      title: "Небольшое путешествие начинается…",
      sub: "Пара шагов — и сюрприз.",
    },
    2: {
      title: "Перед тем как получить сюрприз, давай убедимся — ты действительно та самая Алёна?",
      options: [
        { value: "🌸", type: "icon", label: "🌸", effect: "petals_confetti" },
        { value: "🎨", type: "icon", label: "🎨", effect: "pulse" },
        { value: "📖", type: "icon", label: "📖", effect: "shimmer" },
      ],
    },
    3: {
      title: "Какой ужин тебе ближе?",
      options: [
        { value: "cook_together", type: "btn", text: "Готовим вместе", icon: "chefs2", effect: "sparkles" },
        { value: "cook_me", type: "btn", text: "Готовлю я", icon: "chef1", effect: "sparkles" },
      ],
    },
    4: {
      title: "Атмосфера вечера — это скорее…",
      options: [
        { value: "🕯", type: "icon", label: "🕯", effect: "sparkles" },
        { value: "✨", type: "icon", label: "✨", effect: "sparkles" },
        { value: "🌿", type: "icon", label: "🌿", effect: "sparkles" },
      ],
    },
    5: {
      title: "Кажется, вечер сложился. Хочешь узнать детали?",
      options: [
        { value: "want", type: "btn", text: "Хочу", effect: "confetti" },
        { value: "want_sure", type: "btn", text: "Хочу конечно", effect: "confetti" },
      ],
    },
    6: { title: "Готово ✨" }
  };

  // ---------------------------
  // SVGs
  // ---------------------------
  function foxSVG() {
    return `
      <svg width="220" height="220" viewBox="0 0 220 220" role="img" aria-label="Лисичка">
        <defs>
          <linearGradient id="fur" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#ffb45b"/>
            <stop offset="1" stop-color="#ff6a3d"/>
          </linearGradient>
          <linearGradient id="cream" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#fff2d9"/>
            <stop offset="1" stop-color="#ffd7b0"/>
          </linearGradient>
        </defs>

        <path d="M62 72 L40 35 Q68 40 80 62 Z" fill="url(#fur)" opacity="0.95"/>
        <path d="M158 72 L180 35 Q152 40 140 62 Z" fill="url(#fur)" opacity="0.95"/>
        <path d="M63 70 L51 48 Q67 50 75 64 Z" fill="#ffd1c1" opacity="0.9"/>
        <path d="M157 70 L169 48 Q153 50 145 64 Z" fill="#ffd1c1" opacity="0.9"/>

        <path d="M110 48
                 C78 48 52 72 52 106
                 C52 145 80 174 110 174
                 C140 174 168 145 168 106
                 C168 72 142 48 110 48Z"
              fill="url(#fur)"/>

        <path d="M71 112 C78 140 95 156 110 158 C92 166 69 150 63 130 C60 120 62 114 71 112Z"
              fill="rgba(255,255,255,0.10)"/>
        <path d="M149 112 C142 140 125 156 110 158 C128 166 151 150 157 130 C160 120 158 114 149 112Z"
              fill="rgba(255,255,255,0.10)"/>

        <path d="M110 88
                 C92 88 78 102 78 120
                 C78 145 93 162 110 162
                 C127 162 142 145 142 120
                 C142 102 128 88 110 88Z"
              fill="url(#cream)"/>

        <path d="M86 116 Q94 108 102 116" stroke="#1b1b28" stroke-width="6" stroke-linecap="round" fill="none"/>
        <path d="M118 116 Q126 108 134 116" stroke="#1b1b28" stroke-width="6" stroke-linecap="round" fill="none"/>

        <path d="M110 126
                 C106 126 103 129 103 133
                 C103 140 110 146 110 146
                 C110 146 117 140 117 133
                 C117 129 114 126 110 126Z"
              fill="#1b1b28"/>

        <path d="M98 146 Q110 156 122 146" stroke="rgba(27,27,40,0.75)" stroke-width="5" stroke-linecap="round" fill="none"/>

        <circle cx="164" cy="86" r="4" fill="rgba(255,255,255,0.55)"/>
        <circle cx="172" cy="96" r="2.6" fill="rgba(255,255,255,0.45)"/>
      </svg>
    `;
  }

  function chefsSVG(kind) {
    if (kind === "chefs2") {
      return `
        <svg width="44" height="44" viewBox="0 0 64 64" aria-hidden="true">
          <g fill="none" stroke="rgba(255,255,255,.9)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
            <path d="M18 30c-6 0-10-4-10-9 0-4 3-7 7-7 1-6 18-6 19 0 4 0 7 3 7 7 0 5-4 9-10 9"/>
            <path d="M13 48c1-8 9-11 19-11s18 3 19 11"/>
            <circle cx="24" cy="34" r="6"/>
            <circle cx="40" cy="34" r="6"/>
            <path d="M22 34h4M38 34h4"/>
          </g>
        </svg>
      `;
    }
    return `
      <svg width="44" height="44" viewBox="0 0 64 64" aria-hidden="true">
        <g fill="none" stroke="rgba(255,255,255,.9)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
          <path d="M18 30c-6 0-10-4-10-9 0-4 3-7 7-7 1-6 18-6 19 0 4 0 7 3 7 7 0 5-4 9-10 9"/>
          <circle cx="32" cy="38" r="9"/>
          <path d="M22 56c1-10 7-14 10-14s9 4 10 14"/>
          <path d="M29 38h6"/>
        </g>
      </svg>
    `;
  }

  // ---------------------------
  // Render helpers
  // ---------------------------
  function dotsHTML(active) {
    let out = `<div class="dots" aria-label="Прогресс">`;
    for (let i = 1; i <= 6; i++) {
      out += `<span class="dot ${i === active ? "active" : ""}" aria-hidden="true"></span>`;
    }
    out += `</div>`;
    return out;
  }

  function setScreen(n) {
    state.screen = n;
    render();
  }

  function resetAll() {
    state.screen = 1;
    state.picks = {};
    render();
  }

  function nextAllowed() {
    if (state.screen === 1) return true;
    if (state.screen >= 2 && state.screen <= 5) return Boolean(state.picks[state.screen]);
    return true;
  }

  function render() {
    resizeCanvas();
    stage.innerHTML = "";

    const s = state.screen;

    if (s === 1) renderIntro();
    if (s === 2) renderDragScreen(2);
    if (s === 3) renderDragScreen(3);
    if (s === 4) renderDragScreen(4);
    if (s === 5) renderDragScreen(5);
    if (s === 6) renderFinal();

    if (s === 1) {
      playEffect("sparkles");
      addParticles("sparkles", 0.55);
    }
    if (s === 6) {
      addParticles("confetti", 0.75);
      addParticles("sparkles", 0.45);
    }
  }

  function footerHTML({ showStart = false, showNext = false, nextText = "Дальше", showShare = false, showRestart = false } = {}) {
    const nextDisabled = showNext && !nextAllowed();

    return `
      <div class="footer">
        ${dotsHTML(state.screen)}
        <div class="actions">
          ${showStart ? `<button class="btn" data-action="start">Начать</button>` : ""}
          ${showNext ? `<button class="btn" data-action="next" ${nextDisabled ? "disabled" : ""}>${nextText}</button>` : ""}
          ${showShare ? `<button class="btn" data-action="share">Поделиться</button>` : ""}
          ${showRestart ? `<button class="btn" data-action="restart">С начала</button>` : ""}
        </div>
      </div>
    `;
  }

  // Screen 1
  function renderIntro() {
    const wrap = document.createElement("div");
    wrap.className = "block";
    wrap.innerHTML = `
      <h1 class="h1">${screens[1].title}</h1>
      <p class="sub">${screens[1].sub}</p>

      <div class="introWrap">
        <div class="artBox">
          <div style="transform: scale(0.95); opacity:.98;">
            ${foxSVG()}
          </div>
        </div>

        <div class="badge">
          <div class="badgeTitle">Алёна путешественница ✈️</div>
          <div class="badgeSmall">Мини-квест займёт меньше минуты.</div>
        </div>
      </div>

      ${footerHTML({ showStart: true })}
      <div class="toast">Нажми “Начать” — и поехали ✨</div>
    `;
    stage.appendChild(wrap);
    wrap.querySelector('[data-action="start"]').addEventListener("click", () => setScreen(2));
  }

  // Screens 2..5
  function renderDragScreen(n) {
    const cfg = screens[n];
    const picked = state.picks[n];
    const wrap = document.createElement("div");
    wrap.className = "block";

    wrap.innerHTML = `
      <h1 class="h1">${cfg.title}</h1>

      <div class="row two">
        <div class="panel">
          <div class="dropWrap">
            <div class="dropZone floaty" data-drop="true" aria-label="Зона для перетаскивания">
              ${picked ? `<div class="pickedPill">Выбрано ✓</div>` : ""}
              ${foxSVG()}
            </div>
            <p class="dropHint">перетащи сюда ✨</p>
          </div>
        </div>

        <div class="panel">
          <div class="options ${cfg.options?.every(o => o.type === "icon") ? "icons" : ""}">
            ${cfg.options.map(o => optionHTML(o)).join("")}
          </div>
          <div class="toast">Любой выбор подойдёт — тут нет неправильных ответов 🙂</div>
        </div>
      </div>

      ${footerHTML({ showNext: true })}
    `;

    stage.appendChild(wrap);

    wrap.querySelector('[data-action="next"]').addEventListener("click", () => {
      if (!nextAllowed()) return;
      setScreen(n + 1);
    });

    const dropEl = wrap.querySelector('[data-drop="true"]');
    const optionEls = Array.from(wrap.querySelectorAll("[data-option]"));

    optionEls.forEach((el) => {
      attachPointerDrag(el, dropEl, (value, meta) => onDropped(n, value, meta, dropEl, wrap));
      el.addEventListener("click", () => {
        const value = el.getAttribute("data-value");
        const meta = JSON.parse(el.getAttribute("data-meta"));
        onDropped(n, value, meta, dropEl, wrap);
      });
    });
  }

  function optionHTML(o) {
    const meta = { effect: o.effect || "sparkles", icon: o.icon || null, type: o.type };

    if (o.type === "icon") {
      return `
        <div class="option" role="button" tabindex="0"
             data-option="true"
             data-value="${escapeAttr(o.value)}"
             data-meta='${escapeAttr(JSON.stringify(meta))}'>
          <span class="emoji" aria-hidden="true">${o.label}</span>
        </div>
      `;
    }

    const iconHTML = o.icon ? `<span aria-hidden="true">${chefsSVG(o.icon)}</span>` : "";
    return `
      <div class="option btnlike" role="button" tabindex="0"
           data-option="true"
           data-value="${escapeAttr(o.value)}"
           data-meta='${escapeAttr(JSON.stringify(meta))}'>
        ${iconHTML}
        <div class="optText">
          <div class="label">${escapeHTML(o.text)}</div>
        </div>
      </div>
    `;
  }

  function escapeHTML(s) {
    return String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function escapeAttr(s) {
    return escapeHTML(s).replaceAll("\n", " ");
  }

  function onDropped(screenN, value, meta, dropEl, wrap) {
    state.picks[screenN] = value;

    const nextBtn = wrap.querySelector('[data-action="next"]');
    if (nextBtn) nextBtn.disabled = false;

    if (meta?.effect === "pulse") {
      dropEl.classList.remove("pulse");
      void dropEl.offsetWidth;
      dropEl.classList.add("pulse");
      playEffect("sparkles");
    } else if (meta?.effect === "shimmer") {
      dropEl.classList.remove("shimmer");
      void dropEl.offsetWidth;
      dropEl.classList.add("shimmer");
      playEffect("sparkles");
    } else if (meta?.effect === "confetti") {
      playEffect("confetti");
      addParticles("sparkles", 0.35);
    } else if (meta?.effect === "petals_confetti") {
      playEffect("petals_confetti");
      addParticles("sparkles", 0.25);
    } else {
      playEffect("sparkles");
      addParticles("confetti", 0.45);
    }

    const hasPill = dropEl.querySelector(".pickedPill");
    if (!hasPill) {
      const pill = document.createElement("div");
      pill.className = "pickedPill";
      pill.textContent = "Выбрано ✓";
      dropEl.appendChild(pill);
    }
  }

  // Pointer drag
  function attachPointerDrag(optionEl, dropEl, onSuccessDrop) {
    optionEl.style.touchAction = "none";

    let dragging = false;
    let pointerId = null;
    let ghost = null;

    const getMeta = () => {
      const value = optionEl.getAttribute("data-value");
      const meta = JSON.parse(optionEl.getAttribute("data-meta"));
      return { value, meta };
    };

    function makeGhost() {
      const { value, meta } = getMeta();
      ghost = document.createElement("div");
      ghost.className = "ghost";

      if (meta.type === "icon") {
        ghost.innerHTML = `<span class="emoji" aria-hidden="true">${escapeHTML(value)}</span>`;
      } else {
        const label = optionEl.querySelector(".label")?.textContent?.trim() || "Выбор";
        ghost.innerHTML = `
          ${meta.icon ? `<span aria-hidden="true">${chefsSVG(meta.icon)}</span>` : ""}
          <span class="label">${escapeHTML(label)}</span>
        `;
      }
      document.body.appendChild(ghost);
      return ghost;
    }

    function moveGhost(clientX, clientY) {
      if (!ghost) return;
      const pad = 16;
      ghost.style.transform = `translate(${clientX + pad}px, ${clientY + pad}px)`;
    }

    function overDrop(clientX, clientY) {
      const r = dropEl.getBoundingClientRect();
      return clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom;
    }

    optionEl.addEventListener("pointerdown", (e) => {
      dragging = true;
      pointerId = e.pointerId;
      optionEl.setPointerCapture(pointerId);

      makeGhost();
      moveGhost(e.clientX, e.clientY);

      dropEl.classList.remove("is-over");
    });

    optionEl.addEventListener("pointermove", (e) => {
      if (!dragging || e.pointerId !== pointerId) return;
      moveGhost(e.clientX, e.clientY);

      if (overDrop(e.clientX, e.clientY)) dropEl.classList.add("is-over");
      else dropEl.classList.remove("is-over");
    });

    function endDrag(e) {
      if (!dragging || e.pointerId !== pointerId) return;

      const isHit = overDrop(e.clientX, e.clientY);
      dropEl.classList.remove("is-over");

      if (ghost) {
        ghost.remove();
        ghost = null;
      }

      dragging = false;
      pointerId = null;

      if (isHit) {
        const { value, meta } = getMeta();
        onSuccessDrop(value, meta);
      }
    }

    optionEl.addEventListener("pointerup", endDrag);
    optionEl.addEventListener("pointercancel", endDrag);

    optionEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const { value, meta } = getMeta();
        onSuccessDrop(value, meta);
      }
    });
  }

  // Screen 6
  function renderFinal() {
    const wrap = document.createElement("div");
    wrap.className = "block";

    const finalText =
`Ты приглашена на домашний ужин.

📅 Дата: с 22 февраля
🕖 Время: обговаривается
🏠 Место: моя квартира

Буду рад провести этот вечер вместе.`;

    wrap.innerHTML = `
      <h1 class="h1">${screens[6].title}</h1>

      <div class="finalText">${escapeHTML(finalText)}</div>

      ${footerHTML({ showShare: true, showRestart: true })}
      <div class="toast">Можно отправить ссылку прямо отсюда.</div>
    `;

    stage.appendChild(wrap);

    wrap.querySelector('[data-action="restart"]').addEventListener("click", resetAll);

    wrap.querySelector('[data-action="share"]').addEventListener("click", async () => {
      const url = window.location.href;
      const shareData = { title: "Микро-Квиз", text: "Открытка-сюрприз ✨", url };

      try {
        if (navigator.share) {
          await navigator.share(shareData);
          addParticles("sparkles", 0.55);
        } else {
          await copyToClipboard(url);
          addParticles("sparkles", 0.55);
        }
      } catch {}
    });
  }

  async function copyToClipboard(text) {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }

  // Boot
  const ro = new ResizeObserver(() => resizeCanvas());
  ro.observe(document.querySelector(".card"));

  render();
})();
