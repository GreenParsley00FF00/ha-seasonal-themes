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
    },
  };

  const haEl = () => document.querySelector("home-assistant");
  let sensorId;
  let huidig = "";
  let stijl, laag, rand;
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

  const TAU = Math.PI * 2;
  const tussen = (a, b) => a + Math.random() * (b - a);

  // ---- Sneeuwrand met ijspegels en hulst ----

  /** Vaste reeks willekeurige getallen: de rand verspringt niet bij opnieuw tekenen. */
  function reeks(zaad) {
    return () => {
      zaad = (zaad + 0x6d2b79f5) | 0;
      let t = Math.imul(zaad ^ (zaad >>> 15), 1 | zaad);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const g = (v) => Math.round(v * 10) / 10;

  /** Golvende lijn door punten op ongelijke afstand, van x=0 tot x=breedte. */
  function golf(breedte, rnd, min, max) {
    const p = [[0, min + rnd() * (max - min)]];
    while (p[p.length - 1][0] < breedte) {
      p.push([p[p.length - 1][0] + 26 + rnd() * 44, min + rnd() * (max - min)]);
    }
    let d = "";
    for (let i = 1; i < p.length; i++) {
      const m = (p[i - 1][0] + p[i][0]) / 2;
      d += ` C${g(m)} ${g(p[i - 1][1])} ${g(m)} ${g(p[i][1])} ${g(p[i][0])} ${g(p[i][1])}`;
    }
    return { begin: `0 ${g(p[0][1])}`, d, punten: p };
  }

  /** Hulstblad met stekels, van (0,0) naar (lengte,0). */
  function blad(lengte, breed) {
    const t = [0, 0.2, 0.42, 0.64, 0.84, 1];
    const b = [0, 0.8, 1, 0.9, 0.55, 0];
    const kant = (s, volgorde) =>
      volgorde
        .map((i, k) => {
          if (!k) return "";
          const j = volgorde[k - 1];
          const diep = Math.max(0.12, Math.min(b[i], b[j]) * 0.55 + 0.1);
          return `Q${g(((t[i] + t[j]) / 2) * lengte)} ${g(s * diep * breed)} ${g(t[i] * lengte)} ${g(s * b[i] * breed)}`;
        })
        .join(" ");
    return `M0 0 ${kant(-1, [0, 1, 2, 3, 4, 5])} ${kant(1, [5, 4, 3, 2, 1, 0])} Z`;
  }

  function hulst(x, y, schaal, draai) {
    const d = blad(27, 8);
    const eenBlad = (hoek, kleur) =>
      `<g transform="rotate(${hoek})"><path d="${d}" fill="${kleur}" stroke="#0d3b1e" stroke-width="0.7" stroke-linejoin="round"/>` +
      `<path d="M2 0H24M8 0l3-3.5M8 0l3 3.5M14 0l3-3.5M14 0l3 3.5" fill="none" stroke="#7fd69a" stroke-width="0.7" stroke-opacity="0.65"/></g>`;
    const bes = (bx, by, kleur) =>
      `<circle cx="${bx}" cy="${by}" r="3.7" fill="${kleur}" stroke="#7f1016" stroke-width="0.5"/>` +
      `<circle cx="${bx - 1.2}" cy="${by - 1.3}" r="1" fill="#fff" fill-opacity="0.85"/>`;
    return (
      `<g transform="translate(${g(x)} ${g(y)}) rotate(${g(draai)}) scale(${g(schaal)})">` +
      eenBlad(68, "#14602f") + eenBlad(158, "#1b7a3d") + eenBlad(20, "#1f8a45") +
      bes(-3.2, 0.5, "#dc2626") + bes(3.4, -0.6, "#ef4444") + bes(0.4, 5, "#c81e1e") + "</g>"
    );
  }

  const VERLOOP = (id, y1, y2) =>
    `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y1}" x2="0" y2="${y2}">` +
    `<stop stop-color="#ffffff"/><stop offset="0.55" stop-color="#f1f7fd"/><stop offset="1" stop-color="#c3dbf0"/></linearGradient>`;

  function tekenRand() {
    const x0 = zijbalkBreedte();
    const breedte = innerWidth - x0;
    const maat = `${x0}/${breedte}`;
    if (rand.maat === maat || breedte < 1) return;
    rand.maat = maat;
    const rnd = reeks(12);

    // Boven: sneeuw die over de bovenbalk hangt, ijspegels eronder, hulst erop.
    const onderkant = golf(breedte, rnd, 5, 14);
    let pegels = "";
    for (const [x, y] of onderkant.punten) {
      if (rnd() < 0.35) continue;
      const aantal = 1 + Math.floor(rnd() * 3);
      for (let i = 0; i < aantal; i++) {
        const px = x + (i - 1) * 6 + rnd() * 3;
        const b = 1.3 + rnd() * 1.1;
        const l = 6 + rnd() * 13;
        pegels += `M${g(px - b)} ${g(y - 3)}Q${g(px)} ${g(y + l * 0.3)} ${g(px)} ${g(y + l)}Q${g(px)} ${g(y + l * 0.3)} ${g(px + b)} ${g(y - 3)}Z`;
      }
    }
    let takjes = "";
    const stuks = Math.max(2, Math.round(breedte / 280));
    for (let i = 0; i < stuks; i++) {
      const x = ((i + 0.5) / stuks) * breedte + (rnd() - 0.5) * 70;
      takjes += hulst(x, 8, 0.8 + rnd() * 0.35, rnd() * 40 - 25);
    }
    const sneeuw = `M0 0L${onderkant.begin}${onderkant.d}V0Z`;
    rand.boven.style.left = rand.onder.style.left = `${x0}px`;
    rand.boven.innerHTML =
      `<svg width="${breedte}" height="46"><defs>${VERLOOP("sz-b", 0, 15)}` +
      `<linearGradient id="sz-i" gradientUnits="userSpaceOnUse" x1="0" y1="4" x2="0" y2="30"><stop stop-color="#d6efff" stop-opacity="0.95"/>` +
      `<stop offset="1" stop-color="#7dd3fc" stop-opacity="0.35"/></linearGradient></defs>` +
      `<path d="${pegels}" fill="url(#sz-i)"/><path d="${sneeuw}" transform="translate(0 1.8)" fill="#0f172a" fill-opacity="0.25"/>` +
      `<path d="${sneeuw}" fill="url(#sz-b)"/>${takjes}</svg>`;

    // Onder: een laag sneeuwduin met hulst in de hoek.
    const duin = golf(breedte, rnd, 12, 21);
    rand.onder.innerHTML =
      `<svg width="${breedte}" height="46"><defs>${VERLOOP("sz-o", 24, 46)}</defs><g transform="translate(0 12)">` +
      `<path d="M0 34L${duin.begin}${duin.d}V34Z" fill="url(#sz-o)" fill-opacity="0.92"/></g>` +
      hulst(breedte - 38, 33, 1, -12) + "</svg>";
  }

  // ---- Sneeuw in drie lagen, met windvlagen en ijskristallen ----

  function zacht(kleur) {
    const c = document.createElement("canvas");
    c.width = c.height = 48;
    const k = c.getContext("2d");
    const v = k.createRadialGradient(24, 24, 0, 24, 24, 24);
    v.addColorStop(0, kleur);
    v.addColorStop(0.35, kleur);
    v.addColorStop(1, `${kleur}00`);
    k.fillStyle = v;
    k.fillRect(0, 0, 48, 48);
    return c;
  }

  /** Zesarmig kristal; elke soort heeft eigen zijtakjes. */
  function kristal(kleur, soort) {
    const c = document.createElement("canvas");
    c.width = c.height = 96;
    const k = c.getContext("2d");
    k.translate(48, 48);
    k.strokeStyle = k.fillStyle = k.shadowColor = kleur;
    k.shadowBlur = 5;
    k.lineCap = "round";
    k.lineWidth = 3.6;
    const takken = [
      [[-16, 12], [-27, 9]],
      [[-12, 8], [-21, 11], [-31, 6]],
      [[-24, 13]],
    ][soort];
    for (let i = 0; i < 6; i++) {
      k.save();
      k.rotate((i / 6) * TAU);
      k.beginPath();
      k.moveTo(0, 0);
      k.lineTo(0, -39);
      for (const [op, lengte] of takken) {
        k.moveTo(-lengte * 0.8, op - lengte * 0.8);
        k.lineTo(0, op);
        k.lineTo(lengte * 0.8, op - lengte * 0.8);
      }
      if (soort === 2) {
        // ring van een zeshoek in het midden
        k.moveTo(0, -13);
        k.lineTo(13 * Math.sin(TAU / 6), -13 * Math.cos(TAU / 6));
      }
      k.stroke();
      k.restore();
    }
    k.beginPath();
    k.arc(0, 0, 4, 0, TAU);
    k.fill();
    return c;
  }

  const SNELHEID = [16, 30, 50];
  const WIND = [0.35, 0.7, 1.15];

  function startSneeuw(donker) {
    const canvas = document.createElement("canvas");
    canvas.className = "sneeuw";
    laag.append(canvas);
    const ctx = canvas.getContext("2d");
    const stip = zacht(donker ? "#ffffff" : "#6482aa");
    const kristallen = [0, 1, 2].map((s) => kristal(donker ? "#f0f9ff" : "#608cbe", s));
    const dim = donker ? 1 : 0.7;
    let w, h, vlokken, frame;
    let vorige = 0;
    let tijd = tussen(0, 100);
    let vlaag = 0;
    let doel = 0;
    let wacht = tussen(4, 9);

    const nieuw = (y) => {
      const lot = Math.random();
      const diepte = lot < 0.48 ? 0 : lot < 0.84 ? 1 : 2; // ver, midden, dichtbij
      const isKristal = diepte === 2 ? Math.random() < 0.55 : diepte === 1 && Math.random() < 0.12;
      return {
        x: tussen(-40, w + 40),
        y,
        diepte,
        soort: isKristal ? Math.floor(Math.random() * 3) : -1,
        maat: isKristal
          ? diepte === 2 ? tussen(8, 15) : tussen(5.5, 8)
          : [tussen(1.8, 3.4), tussen(3.4, 6), tussen(6, 9)][diepte],
        v: SNELHEID[diepte] * tussen(0.75, 1.3),
        fase: tussen(0, TAU),
        zwaai: tussen(6, 16) * (diepte + 1) * 0.5,
        helder: [tussen(0.3, 0.5), tussen(0.5, 0.8), tussen(0.7, 0.95)][diepte],
        glinster: Math.random() < 0.25 ? tussen(1.5, 3.5) : 0,
        hoek: tussen(0, TAU),
        draai: tussen(-0.7, 0.7),
      };
    };
    const maat = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      w = innerWidth;
      h = innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const aantal = Math.round(Math.min(220, Math.max(40, (w * h) / 7500)));
      vlokken = Array.from({ length: aantal }, () => nieuw(tussen(-20, h)));
    };
    const teken = (nu) => {
      frame = requestAnimationFrame(teken);
      if (nu - vorige < 30) return; // ongeveer 30 beelden per seconde
      const dt = Math.min(0.1, (nu - vorige) / 1000);
      vorige = nu;
      tijd += dt;

      // Af en toe een windvlaag die aanzwelt en weer gaat liggen.
      wacht -= dt;
      if (wacht <= 0) {
        doel = doel === 0 ? tussen(-40, 40) : 0;
        wacht = doel === 0 ? tussen(6, 14) : tussen(2.5, 5);
      }
      vlaag += (doel - vlaag) * Math.min(1, dt * 0.8);
      const wind = Math.sin(tijd * 0.07) * 12 + vlaag;

      ctx.clearRect(0, 0, w, h);
      for (const f of vlokken) {
        f.y += f.v * dt;
        f.x += (wind * WIND[f.diepte] + Math.sin(tijd * 0.9 + f.fase) * f.zwaai) * dt;
        f.hoek += f.draai * dt;
        if (f.y > h + 16) Object.assign(f, nieuw(-16));
        if (f.x < -50) f.x += w + 100;
        else if (f.x > w + 50) f.x -= w + 100;

        const glans = f.glinster ? 0.7 + 0.3 * Math.sin(tijd * f.glinster + f.fase) : 1;
        ctx.globalAlpha = f.helder * dim * glans;
        if (f.soort < 0) {
          ctx.drawImage(stip, f.x - f.maat, f.y - f.maat, f.maat * 2, f.maat * 2);
        } else {
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.hoek);
          ctx.drawImage(kristallen[f.soort], -f.maat, -f.maat, f.maat * 2, f.maat * 2);
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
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
    stopSneeuw = stijl = laag = rand = undefined;
  }

  function pasToe(thema, donker, sneeuw, metRand) {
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
      #seizoensthemas .rand { position: absolute; right: 0; }
      #seizoensthemas .boven { top: calc(var(--header-height, 56px) + env(safe-area-inset-top, 0px) - 1px); }
      #seizoensthemas .onder { bottom: 0; }
      #seizoensthemas svg { display: block; }`;
    document.head.append(stijl);

    laag = document.createElement("div");
    laag.id = "seizoensthemas";
    laag.setAttribute("aria-hidden", "true");
    document.body.append(laag);
    if (sneeuw) stopSneeuw = startSneeuw(donker);
    if (metRand) {
      rand = { boven: document.createElement("div"), onder: document.createElement("div"), maat: "" };
      rand.boven.className = "rand boven";
      rand.onder.className = "rand onder";
      laag.append(rand.boven, rand.onder);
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
    const metRand = !!s?.attributes.rand;
    const sleutel = naam && [naam, donker, sneeuw, metRand].join("|");
    if (sleutel !== huidig) {
      huidig = sleutel;
      pasToe(THEMAS[naam], donker, sneeuw, metRand);
    }
    if (rand) tekenRand();
  }

  setInterval(controleer, 1000);
  controleer();
})();
