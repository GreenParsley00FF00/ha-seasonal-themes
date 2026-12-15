// Seizoensthemas: tekent versiering over Home Assistant heen.
// Per apparaat instellen: open HA een keer met ?kerst=uit, ?kerst=geensneeuw of ?kerst=aan
(() => {
  if (window.__seizoensthemas) return;
  window.__seizoensthemas = true;

  const OPSLAG = "seizoensthemas";
  const param = new URLSearchParams(location.search).get("kerst");
  if (["aan", "uit", "geensneeuw"].includes(param)) {
    try { localStorage.setItem(OPSLAG, param); } catch (e) { /* geen opslag */ }
  }
  let apparaat = param;
  try { apparaat = localStorage.getItem(OPSLAG) || param; } catch (e) { /* geen opslag */ }

  const THEMAS = {
    Kerst: {
      kleuren: {
        "--primary-color": "#e0474c",
        "--accent-color": "#2fa866",
        "--app-header-background-color": "#6d1220",
        "--app-header-text-color": "#ffffff",
        "--sidebar-selected-icon-color": "#ff6b6b",
        "--sidebar-selected-text-color": "#ff6b6b",
      },
      donker: "linear-gradient(180deg, #050b16 0%, #0a1728 60%, #14202e 100%) fixed",
      licht: "linear-gradient(180deg, #e3eef9 0%, #f7fbff 100%) fixed",
      lampjes: ["#ff4d4d", "#ffd54a", "#4ddb7f", "#4da6ff"],
    },
  };

  const haEl = () => document.querySelector("home-assistant");
  let sensorId;
  let huidig = "";
  let stijl, laag, slinger, lampKleuren;
  let stopSneeuw;

  function leesSensor(hass) {
    let s = sensorId && hass.states[sensorId];
    if (!s) {
      s = Object.values(hass.states).find(
        (x) => x.entity_id.startsWith("sensor.") && x.attributes.seizoensthemas
      );
      sensorId = s && s.entity_id;
    }
    return s;
  }

  function zijbalkBreedte() {
    const r = haEl()?.shadowRoot
      ?.querySelector("home-assistant-main")?.shadowRoot
      ?.querySelector("ha-sidebar")?.getBoundingClientRect();
    return r && r.left >= 0 && r.right < innerWidth / 2 ? Math.round(r.right) : 0;
  }

  function tekenSlinger() {
    const x0 = zijbalkBreedte();
    const breedte = innerWidth - x0;
    const sleutel = `${x0}/${breedte}`;
    if (slinger.dataset.maat === sleutel) return;
    slinger.dataset.maat = sleutel;
    const bogen = Math.max(2, Math.round(breedte / 190));
    const b = breedte / bogen;
    const diepte = 16;
    let pad = "M0 0";
    let lampen = "";
    let n = 0;
    for (let i = 0; i < bogen; i++) {
      pad += ` Q${(i + 0.5) * b} ${diepte * 2} ${(i + 1) * b} 0`;
      for (const t of [0.1, 0.3, 0.5, 0.7, 0.9]) {
        const x = (i + t) * b;
        const y = 4 * diepte * t * (1 - t);
        const kleur = lampKleuren[n % lampKleuren.length];
        lampen +=
          `<g class="lamp l${n % 4}" style="color:${kleur}">` +
          `<rect x="${x - 2}" y="${y - 1}" width="4" height="4" fill="#3b4a3f"/>` +
          `<ellipse cx="${x}" cy="${y + 8}" rx="4" ry="5.5" fill="currentColor"/></g>`;
        n++;
      }
    }
    slinger.style.left = `${x0}px`;
    slinger.innerHTML =
      `<svg width="${breedte}" height="44"><path d="${pad}" fill="none" ` +
      `stroke="#3f6b4c" stroke-width="1.5"/>${lampen}</svg>`;
  }

  function startSneeuw(donker) {
    const canvas = document.createElement("canvas");
    canvas.className = "sneeuw";
    laag.append(canvas);
    const ctx = canvas.getContext("2d");
    let w, h, vlokken, frame;
    let vorige = 0;
    const nieuw = (y) => ({
      x: Math.random() * w,
      y,
      r: 1 + Math.random() * 2.2,
      v: 18 + Math.random() * 32,
      fase: Math.random() * 6.28,
    });
    const maat = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      w = innerWidth;
      h = innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const aantal = Math.min(90, Math.round((w * h) / 16000));
      vlokken = Array.from({ length: aantal }, () => nieuw(Math.random() * h));
    };
    const teken = (nu) => {
      frame = requestAnimationFrame(teken);
      if (nu - vorige < 33) return; // ongeveer 30 beelden per seconde
      const dt = Math.min(0.1, (nu - vorige) / 1000);
      vorige = nu;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = donker ? "rgba(255,255,255,0.7)" : "rgba(110,150,200,0.6)";
      ctx.beginPath();
      vlokken.forEach((f, i) => {
        f.y += f.v * dt;
        f.x += Math.sin(nu / 1400 + f.fase) * 10 * dt;
        if (f.y > h + 5) f = vlokken[i] = nieuw(-5);
        ctx.moveTo(f.x + f.r, f.y);
        ctx.arc(f.x, f.y, f.r, 0, 6.2832);
      });
      ctx.fill();
    };
    maat();
    addEventListener("resize", maat);
    frame = requestAnimationFrame(teken);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("resize", maat);
      canvas.remove();
    };
  }

  function ruimOp() {
    if (stopSneeuw) stopSneeuw();
    stijl?.remove();
    laag?.remove();
    stopSneeuw = stijl = laag = slinger = undefined;
  }

  function pasToe(thema, donker, sneeuw, lampjes) {
    ruimOp();
    if (!thema) return;
    const regels = Object.entries(thema.kleuren)
      .map(([k, v]) => `${k}: ${v} !important;`)
      .join("");
    stijl = document.createElement("style");
    stijl.textContent = `
      html { ${regels} --lovelace-background: ${donker ? thema.donker : thema.licht} !important; }
      #seizoensthemas { position: fixed; inset: 0; z-index: 9999; pointer-events: none; overflow: hidden; }
      #seizoensthemas .sneeuw { position: absolute; inset: 0; width: 100%; height: 100%; }
      #seizoensthemas .slinger { position: absolute; top: calc(var(--header-height, 56px) + env(safe-area-inset-top, 0px)); }
      #seizoensthemas svg { display: block; overflow: visible; }
      #seizoensthemas .lamp { filter: drop-shadow(0 0 5px currentColor); animation: seizoen-knipper 3.2s ease-in-out infinite; }
      #seizoensthemas .l1 { animation-delay: -0.8s; }
      #seizoensthemas .l2 { animation-delay: -1.6s; }
      #seizoensthemas .l3 { animation-delay: -2.4s; }
      @keyframes seizoen-knipper { 50% { opacity: 0.35; } }
      @media (prefers-reduced-motion: reduce) { #seizoensthemas .lamp { animation: none; } }`;
    document.head.append(stijl);

    laag = document.createElement("div");
    laag.id = "seizoensthemas";
    laag.setAttribute("aria-hidden", "true");
    document.body.append(laag);
    if (sneeuw) stopSneeuw = startSneeuw(donker);
    if (lampjes) {
      lampKleuren = thema.lampjes;
      slinger = document.createElement("div");
      slinger.className = "slinger";
      laag.append(slinger);
    }
  }

  const rustig = matchMedia("(prefers-reduced-motion: reduce)");

  function controleer() {
    const hass = haEl()?.hass;
    if (!hass?.states) return;
    const s = leesSensor(hass);
    const naam = s && apparaat !== "uit" && THEMAS[s.state] ? s.state : "";
    const donker = hass.themes?.darkMode !== false;
    const sneeuw = !!s?.attributes.sneeuw && apparaat !== "geensneeuw" && !rustig.matches;
    const lampjes = !!s?.attributes.lampjes;
    const sleutel = naam && [naam, donker, sneeuw, lampjes].join("|");
    if (sleutel !== huidig) {
      huidig = sleutel;
      pasToe(THEMAS[naam], donker, sneeuw, lampjes);
    }
    if (slinger) tekenSlinger();
  }

  setInterval(controleer, 1000);
  controleer();
})();
