// Seizoensthemas: tekent versiering over Home Assistant heen.
// Per apparaat instellen: open HA een keer met ?seizoen=uit, ?seizoen=rustig (geen sneeuw of
// vuurwerk) of ?seizoen=aan. De oude vorm ?kerst=... werkt ook nog.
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
