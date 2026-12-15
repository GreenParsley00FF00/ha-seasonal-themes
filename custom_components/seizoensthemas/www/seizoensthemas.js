// Seizoensthemas: tekent versiering over Home Assistant heen.
// Per apparaat instellen: open HA een keer met ?seizoen=uit, ?seizoen=rustig (geen bewegende
// effecten) of ?seizoen=aan. De oude vorm ?kerst=... werkt ook nog.
(() => {
  if (window.__seizoensthemas) return;
  window.__seizoensthemas = true;

  const OPSLAG = "seizoensthemas";
  const vraag = new URLSearchParams(location.search);
  const vertaal = (v) => (v === "geensneeuw" ? "rustig" : v); // waarde uit 0.1 en 0.2
  let apparaat = vertaal(vraag.get("seizoen") || vraag.get("kerst"));
  try {
    if (["aan", "uit", "rustig"].includes(apparaat)) localStorage.setItem(OPSLAG, apparaat);
    apparaat = vertaal(localStorage.getItem(OPSLAG)) || apparaat;
  } catch (e) { /* geen opslag */ }

  const THEMAS = {
    Valentijn: {
      kleuren: {
        "--primary-color": "#f43f6e",
        "--accent-color": "#f9a8d4",
        "--app-header-background-color": "#831239",
        "--app-header-text-color": "#ffffff",
        "--sidebar-selected-icon-color": "#fb7185",
        "--sidebar-selected-text-color": "#fb7185",
      },
      donker: "linear-gradient(180deg, #10050a 0%, #210a15 60%, #331022 100%) fixed",
      licht: "linear-gradient(180deg, #ffeef3 0%, #fffafb 100%) fixed",
      effect: startHartjes,
      rand: valentijnRand,
    },
    Carnaval: {
      kleuren: {
        "--primary-color": "#f59e0b",
        "--accent-color": "#22c55e",
        "--app-header-background-color": "#991b1b",
        "--app-header-text-color": "#ffffff",
        "--sidebar-selected-icon-color": "#facc15",
        "--sidebar-selected-text-color": "#facc15",
      },
      donker: "linear-gradient(180deg, #0a0710 0%, #161024 60%, #1c1a12 100%) fixed",
      licht: "linear-gradient(180deg, #fff7dc 0%, #fffdf5 100%) fixed",
      effect: startConfetti,
      rand: carnavalRand,
    },
    Pasen: {
      kleuren: {
        "--primary-color": "#4caf6d",
        "--accent-color": "#f472b6",
        "--app-header-background-color": "#2f6b45",
        "--app-header-text-color": "#ffffff",
        "--sidebar-selected-icon-color": "#86efac",
        "--sidebar-selected-text-color": "#86efac",
      },
      donker: "linear-gradient(180deg, #06100b 0%, #0c1d15 60%, #14291b 100%) fixed",
      licht: "linear-gradient(180deg, #eefbea 0%, #fffdf3 100%) fixed",
      effect: startBloesem,
      rand: paasRand,
    },
    Halloween: {
      kleuren: {
        "--primary-color": "#f97316",
        "--accent-color": "#a855f7",
        "--app-header-background-color": "#31184a",
        "--app-header-text-color": "#ffd8a8",
        "--sidebar-selected-icon-color": "#fb923c",
        "--sidebar-selected-text-color": "#fb923c",
      },
      donker: "linear-gradient(180deg, #08050d 0%, #150b21 60%, #26130f 100%) fixed",
      licht: "linear-gradient(180deg, #f6edff 0%, #fff4e8 100%) fixed",
      effect: startVleermuizen,
      rand: halloweenRand,
    },
    Sinterklaas: {
      kleuren: {
        "--primary-color": "#dc2626",
        "--accent-color": "#eab308",
        "--app-header-background-color": "#8b1a1a",
        "--app-header-text-color": "#ffe9a8",
        "--sidebar-selected-icon-color": "#fbbf24",
        "--sidebar-selected-text-color": "#fbbf24",
      },
      donker: "linear-gradient(180deg, #080a14 0%, #10142a 60%, #22131c 100%) fixed",
      licht: "linear-gradient(180deg, #fff3e6 0%, #fffaf3 100%) fixed",
      effect: startStrooigoed,
      rand: sinterklaasRand,
    },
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
      effect: startSneeuw,
      rand: kerstRand,
    },
    "Oud en nieuw": {
      kleuren: {
        "--primary-color": "#d9a520",
        "--accent-color": "#9775fa",
        "--app-header-background-color": "#1d1436",
        "--app-header-text-color": "#ffe9a8",
        "--sidebar-selected-icon-color": "#f5c542",
        "--sidebar-selected-text-color": "#f5c542",
      },
      donker: "linear-gradient(180deg, #05040d 0%, #100b24 60%, #1d1436 100%) fixed",
      licht: "linear-gradient(180deg, #f3effc 0%, #fffaf0 100%) fixed",
      effect: startVuurwerk,
      rand: nieuwjaarsRand,
    },
  };

  const haEl = () => document.querySelector("home-assistant");
  let sensorId;
  let huidig = "";
  let stijl, laag, rand;
  let stopEffect;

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
    rand.boven.style.left = rand.onder.style.left = `${x0}px`;
    rand.teken(breedte);
  }

  function kerstRand(breedte) {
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

  function startSneeuw(donker, factor) {
    const canvas = document.createElement("canvas");
    canvas.className = "effect";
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
      const aantal = Math.round(factor * Math.min(220, Math.max(40, (w * h) / 7500)));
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

  // ---- Oud en nieuw: gouden slinger met jaartal, en champagne ----

  const GOUD = (id, y1, y2) =>
    `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y1}" x2="0" y2="${y2}">` +
    `<stop stop-color="#fff3bf"/><stop offset="0.5" stop-color="#f5c542"/><stop offset="1" stop-color="#b7791f"/></linearGradient>`;

  function ster(x, y, r, vulling) {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const s = i % 2 ? r * 0.44 : r;
      const a = (i / 10) * TAU - TAU / 4;
      d += `${i ? "L" : "M"}${g(x + Math.cos(a) * s)} ${g(y + Math.sin(a) * s)}`;
    }
    return `<path d="${d}Z" fill="${vulling}" stroke="#8a5a12" stroke-width="0.6" stroke-linejoin="round"/>`;
  }

  function champagne(x, y, hoek) {
    return (
      `<g transform="translate(${x} ${y}) rotate(${hoek})"><path d="M0 0V20M-9 21H9" stroke="#a9b8cf" stroke-width="2" stroke-linecap="round"/>` +
      `<path d="M-8.6 -27Q-9 -5 0 0Q9 -5 8.6 -27Z" fill="#f5c542" fill-opacity="0.9"/>` +
      `<path d="M-9 -38Q-11 -5 0 0Q11 -5 9 -38Z" fill="#ffffff" fill-opacity="0.16" stroke="#a9b8cf" stroke-width="1.4"/>` +
      `<ellipse cy="-27" rx="8.6" ry="2" fill="#fff3bf"/>` +
      `<g fill="#fffbe6"><circle cx="-2" cy="-9" r="1.1"/><circle cx="3" cy="-15" r="1.3"/><circle cx="-3" cy="-20" r="1"/></g></g>`
    );
  }

  function nieuwjaarsRand(breedte) {
    const rnd = reeks(31);
    const nu = new Date();
    const jaar = String(nu.getFullYear() + (nu.getMonth() >= 6 ? 1 : 0));
    const midden = breedte / 2;

    let slingers = "";
    for (const [diepte, deel, dikte] of [[13, 210, 2.2], [20, 300, 1.2]]) {
      const n = Math.max(2, Math.round(breedte / deel));
      let d = "M0 0";
      for (let i = 0; i < n; i++) d += `Q${g(((i + 0.5) / n) * breedte)} ${diepte * 2} ${g(((i + 1) / n) * breedte)} 0`;
      slingers += `<path d="${d}" fill="none" stroke="#f5c542" stroke-width="${dikte}" stroke-opacity="0.85"/>`;
    }

    let hangers = "";
    const draad = (x, l) => `<path d="M${g(x)} 0V${g(l)}" stroke="#d9a93a" stroke-width="0.9" stroke-opacity="0.8"/>`;
    [...jaar].forEach((cijfer, i) => {
      const x = midden + (i - 1.5) * 27;
      const l = i % 2 ? 13 : 8;
      hangers +=
        draad(x, l + 3) +
        `<text x="${g(x)}" y="${l + 23}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="28" font-weight="700" style="font-variant-numeric:lining-nums" ` +
        `fill="url(#sz-g)" stroke="#6b4410" stroke-width="0.8">${cijfer}</text>`;
    });
    for (let x = 24; x < breedte - 10; x += 46 + rnd() * 34) {
      if (Math.abs(x - midden) < 78) continue; // plek voor het jaartal
      const l = 12 + rnd() * 20;
      const r = 4.5 + rnd() * 4;
      hangers += draad(x, l) + (rnd() < 0.7
        ? ster(x, l + r, r, "url(#sz-g)")
        : `<circle cx="${g(x)}" cy="${g(l + 4)}" r="4" fill="${rnd() < 0.5 ? "#c4b5fd" : "#e8eef7"}" stroke="#6d5a9c" stroke-width="0.5"/>`);
    }
    rand.boven.innerHTML = `<svg width="${breedte}" height="54"><defs>${GOUD("sz-g", 6, 40)}</defs>${slingers}${hangers}</svg>`;

    // Onder: een strook goudglitter en twee proostende glazen.
    let glitter = "";
    for (let i = 0; i < breedte / 7; i++) {
      const hoogte = rnd() * rnd() * 22;
      glitter += `<circle cx="${g(rnd() * breedte)}" cy="${g(89 - hoogte)}" r="${g(0.7 + rnd() * 1.4)}" fill="${rnd() < 0.75 ? "#f5c542" : "#fff3bf"}" fill-opacity="${g(0.9 - hoogte / 32)}"/>`;
    }
    rand.onder.innerHTML =
      `<svg width="${breedte}" height="90">${glitter}${champagne(breedte - 66, 62, 14)}${champagne(breedte - 34, 62, -14)}` +
      `<path d="M${breedte - 50} 12V4M${breedte - 60} 15L${breedte - 65} 8M${breedte - 40} 15L${breedte - 35} 8" stroke="#f5c542" stroke-width="1.8" stroke-linecap="round"/></svg>`;
  }

  // ---- Vuurwerk ----

  function startVuurwerk(donker, factor) {
    const canvas = document.createElement("canvas");
    canvas.className = "effect";
    laag.append(canvas);
    const ctx = canvas.getContext("2d");
    const palet = donker
      ? ["#ffd54a", "#ff6b8a", "#5ac8fa", "#b388ff", "#5ee6a8", "#ff9f43", "#fff3c4"]
      : ["#c98a00", "#d6336c", "#1c7ed6", "#7048e8", "#0ca678", "#e8590c", "#495057"];
    const gloed = new Map();
    const kies = (lijst) => lijst[Math.floor(Math.random() * lijst.length)];
    let w, h, frame;
    let vorige = 0;
    let wacht = 0.3;
    let raketten = [];
    let vonken = [];
    let flitsen = [];

    const maat = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      w = innerWidth;
      h = innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = "round";
    };
    const vuurAf = () => {
      raketten.push({
        x: tussen(w * 0.08, w * 0.92),
        y: h + 8,
        vx: tussen(-14, 14),
        vy: -tussen(0.55, 0.75) * h,
        doel: tussen(h * 0.14, h * 0.5),
        kleur: kies(palet),
      });
    };
    const knal = (r) => {
      const soort = kies(["bol", "bol", "dubbel", "ring", "wilg", "ster"]);
      const kracht = tussen(0.75, 1.25) * Math.min(1, Math.max(0.6, w / 1100));
      const aantal = { bol: 64, dubbel: 76, ring: 42, wilg: 54, ster: 60 }[soort];
      const tweede = kies(palet);
      const kantel = tussen(0.35, 1);
      for (let i = 0; i < aantal && vonken.length < 700; i++) {
        let hoek = tussen(0, TAU);
        let v = Math.sqrt(Math.random()) * 190;
        let kleur = r.kleur;
        let plat = 1;
        if (soort === "ring") {
          hoek = (i / aantal) * TAU;
          v = 165;
          plat = kantel;
        } else if (soort === "dubbel") {
          const binnen = i % 5 < 2;
          v = binnen ? tussen(60, 80) : tussen(155, 180);
          kleur = binnen ? tweede : r.kleur;
        } else if (soort === "ster") {
          hoek = (i / aantal) * TAU;
          v = 90 + 95 * Math.abs(Math.cos(hoek * 2.5));
        } else if (soort === "wilg") {
          v = tussen(50, 150);
          kleur = palet[0];
        }
        const duur = soort === "wilg" ? tussen(1.9, 2.8) : tussen(0.9, 1.6);
        vonken.push({
          x: r.x,
          y: r.y,
          vx: Math.cos(hoek) * v * kracht,
          vy: Math.sin(hoek) * v * kracht * plat,
          zwaarte: soort === "wilg" ? 70 : 42,
          rem: soort === "wilg" ? 1.1 : 1.5,
          leven: duur,
          duur,
          kleur,
          dik: tussen(1.3, 2.3),
          glitter: Math.random() < 0.25,
        });
      }
      flitsen.push({ x: r.x, y: r.y, leven: 0.35, kleur: r.kleur, r: 90 * kracht });
    };
    const streep = (x, y, vx, vy, lengte) => {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - vx * lengte, y - vy * lengte);
      ctx.stroke();
    };
    const teken = (nu) => {
      frame = requestAnimationFrame(teken);
      if (nu - vorige < 30) return; // ongeveer 30 beelden per seconde
      const dt = Math.min(0.1, (nu - vorige) / 1000);
      vorige = nu;
      wacht -= dt;
      if (wacht <= 0) {
        vuurAf();
        if (Math.random() < 0.25 * factor) vuurAf();
        wacht = tussen(1.3, 3.4) / factor;
      }
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = donker ? "lighter" : "source-over";

      flitsen = flitsen.filter((f) => (f.leven -= dt) > 0);
      for (const f of flitsen) {
        if (!gloed.has(f.kleur)) gloed.set(f.kleur, zacht(f.kleur));
        ctx.globalAlpha = (f.leven / 0.35) * 0.28;
        ctx.drawImage(gloed.get(f.kleur), f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
      }
      raketten = raketten.filter((r) => {
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.vy *= 1 - 0.45 * dt;
        if (r.y <= r.doel) {
          knal(r);
          return false;
        }
        ctx.globalAlpha = 0.8;
        ctx.strokeStyle = donker ? "#ffe9a8" : "#a86b00";
        ctx.lineWidth = 2;
        streep(r.x, r.y, r.vx, r.vy, 0.05);
        return true;
      });
      vonken = vonken.filter((v) => (v.leven -= dt) > 0);
      for (const v of vonken) {
        const rem = Math.max(0, 1 - v.rem * dt);
        v.vx *= rem;
        v.vy = v.vy * rem + v.zwaarte * dt;
        v.x += v.vx * dt;
        v.y += v.vy * dt;
        const rest = v.leven / v.duur;
        ctx.globalAlpha = Math.min(1, rest * 1.6) * (v.glitter && rest < 0.6 ? Math.random() : 0.9);
        ctx.strokeStyle = v.kleur;
        ctx.lineWidth = v.dik * (0.5 + rest * 0.5);
        streep(v.x, v.y, v.vx, v.vy, 0.09);
      }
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

  // ---- Gedeelde onderdelen voor de overige themas ----

  /** Plaatje van 64x64 uit SVG-paden rond (0,0): [pad, vulkleur, lijnkleur, lijndikte]. */
  function plaatje(...delen) {
    const c = document.createElement("canvas");
    c.width = c.height = 96;
    const k = c.getContext("2d");
    k.translate(48, 48);
    k.scale(1.45, 1.45);
    k.lineCap = k.lineJoin = "round";
    for (const [d, vul, lijn, dik] of delen) {
      const pad = new Path2D(d);
      if (vul) {
        k.fillStyle = vul;
        k.fill(pad);
      }
      if (lijn) {
        k.strokeStyle = lijn;
        k.lineWidth = dik || 2;
        k.stroke(pad);
      }
    }
    return c;
  }
  const rondje = (x, y, r) => `M${x - r} ${y}A${r} ${r} 0 1 0 ${x + r} ${y}A${r} ${r} 0 1 0 ${x - r} ${y}Z`;

  /**
   * Deeltjes die vallen (of stijgen, bij negatieve snelheid).
   * soorten: [plaatje, kleinste maat, grootste maat]; tuimel klapt ze om als papier;
   * opzij laat ze vliegen in plaats van vallen, met klappende vleugels.
   */
  function startDeeltjes(factor, o) {
    const canvas = document.createElement("canvas");
    canvas.className = "effect";
    laag.append(canvas);
    const ctx = canvas.getContext("2d");
    let w, h, lijst, frame;
    let vorige = 0;
    let tijd = tussen(0, 100);
    const nieuw = (overal) => {
      const [beeld, klein, groot] = o.soorten[Math.floor(Math.random() * o.soorten.length)];
      const maat = tussen(klein, groot);
      const v = tussen(o.snelheid[0], o.snelheid[1]) * (0.6 + (0.4 * maat) / groot);
      const kant = Math.random() < 0.5 ? -1 : 1;
      const p = { beeld, maat, v, kant, fase: tussen(0, TAU), hoek: tussen(0, TAU), draai: tussen(-1, 1) * (o.draai || 0) };
      if (o.opzij) {
        p.x = overal ? tussen(0, w) : kant > 0 ? -groot - tussen(0, w * 0.6) : w + groot + tussen(0, w * 0.6);
        p.y = tussen(h * 0.08, h * 0.7);
      } else {
        p.x = tussen(0, w);
        p.y = overal ? tussen(0, h) : v > 0 ? -groot : h + groot;
      }
      return p;
    };
    const maat = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      w = innerWidth;
      h = innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(o.hoogstens, Math.max(o.minstens, (w * h) / o.per));
      lijst = Array.from({ length: Math.max(1, Math.round(n * factor)) }, () => nieuw(true));
    };
    const teken = (nu) => {
      frame = requestAnimationFrame(teken);
      if (nu - vorige < 30) return; // ongeveer 30 beelden per seconde
      const dt = Math.min(0.1, (nu - vorige) / 1000);
      vorige = nu;
      tijd += dt;
      ctx.clearRect(0, 0, w, h);
      for (const p of lijst) {
        let sx = 1;
        let sy = 1;
        if (o.opzij) {
          p.x += p.v * p.kant * dt;
          p.y += Math.sin(tijd * 1.3 + p.fase) * 22 * dt;
          sy = 0.72 + 0.28 * Math.sin(tijd * 13 + p.fase);
          sx = 1.08 - 0.12 * Math.sin(tijd * 13 + p.fase);
          if (p.kant > 0 ? p.x > w + p.maat : p.x < -p.maat) Object.assign(p, nieuw(false));
        } else {
          p.y += p.v * dt;
          p.x += Math.sin(tijd * 0.9 + p.fase) * o.zwaai * dt;
          p.hoek += p.draai * dt;
          if (o.tuimel) sy = Math.cos(tijd * 3.2 + p.fase);
          if (p.v > 0 ? p.y > h + p.maat : p.y < -p.maat) Object.assign(p, nieuw(false));
        }
        ctx.globalAlpha = o.helder;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(o.opzij ? Math.sin(tijd + p.fase) * 0.15 : o.rechtop ? Math.sin(tijd + p.fase) * 0.25 : p.hoek);
        ctx.scale(sx, sy);
        ctx.drawImage(p.beeld, -p.maat, -p.maat, p.maat * 2, p.maat * 2);
        ctx.restore();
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

  const zet = (x, y, inhoud, schaal = 1, draai = 0) =>
    `<g transform="translate(${g(x)} ${g(y)}) rotate(${g(draai)}) scale(${g(schaal)})">${inhoud}</g>`;
  const doek = (breedte, hoogte, inhoud) => `<svg width="${breedte}" height="${hoogte}">${inhoud}</svg>`;

  /** Lijn met driehoekige vlaggetjes, in bogen over de hele breedte. */
  function vlaggetjes(breedte, kleuren, lijn) {
    const bogen = Math.max(2, Math.round(breedte / 230));
    const b = breedte / bogen;
    const punt = (i, t) => [(i + t) * b, 44 * t * (1 - t)];
    let koord = "M0 0";
    let s = "";
    let n = 0;
    for (let i = 0; i < bogen; i++) {
      koord += `Q${g((i + 0.5) * b)} 22 ${g((i + 1) * b)} 0`;
      for (let j = 0; j < 8; j++) {
        const [x1, y1] = punt(i, (j + 0.12) / 8);
        const [x2, y2] = punt(i, (j + 0.88) / 8);
        s += `<path d="M${g(x1)} ${g(y1)}L${g(x2)} ${g(y2)}L${g((x1 + x2) / 2)} ${g((y1 + y2) / 2 + 20)}Z" fill="${kleuren[n++ % kleuren.length]}" stroke="#000" stroke-opacity="0.18" stroke-width="0.6"/>`;
      }
    }
    return `${s}<path d="${koord}" fill="none" stroke="${lijn}" stroke-width="1.6"/>`;
  }

  /** Dingen aan een draadje, op wisselende hoogte; maak(i) geeft de tekening rond (0,0). */
  function hangers(breedte, rnd, afstand, lijn, maak, laagste = 18) {
    let s = "";
    let i = 0;
    for (let x = afstand * 0.5; x < breedte - 8; x += afstand * (0.8 + rnd() * 0.4)) {
      const l = 6 + rnd() * laagste;
      s += `<path d="M${g(x)} 0V${g(l)}" stroke="${lijn}" stroke-width="1" stroke-opacity="0.8"/>${zet(x, l, maak(i++), 1, rnd() * 16 - 8)}`;
    }
    return s;
  }

  // ---- Valentijn ----

  const HART = "M0 22C-30 2 -24 -20 -11 -20C-4 -20 0 -14 0 -10C0 -14 4 -20 11 -20C24 -20 30 2 0 22Z";
  const hart = (kleur) =>
    `<path d="${HART}" fill="${kleur}" stroke="#7f1239" stroke-opacity="0.5" stroke-width="1.4"/>` +
    `<path d="M-15 -8Q-15 -14 -10 -15" fill="none" stroke="#fff" stroke-opacity="0.7" stroke-width="2.6" stroke-linecap="round"/>`;

  function startHartjes(donker, factor) {
    const kleuren = donker ? ["#ff5c8a", "#ff8fb1", "#e11d48"] : ["#e11d48", "#f472b6", "#be123c"];
    return startDeeltjes(factor, {
      soorten: kleuren.map((k) => [plaatje([HART, k], ["M-15 -8Q-15 -14 -10 -15", null, "rgba(255,255,255,0.7)", 2.6]), 6, 17]),
      per: 22000, minstens: 14, hoogstens: 60, snelheid: [-48, -20], zwaai: 16, rechtop: true, helder: 0.75,
    });
  }

  function valentijnRand(breedte) {
    const rnd = reeks(14);
    const kleuren = ["#e11d48", "#fb7185", "#f9a8d4", "#be123c"];
    rand.boven.innerHTML = doek(breedte, 56, hangers(breedte, rnd, 46, "#fda4af", (i) => zet(0, 8, hart(kleuren[i % 4]), 0.34 + (i % 3) * 0.1)));
    let rij = "";
    for (let x = 10; x < breedte; x += 20 + rnd() * 16) rij += zet(x, 78 - rnd() * 8, hart(kleuren[Math.floor(rnd() * 4)]), 0.16 + rnd() * 0.16, rnd() * 50 - 25);
    const brief =
      `<rect x="-30" y="-20" width="60" height="40" rx="3" fill="#fff1f2" stroke="#be123c" stroke-width="1.2"/>` +
      `<path d="M-30 -18L0 6L30 -18M-30 19L-9 -1M30 19L9 -1" fill="none" stroke="#be123c" stroke-width="1.2"/>${zet(0, 4, hart("#e11d48"), 0.48)}`;
    rand.onder.innerHTML = doek(breedte, 86, rij + zet(breedte - 50, 56, brief, 1, -8));
  }

  // ---- Carnaval ----

  const ROOD_GEEL_GROEN = ["#ef4444", "#facc15", "#22c55e"];

  function startConfetti(donker, factor) {
    const soorten = [];
    for (const k of [...ROOD_GEEL_GROEN, donker ? "#ffffff" : "#a855f7"]) {
      soorten.push([plaatje(["M-17 -9H17V9H-17Z", k]), 5, 9], [plaatje([rondje(0, 0, 13), k]), 4, 8]);
    }
    for (const k of ROOD_GEEL_GROEN) soorten.push([plaatje(["M-26 0Q-19.5 -15 -13 0T0 0T13 0T26 0", null, k, 4]), 9, 14]);
    return startDeeltjes(factor, { soorten, per: 9000, minstens: 30, hoogstens: 170, snelheid: [35, 85], zwaai: 24, draai: 2.2, tuimel: true, helder: 0.85 });
  }

  function carnavalRand(breedte) {
    const rnd = reeks(11);
    rand.boven.innerHTML = doek(breedte, 46, vlaggetjes(breedte, ROOD_GEEL_GROEN, "#e5e7eb"));
    let snippers = "";
    for (let i = 0; i < breedte / 8; i++) {
      const x = rnd() * breedte;
      const y = 86 - rnd() * rnd() * 20;
      snippers += `<rect x="${g(x - 3)}" y="${g(y - 1.7)}" width="6" height="3.4" fill="${ROOD_GEEL_GROEN[i % 3]}" transform="rotate(${g(rnd() * 50 - 25)} ${g(x)} ${g(y)})"/>`;
    }
    const bel = (x, y) => `<circle cx="${x}" cy="${y}" r="5" fill="#fbbf24" stroke="#92400e"/><path d="M${x - 2.5} ${y + 1}H${x + 2.5}" stroke="#92400e"/>`;
    const zotskap =
      `<path d="M-24 14C-28 -6 -40 -12 -48 2C-46 -22 -24 -30 -8 -10Z" fill="#ef4444" stroke="#7f1d1d"/>` +
      `<path d="M24 14C28 -6 40 -12 48 2C46 -22 24 -30 8 -10Z" fill="#22c55e" stroke="#14532d"/>` +
      `<path d="M-24 14C-18 -14 -10 -26 0 -40C10 -26 18 -14 24 14Z" fill="#facc15" stroke="#854d0e"/>` +
      `<path d="M-27 12Q0 22 27 12V21Q0 31 -27 21Z" fill="#a855f7" stroke="#581c87"/>${bel(-48, 6)}${bel(48, 6)}${bel(0, -43)}`;
    rand.onder.innerHTML = doek(breedte, 90, snippers + zet(breedte - 58, 62, zotskap, 0.85, 6));
  }

  // ---- Pasen ----

  const PASTEL = ["#f9a8d4", "#fde68a", "#86efac", "#93c5fd", "#c4b5fd"];

  function startBloesem(donker, factor) {
    const BLAD = "M0 -22C15 -12 14 12 0 22C-14 12 -15 -12 0 -22Z";
    const bloem = (k) => plaatje(...[0, 1, 2, 3, 4].map((i) => {
      const a = (i / 5) * TAU;
      return [rondje(g(Math.cos(a) * 12), g(Math.sin(a) * 12), 9), k];
    }), [rondje(0, 0, 6), "#f59e0b"]);
    const kleuren = donker ? ["#fbcfe8", "#fde68a", "#ddd6fe"] : ["#f472b6", "#fbbf24", "#a78bfa"];
    const soorten = [];
    for (const k of kleuren) soorten.push([plaatje([BLAD, k]), 5, 10], [plaatje([BLAD, k]), 5, 9], [bloem(k), 7, 12]);
    return startDeeltjes(factor, { soorten, per: 17000, minstens: 18, hoogstens: 80, snelheid: [16, 40], zwaai: 28, draai: 0.9, helder: 0.75 });
  }

  let eiNummer = 0;
  function ei(kleur, band) {
    const id = `sz-ei${eiNummer++}`;
    const d = "M0 -14C8 -14 12 -2 12 4C12 11 7 15 0 15C-7 15 -12 11 -12 4C-12 -2 -8 -14 0 -14Z";
    return (
      `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${kleur}"/><g clip-path="url(#${id})">` +
      `<path d="M-14 4L-9 0L-4 4L1 0L6 4L11 0L16 4" fill="none" stroke="${band}" stroke-width="3.4"/>` +
      `<path d="M-14 -5H14M-14 10H14" stroke="#fff" stroke-opacity="0.8" stroke-width="1.8"/></g>` +
      `<path d="${d}" fill="none" stroke="#475569" stroke-opacity="0.5" stroke-width="0.8"/>`
    );
  }

  function paasRand(breedte) {
    const rnd = reeks(47);
    eiNummer = 0;
    rand.boven.innerHTML = doek(breedte, 60, hangers(breedte, rnd, 52, "#a3b18a", (i) => zet(0, 11, ei(PASTEL[i % 5], PASTEL[(i + 2) % 5]), 0.75)));
    let gras = "";
    for (let x = 0; x < breedte; x += 4 + rnd() * 4) {
      const l = 8 + rnd() * 13;
      const s = rnd() * 8 - 4;
      gras += `M${g(x - 1.8)} 90Q${g(x + s * 0.3)} ${g(90 - l * 0.6)} ${g(x + s)} ${g(90 - l)}Q${g(x + s * 0.5 + 1)} ${g(90 - l * 0.5)} ${g(x + 1.8)} 90Z`;
    }
    let eieren = "";
    for (let x = 50; x < breedte - 120; x += 110 + rnd() * 120) {
      const i = Math.floor(rnd() * 5);
      eieren += zet(x, 76, ei(PASTEL[i], PASTEL[(i + 2) % 5]), 0.85, rnd() * 24 - 12);
    }
    const oor = (x, draai) => zet(x, -24, `<ellipse cy="-14" rx="7" ry="20" fill="#f5efe6" stroke="#8b7d6b"/><ellipse cy="-12" rx="3.2" ry="13" fill="#f9a8d4"/>`, 1, draai);
    const haas =
      `${oor(-8, -10)}${oor(8, 14)}<ellipse cy="26" rx="22" ry="20" fill="#f5efe6" stroke="#8b7d6b"/>` +
      `<circle cy="-10" r="18" fill="#f5efe6" stroke="#8b7d6b"/><circle cx="-6.5" cy="-13" r="2.3" fill="#3f3a36"/><circle cx="6.5" cy="-13" r="2.3" fill="#3f3a36"/>` +
      `<circle cx="-11" cy="-5" r="3.4" fill="#fbcfe8"/><circle cx="11" cy="-5" r="3.4" fill="#fbcfe8"/>` +
      `<path d="M-2.4 -7H2.4L0 -4Z" fill="#db2777"/><path d="M0 -4Q-3 0 -5 -2M0 -4Q3 0 5 -2" fill="none" stroke="#3f3a36"/>`;
    rand.onder.innerHTML = doek(breedte, 90, `${eieren}${zet(breedte - 46, 62, haas, 0.78)}${zet(breedte - 82, 77, ei("#fde68a", "#f472b6"), 0.85, -8)}<path d="${gras}" fill="#4ade80" stroke="#15803d" stroke-width="0.5"/>`);
  }

  // ---- Halloween ----

  const VLEERMUIS =
    "M0 -6L4 -12L7 -5C14 -14 24 -14 31 -8C26 -6 24 0 24 6C20 2 15 3 12 8C9 5 4 6 0 12C-4 6 -9 5 -12 8C-15 3 -20 2 -24 6C-24 0 -26 -6 -31 -8C-24 -14 -14 -14 -7 -5L-4 -12Z";

  function startVleermuizen(donker, factor) {
    const beeld = plaatje([VLEERMUIS, donker ? "#6d4a9c" : "#2b1a3d", donker ? "#b794f4" : "#120a1c", 1.2], [`${rondje(-2.6, -4, 1.2)}${rondje(2.6, -4, 1.2)}`, "#ffb347"]);
    return startDeeltjes(factor, { soorten: [[beeld, 12, 30]], per: 70000, minstens: 5, hoogstens: 20, snelheid: [55, 130], opzij: true, helder: 0.85 });
  }

  function spinnenweb(straal) {
    const punt = (i, r) => {
      const a = (i / 4) * (TAU / 4);
      return `${g(Math.cos(a) * r)} ${g(Math.sin(a) * r)}`;
    };
    let d = "";
    for (let i = 0; i <= 4; i++) d += `M0 0L${punt(i, straal)}`;
    for (const ring of [0.25, 0.45, 0.66, 0.88]) {
      for (let i = 0; i < 4; i++) d += `M${punt(i, straal * ring)}Q${punt(i + 0.5, straal * ring * 0.82)} ${punt(i + 1, straal * ring)}`;
    }
    return `<path d="${d}" fill="none" stroke="#cbd5e1" stroke-opacity="0.65" stroke-width="1"/>`;
  }

  const SPIN =
    `<path d="M-3 4Q-11 -2 -13 6M-3 6Q-12 4 -13 12M3 4Q11 -2 13 6M3 6Q12 4 13 12" fill="none" stroke="#a78bca" stroke-width="1.3"/>` +
    `<ellipse cy="7" rx="5.4" ry="6.4" fill="#3b2553" stroke="#a78bca"/><circle cx="-1.8" cy="9" r="1" fill="#fb923c"/><circle cx="1.8" cy="9" r="1" fill="#fb923c"/>`;

  const POMPOEN =
    `<path d="M-2 -20Q-4 -30 5 -33L8 -28Q3 -27 4 -20Z" fill="#4d7c0f"/><ellipse cx="-13" rx="14" ry="19" fill="#ea580c" stroke="#7c2d12"/>` +
    `<ellipse cx="13" rx="14" ry="19" fill="#ea580c" stroke="#7c2d12"/><ellipse rx="14" ry="21" fill="#f97316" stroke="#7c2d12"/>` +
    `<path d="M-14 -3L-8 -12L-3 -3ZM14 -3L8 -12L3 -3ZM-16 5L-10 8L-6 5L-2 9L2 5L6 9L10 5L16 5Q10 16 0 16Q-10 16 -16 5Z" fill="#fde047"/>`;

  function halloweenRand(breedte) {
    const rnd = reeks(66);
    const spinnen = hangers(breedte - 160, rnd, 190, "#94a3b8", () => SPIN, 26);
    rand.boven.innerHTML = doek(breedte, 92, `${spinnenweb(62)}<g transform="translate(${breedte} 0) scale(-1 1)">${spinnenweb(54)}</g><g transform="translate(80 0)">${spinnen}</g>`);
    const heuvel = golf(breedte, rnd, 8, 20);
    let zerken = "";
    for (let x = 70; x < breedte - 180; x += 170 + rnd() * 160) {
      zerken += zet(x, 78, `<path d="M-11 12V-12Q-11 -22 0 -22Q11 -22 11 -12V12Z" fill="#64748b" stroke="#334155"/><path d="M0 -15V-3M-4 -11H4" stroke="#334155" stroke-width="1.8"/>`, 0.8 + rnd() * 0.3, rnd() * 14 - 7);
    }
    rand.onder.innerHTML = doek(breedte, 92, `${zerken}<g transform="translate(0 66)"><path d="M0 28L${heuvel.begin}${heuvel.d}V28Z" fill="#33204a" stroke="#6b4a94" stroke-width="1"/></g>${zet(breedte - 92, 72, POMPOEN, 0.62)}${zet(breedte - 44, 62, POMPOEN, 0.95)}`);
  }

  // ---- Sinterklaas ----

  function startStrooigoed(donker, factor) {
    const noot = (k, rnd) => plaatje([`M-15 -6Q-13 -17 0 -17Q15 -16 17 -2Q17 14 2 16Q-14 16 -17 4Z`, k, "#5b3413", 2], ["M-8 -8Q-2 -12 5 -9", null, "rgba(255,235,205,0.65)", 2.4], [rnd, null, "#6b3f18", 1.6]);
    const snoep = (k) => plaatje(["M-11 0L-27 -11L-24 0L-27 11ZM11 0L27 -11L24 0L27 11Z", k, "#fff", 1], [rondje(0, 0, 13), k, "#fff", 1.4], ["M-9 -7Q0 0 -6 10M1 -12Q9 -1 4 12", null, "rgba(255,255,255,0.75)", 2.6]);
    const a = noot("#a8652a", "M-5 3L1 6M6 2L9 6");
    const b = noot("#c17f3e", "M-7 5L-2 2M3 8L8 5");
    return startDeeltjes(factor, {
      soorten: [[a, 6, 11], [b, 6, 11], [a, 6, 10], [b, 7, 12], [snoep("#dc2626"), 9, 13], [snoep("#eab308"), 9, 13], [snoep("#2563eb"), 9, 13]],
      per: 17000, minstens: 18, hoogstens: 85, snelheid: [45, 95], zwaai: 8, draai: 1.8, helder: donker ? 0.85 : 0.9,
    });
  }

  const MIJTER =
    `<path d="M-17 16L-20 -6C-16 -20 -7 -28 0 -36C7 -28 16 -20 20 -6L17 16Z" fill="#dc2626" stroke="#7f1d1d"/>` +
    `<path d="M-18 8H18L17 16H-17ZM-3 -30H3V8H-3ZM-11 -13H11V-7H-11Z" fill="#fbbf24"/>`;
  const PAKJE = (k, lint) =>
    `<rect x="-14" y="-12" width="28" height="24" rx="2" fill="${k}" stroke="#00000055"/><path d="M0 -12V12M-14 0H14" stroke="${lint}" stroke-width="4"/>` +
    `<path d="M0 -12Q-12 -24 -10 -13ZM0 -12Q12 -24 10 -13Z" fill="${lint}" stroke="#00000044"/>`;

  function sinterklaasRand(breedte) {
    const rnd = reeks(5);
    const letters = "SINTERKLAAS";
    const slinger = hangers(breedte, rnd, 58, "#fbbf24", (i) => {
      if (i % 3 === 1) return zet(0, 17, MIJTER, 0.44);
      if (i % 3 === 2) return zet(0, 13, PAKJE(["#2563eb", "#16a34a", "#9333ea"][Math.floor(i / 3) % 3], "#fde68a"), 0.62);
      return `<text y="22" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="27" font-weight="700" fill="#7b4420" stroke="#e7b98a" stroke-width="0.9">${letters[(i / 3) % 11]}</text>`;
    }, 12);
    rand.boven.innerHTML = doek(breedte, 58, slinger);

    // Daken met schoorstenen en verlichte raampjes.
    let daken = "";
    let ramen = "";
    for (let x = -6; x < breedte; ) {
      const b = 44 + rnd() * 38;
      const h = 20 + rnd() * 16;
      const m = x + b / 2;
      const top = 90 - h;
      if (rnd() < 0.45) {
        // trapgevel
        daken += `M${g(x)} 90V${g(top)}h${g(b * 0.16)}v-7h${g(b * 0.16)}v-7h${g(b * 0.36)}v7h${g(b * 0.16)}v7h${g(b * 0.16)}V90Z`;
      } else {
        daken += `M${g(x)} 90V${g(top)}L${g(m)} ${g(top - 17)}L${g(x + b)} ${g(top)}V90ZM${g(x + b * 0.7)} ${g(top - 4)}v-15h8v20Z`;
      }
      for (const dx of [-b * 0.2, b * 0.2]) if (rnd() < 0.75) ramen += `<rect x="${g(m + dx - 3.5)}" y="${g(top + 5)}" width="7" height="9" rx="1" fill="#fcd34d"/>`;
      x += b;
    }
    rand.onder.innerHTML = doek(breedte, 92, `<path d="${daken}" fill="#4a2f3f" stroke="#8a5f70" stroke-width="0.9" stroke-linejoin="round"/>${ramen}${zet(breedte - 96, 80, PAKJE("#16a34a", "#fde68a"), 0.85)}${zet(breedte - 68, 76, PAKJE("#2563eb", "#fbbf24"), 1.1)}${zet(breedte - 32, 70, MIJTER, 1.2, 5)}`);
  }

  function ruimOp() {
    if (stopEffect) stopEffect();
    stijl?.remove();
    laag?.remove();
    stopEffect = stijl = laag = rand = undefined;
  }

  function pasToe(thema, o) {
    ruimOp();
    if (!thema) return;
    let regels = "";
    if (o.kleuren) for (const [k, v] of Object.entries(thema.kleuren)) regels += `${k}: ${v} !important;`;
    if (o.achtergrond) regels += `--lovelace-background: ${o.donker ? thema.donker : thema.licht} !important;`;
    stijl = document.createElement("style");
    stijl.textContent = `
      html { ${regels} }
      #seizoensthemas { position: fixed; inset: 0; z-index: 9999; pointer-events: none; overflow: hidden; }
      #seizoensthemas .effect { position: absolute; inset: 0; width: 100%; height: 100%; }
      #seizoensthemas .rand { position: absolute; right: 0; }
      #seizoensthemas .boven { top: calc(var(--header-height, 56px) + env(safe-area-inset-top, 0px) - 1px); }
      #seizoensthemas .onder { bottom: 0; }
      #seizoensthemas svg { display: block; }`;
    document.head.append(stijl);

    laag = document.createElement("div");
    laag.id = "seizoensthemas";
    laag.setAttribute("aria-hidden", "true");
    document.body.append(laag);
    if (o.effect) stopEffect = thema.effect(o.donker, DRUKTE[o.hoeveelheid] || 1);
    if (o.rand) {
      rand = { boven: document.createElement("div"), onder: document.createElement("div"), maat: "", teken: thema.rand };
      rand.boven.className = "rand boven";
      rand.onder.className = "rand onder";
      laag.append(rand.boven);
      if (o.onderrand) laag.append(rand.onder);
    }
  }

  const DRUKTE = { rustig: 0.5, normaal: 1, druk: 1.9 };
  const minderBeweging = matchMedia("(prefers-reduced-motion: reduce)");

  function controleer() {
    const hass = haEl()?.hass;
    if (!hass?.states) return;
    const s = leesSensor(hass);
    const naam = s && apparaat !== "uit" && THEMAS[s.state] ? s.state : "";
    const a = s?.attributes || {};
    const o = {
      donker: hass.themes?.darkMode !== false,
      effect: !!a.effect && apparaat !== "rustig" && !minderBeweging.matches,
      rand: !!a.rand,
      hoeveelheid: a.hoeveelheid,
      kleuren: a.kleuren !== false,
      achtergrond: a.achtergrond !== false,
      onderrand: a.onderrand !== false,
    };
    const sleutel = naam && naam + JSON.stringify(o);
    if (sleutel !== huidig) {
      huidig = sleutel;
      pasToe(THEMAS[naam], o);
    }
    if (rand) tekenRand();
  }

  setInterval(controleer, 1000);
  controleer();
})();
