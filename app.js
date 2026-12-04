const NT_TASK = {"silo": "nt-task-silo-leveling", "sacks": "nt-task-coffee-sacks", "picking": "nt-task-order-picking", "night": "nt-task-night-inventory", "unload": "nt-task-truck-unloading"};
const NT_AV = {"7741": "nt-avatar-rx7741", "2210": "nt-avatar-rx2210", "0093": "nt-avatar-rx0093", "5518": "nt-avatar-rx5518"};
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Customer / investor views ---------- */
  const views = { customer: document.getElementById("view-customer"), investor: document.getElementById("view-investor") };
  const navEl = document.querySelector(".nav");
  function setView(v, opts = {}) {
    if (!views[v]) v = "customer";
    document.body.dataset.view = v;
    Object.entries(views).forEach(([k, el]) => { el.hidden = k !== v; });
    document.querySelectorAll(".view-switch [data-switch]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.switch === v));
    document.querySelectorAll(".nav ul[data-for]").forEach((u) => { u.hidden = u.dataset.for !== v; });
    document.title = v === "investor" ? "Rerunn, investor view" : "Rerunn — every robot deserves an nth run";
    if (opts.hash !== false) history.replaceState(null, "", v === "investor" ? "#investor" : location.pathname);
    if (opts.scroll !== false) window.scrollTo({ top: 0, behavior: "instant" });
    navEl.classList.remove("open");
    document.querySelector(".menu-btn").setAttribute("aria-expanded", "false");
  }
  document.querySelectorAll("[data-switch]").forEach((b) => b.addEventListener("click", () => setView(b.dataset.switch)));
  document.querySelector("[data-home]").addEventListener("click", (e) => { e.preventDefault(); window.scrollTo({ top: 0 }); });
  // open the view that holds a deep-linked section
  const startHash = location.hash.slice(1);
  const target = startHash && document.getElementById(startHash);
  if (startHash === "investor" || (target && views.investor.contains(target))) {
    setView("investor", { hash: false, scroll: false });
    if (target) setTimeout(() => target.scrollIntoView(), 0);
  }
  // mobile menu
  const menuBtn = document.querySelector(".menu-btn");
  menuBtn.addEventListener("click", () => {
    const open = navEl.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open);
  });
  document.querySelectorAll(".nav nav a").forEach((a) => a.addEventListener("click", () => { navEl.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }));
  const fmt = (n) => n.toLocaleString("en-US");

  /* ---------- Photos: show a labeled placeholder until an image exists ---------- */
  function watchPhoto(img) {
    const fig = img.closest(".photo");
    if (!fig) return;
    const fail = () => fig.classList.add("missing");
    img.addEventListener("error", fail);
    img.addEventListener("load", () => fig.classList.remove("missing"));
    if (img.complete && img.naturalWidth === 0) fail();
  }

  /* ---------- Hero sequence ---------- */
  const stage = document.querySelector(".hero-stage");
  if (reduce) {
    stage.classList.add("is-on");
  } else {
    stage.classList.add("is-off");
    setTimeout(() => {
      stage.classList.remove("is-off");
      stage.classList.add("is-on");
    }, 1400);
  }

  /* ---------- Task scenes ---------- */
  const scenes = {
    silo: {
      name: "Silo leveling",
      alt: "A robot in a safety harness levels soybeans inside a silo while a supervisor watches from outside",
      desc: "Grain forms crusts and ridges inside a silo. People used to walk on it to break them up, and loose grain can swallow a person in seconds. Our robots do it tethered, while a supervisor watches from outside.",
      facts: [["Where", "Mato Grosso, Paraná, Bahia"], ["Season", "January to August"], ["Risk removed", "Engulfment and falls"], ["Robot setup", "Warehouse kit and tether"]],
    },
    sacks: {
      name: "Coffee sacks",
      alt: "A robot lifts a 60 kg coffee sack onto a stack for export",
      desc: "Coffee is stored in 60 kg sacks that are moved and stacked by hand, again and again, through the whole harvest. It is the job that wears out backs in coffee country.",
      facts: [["Where", "Espírito Santo, Minas Gerais"], ["Season", "April to September"], ["Load", "60 kg per sack"], ["Robot hours", "16 a day"]],
    },
    picking: {
      name: "Order picking",
      alt: "A robot takes a box from a shelf and places it in a tote in a distribution center",
      desc: "In distribution centers, robots take items from shelves and fill orders. Humanoids first did paid warehouse work in 2024; today picking keeps our robots busy between harvests.",
      facts: [["Where", "São Paulo, Rio de Janeiro"], ["Season", "All year, peak in Nov and Dec"], ["Customers", "Retail distribution centers"], ["Robot hours", "16 a day"]],
    },
    night: {
      name: "Night inventory",
      alt: "A robot scans pallets in a dark warehouse at night, lit only by its visor",
      desc: "Counting pallets at night, when nobody wants to work and the lights can stay off. The robot scans every pallet and the stock report is ready when the morning shift arrives.",
      facts: [["Where", "Every customer site"], ["When", "10 pm to 6 am"], ["Output", "Stock report by 6 am"], ["Lights needed", "None"]],
    },
    unload: {
      name: "Truck unloading",
      alt: "A robot carries a box from a truck to a conveyor at a loading dock",
      desc: "Unloading trucks and containers onto conveyors at the peak of the retail season, when warehouses cannot hire fast enough.",
      facts: [["Where", "São Paulo, Rio de Janeiro"], ["Season", "November and December"], ["Load", "Up to 25 kg per box"], ["Robots per truck", "Two"]],
    },
  };
  // preload task photos so switching is instant
  Object.keys(scenes).forEach((k) => { const i = new Image(); i.src = (NT_TASK[k] ? `images/${NT_TASK[k]}.webp` : `images/task-${k}.webp`); });

  const taskImg = document.getElementById("task-img");
  const taskFig = taskImg.closest("figure");
  const tabs = document.querySelectorAll(".task-tabs [role=tab]");
  function showTask(key) {
    const s = scenes[key];
    taskFig.classList.remove("missing");
    taskFig.dataset.name = "task-" + key;
    taskImg.classList.add("swap");
    const next = new Image();
    next.onload = next.onerror = () => {
      taskImg.src = (NT_TASK[key] ? `images/${NT_TASK[key]}.webp` : `images/task-${key}.webp`);
      taskImg.alt = s.alt;
      requestAnimationFrame(() => {
        taskImg.classList.remove("swap");
        if (!reduce) { taskImg.classList.remove("kb"); void taskImg.offsetWidth; taskImg.classList.add("kb"); }
      });
    };
    next.src = (NT_TASK[key] ? `images/${NT_TASK[key]}.webp` : `images/task-${key}.webp`);
    document.getElementById("task-name").textContent = s.name;
    document.getElementById("task-desc").textContent = s.desc;
    document.getElementById("task-facts").innerHTML = s.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
    tabs.forEach((t) => {
      const on = t.dataset.task === key;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      if (on) document.getElementById("panel-task").setAttribute("aria-labelledby", t.id);
    });
  }
  setupTabs(tabs, (t) => showTask(t.dataset.task));
  showTask("silo");

  function setupTabs(list, onSelect) {
    const arr = Array.from(list);
    arr.forEach((t, i) => {
      t.addEventListener("click", () => onSelect(t));
      t.addEventListener("keydown", (e) => {
        let j = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") j = (i + 1) % arr.length;
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = (i - 1 + arr.length) % arr.length;
        if (j !== null) { e.preventDefault(); arr[j].focus(); onSelect(arr[j]); }
      });
    });
  }

  /* ---------- Tile map of Brazil ---------- */
  const tiles = {
    RR: [1, 0], AP: [2, 0], RN: [5, 0],
    AM: [1, 1], PA: [2, 1], MA: [3, 1], CE: [4, 1], PB: [5, 1],
    AC: [0, 2], RO: [1, 2], MT: [2, 2], TO: [3, 2], PI: [4, 2], PE: [5, 2],
    MS: [2, 3], GO: [3, 3], BA: [4, 3], AL: [5, 3],
    DF: [3, 4], MG: [4, 4], SE: [5, 4],
    PR: [2, 5], SP: [3, 5], RJ: [4, 5], ES: [5, 5],
    SC: [2, 6], RS: [2, 7],
  };
  const stateNames = { MT: "Mato Grosso", GO: "Goiás", MS: "Mato Grosso do Sul", PR: "Paraná", SP: "São Paulo", BA: "Bahia", TO: "Tocantins", MA: "Maranhão", PI: "Piauí", RS: "Rio Grande do Sul", ES: "Espírito Santo", MG: "Minas Gerais", RJ: "Rio de Janeiro" };
  const FLEET = 3000;
  const months = [
    { m: "January", what: "Soy harvest in Mato Grosso, Goiás and Paraná, plus year-round distribution centers in São Paulo.", d: { MT: 1100, GO: 350, MS: 250, PR: 350, SP: 250 } },
    { m: "February", what: "Peak soy harvest in the Center-West.", d: { MT: 1200, GO: 400, MS: 300, PR: 400, SP: 250 } },
    { m: "March", what: "Soy moves north to Bahia, Tocantins and Maranhão, and south to Rio Grande do Sul.", d: { MT: 1000, GO: 300, PR: 300, BA: 300, TO: 150, MA: 150, RS: 200, SP: 250 } },
    { m: "April", what: "Last soy in the north and south. Conilon coffee starts in Espírito Santo.", d: { MT: 600, BA: 350, TO: 200, MA: 200, PI: 100, RS: 300, ES: 300, SP: 250 } },
    { m: "May", what: "The coffee harvest begins in Espírito Santo and Minas Gerais.", d: { ES: 700, MG: 700, BA: 200, RS: 200, SP: 250 } },
    { m: "June", what: "Coffee in full swing. Second-crop corn starts in Mato Grosso.", d: { ES: 700, MG: 800, MT: 600, GO: 200, SP: 250 } },
    { m: "July", what: "Coffee and second-crop corn at the same time. Our busiest month.", d: { ES: 600, MG: 800, MT: 700, GO: 250, MS: 150, PR: 150, SP: 250 } },
    { m: "August", what: "Corn in the Center-West and Paraná, last coffee lots in Minas Gerais.", d: { MG: 700, ES: 400, MT: 600, GO: 250, PR: 250, SP: 250 } },
    { m: "September", what: "Citrus and sugar warehouses in São Paulo. Many robots come in for rebuilds.", d: { MG: 500, ES: 200, SP: 1000, GO: 200, PR: 200 } },
    { m: "October", what: "Our yearly rebuild window. Wheat starts in Paraná and Rio Grande do Sul.", d: { SP: 1000, PR: 400, RS: 400, MG: 200 } },
    { m: "November", what: "Black Friday in São Paulo and Rio distribution centers. Wheat in the south.", d: { SP: 1100, RJ: 400, PR: 300, RS: 400, MT: 200 } },
    { m: "December", what: "Christmas peak in retail warehouses. Wheat storage in the south.", d: { SP: 1200, RJ: 500, MG: 200, RS: 400, PR: 200 } },
  ];
  const mapSvg = document.getElementById("tile-map");
  const S = 62, T = 58;
  let tileMarkup = "";
  for (const [k, [c, r]] of Object.entries(tiles)) {
    tileMarkup += `<g class="tile" id="t-${k}" transform="translate(${c * S} ${r * S})">
      <rect width="${T}" height="${T}" rx="6"/>
      <text x="${T / 2}" y="${k === "ES" ? 26 : 30}">${k}</text>
      <text class="count" x="${T / 2}" y="46"></text>
      ${k === "ES" ? `<circle cx="${T - 10}" cy="10" r="5" fill="#D71921"><title>Rebuild hub, Vitória</title></circle>` : ""}
    </g>`;
  }
  mapSvg.insertAdjacentHTML("beforeend", tileMarkup);

  function shade(n) {
    if (!n) return ["#FFFFFF", "#A3A3A3"];
    if (n < 250) return ["#DCDCDC", "#000000"];
    if (n < 500) return ["#A8A8A8", "#000000"];
    if (n < 800) return ["#4A4A4A", "#FFFFFF"];
    return ["#000000", "#FFFFFF"];
  }
  const slider = document.getElementById("month");
  function showMonth(i) {
    const mo = months[i];
    let working = 0;
    for (const k of Object.keys(tiles)) {
      const n = mo.d[k] || 0;
      working += n;
      const g = document.getElementById("t-" + k);
      const [bg, fg] = shade(n);
      g.querySelector("rect").setAttribute("fill", bg);
      g.querySelectorAll("text").forEach((t) => t.setAttribute("fill", fg));
      g.querySelector(".count").textContent = n ? fmt(n) : "";
    }
    document.getElementById("fleet-month").textContent = mo.m + " 2035";
    document.getElementById("fleet-working").textContent = fmt(working);
    document.getElementById("fleet-hub").textContent = fmt(FLEET - working);
    document.getElementById("fleet-what").textContent = mo.what;
    document.getElementById("fleet-list").innerHTML = Object.entries(mo.d)
      .sort((a, b) => b[1] - a[1])
      .map(([k, n]) => `<li><span>${stateNames[k]}</span><span>${fmt(n)}</span></li>`).join("");
    slider.setAttribute("aria-valuetext", mo.m + " 2035, " + fmt(working) + " robots working");
  }
  // Counter that rolls from its old value to the new one
  function rollNumber(el, to, ms = 700) {
    const from = +(el.dataset.v || el.textContent.replace(/[^0-9.-]/g, "")) || 0;
    el.dataset.v = to;
    if (reduce || from === to) { el.textContent = fmt(to); return; }
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(from + (to - from) * e));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  // Red dots travel from states that lose robots to states that gain them (one dot ≈ 100 robots)
  const flowLayer = document.createElementNS("http://www.w3.org/2000/svg", "g");
  mapSvg.appendChild(flowLayer);
  const centre = (k) => [tiles[k][0] * S + T / 2, tiles[k][1] * S + T / 2];
  function moveRobots(prev, next) {
    if (reduce || !prev) return;
    const delta = {};
    Object.keys(tiles).forEach((k) => { const d = (next.d[k] || 0) - (prev.d[k] || 0); if (d) delta[k] = d; });
    const working = (m) => Object.values(m.d).reduce((a, b) => a + b, 0);
    const hubD = working(prev) - working(next); // robots going into (+) or out of (−) the Vitória hub
    const out = [], into = [];
    Object.entries(delta).forEach(([k, d]) => (d < 0 ? out : into).push([k, Math.abs(d)]));
    if (hubD > 0) into.push(["ES", hubD]); else if (hubD < 0) out.push(["ES", -hubD]);
    let oi = 0, ii = 0, pairs = [];
    while (oi < out.length && ii < into.length) {
      const n = Math.min(out[oi][1], into[ii][1]);
      if (out[oi][0] !== into[ii][0]) pairs.push([out[oi][0], into[ii][0], n]);
      out[oi][1] -= n; into[ii][1] -= n;
      if (!out[oi][1]) oi++; if (!into[ii][1]) ii++;
    }
    pairs.forEach(([a, b, n]) => {
      const dots = Math.max(1, Math.min(6, Math.round(n / 100)));
      const [x0, y0] = centre(a), [x1, y1] = centre(b);
      const mx = (x0 + x1) / 2 - (y1 - y0) * 0.25, my = (y0 + y1) / 2 + (x1 - x0) * 0.25;
      for (let i = 0; i < dots; i++) {
        const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        c.setAttribute("r", 5); c.setAttribute("class", "flow-dot");
        flowLayer.appendChild(c);
        const anim = c.animate([
          { transform: `translate(${x0}px, ${y0}px)`, opacity: 0 },
          { transform: `translate(${mx}px, ${my}px)`, opacity: 1, offset: 0.5 },
          { transform: `translate(${x1}px, ${y1}px)`, opacity: 0 },
        ], { duration: 1100, delay: i * 90, easing: "ease-in-out", fill: "both" });
        anim.onfinish = () => { c.remove(); const g = document.getElementById("t-" + b); g.classList.remove("pulse"); void g.getBBox(); g.classList.add("pulse"); };
      }
    });
  }
  let shownMonth = null;
  const baseShowMonth = showMonth;
  function goMonth(i) {
    const prev = shownMonth;
    baseShowMonth(i);
    shownMonth = months[i];
    let w = 0; Object.values(months[i].d).forEach((n) => (w += n));
    rollNumber(document.getElementById("fleet-working"), w);
    rollNumber(document.getElementById("fleet-hub"), FLEET - w);
    moveRobots(prev, months[i]);
  }
  // Autoplay: the year plays once the map is on screen; touching the slider takes over
  const playBtn = document.getElementById("fleet-play");
  let timer = null, userTook = false;
  function play(on) {
    clearInterval(timer); timer = null;
    playBtn.setAttribute("aria-pressed", on);
    playBtn.textContent = on ? "Pause" : "Play the year";
    if (!on) return;
    timer = setInterval(() => { slider.value = (+slider.value + 1) % 12; goMonth(+slider.value); }, 1800);
  }
  playBtn.addEventListener("click", () => { userTook = true; play(!timer); });
  slider.addEventListener("input", () => { userTook = true; play(false); goMonth(+slider.value); });
  slider.value = 0;
  goMonth(0);
  if (!reduce) {
    new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting && !userTook && !timer) play(true);
      if (!e.isIntersecting && timer) play(false);
    }), { threshold: 0.5 }).observe(document.querySelector(".fleet-ui"));
  }

  /* ---------- Robot profiles ---------- */
  const avatar = (id) => `<img src="${NT_AV[id.slice(3)] ? `images/${NT_AV[id.slice(3)]}.webp` : `images/avatar-${id.slice(3)}.webp`}" alt="" width="144" height="144" loading="lazy">`;
  const profiles = [
    { id: "RX-7741", head: "Coffee warehouse hand", open: "Open to night shifts", runs: [["Run 1", "2031–2034", "Moved totes in a fulfillment center, Ohio"], ["Run 2", "2035–", "Cooperative warehouse, Venda Nova do Imigrante, ES", true]], skills: ["60 kg sacks", "Night inventory", "Portuguese voice commands"] },
    { id: "RX-2210", head: "Silo operator", open: "Booked through August", runs: [["Run 1", "2030–2033", "Fed parts to a car assembly line, Germany"], ["Run 2", "2034–", "Grain silos, Sorriso, MT, then Paraná and Rio Grande do Sul", true]], skills: ["Warehouse kit certified", "Grain leveling", "Tethered work"] },
    { id: "RX-0093", head: "Bakery helper", open: "Sold for a third run", closed: true, runs: [["Run 1", "2029–2032", "Assembled electronics, Shenzhen"], ["Run 2", "2033–2035", "Rerunn fleet, coffee and soy warehouses"], ["Run 3", "2035–", "Family bakery, Marechal Floriano, ES", true]], skills: ["Dough handling", "Shelf restocking", "Gentle with customers"] },
    { id: "RX-5518", head: "Retired for good", open: "Recycled", closed: true, off: true, runs: [["Run 1", "2028–2031", "Loading docks, Texas"], ["Run 2", "2033–2035", "Rerunn fleet, grain warehouses in Goiás"], ["End", "2035", "4.1 kg of copper and 1.2 kg of magnets recovered", true]], skills: ["26,800 working hours", "Parts reused in 6 robots"] },
  ];
  document.getElementById("profile-grid").innerHTML = profiles.map((p) => `
    <article class="profile">
      <div class="avatar photo" data-name="avatar-${p.id.slice(3)}">${avatar(p.id)}</div>
      <div>
        <h3>${p.id}</h3>
        <p class="headline">${p.head}</p>
        <span class="open ${p.closed ? "closed" : ""}">${p.open}</span>
      </div>
      <ul class="runs">${p.runs.map(([r, y, w, now]) => `<li class="${now ? "now" : ""}"><b>${r}</b><span>${y}, ${w}</span></li>`).join("")}</ul>
      <div class="skills">${p.skills.map((s) => `<span>${s}</span>`).join("")}</div>
    </article>`).join("");

  /* ---------- Scenarios + live unit economics (same model as the Python file used for the case) ---------- */
  const SHIFT = 1947 * 1.8; // cost of one warehouse shift per month, 2026 reais
  const sc = {
    optimistic: {
      world: "Robot brains run on any body, retired humanoids flood the market, and Brazil’s remanufacturing rule arrives early. The real holds at R$ 5 per dollar.",
      p: { capex: 32500, rent: 3200, util: 90, rph: 1.1, life: 5, resale: 15000, on: 800, off: 300, fleet: 6000 },
      take: "Everything breaks our way. Growth is limited by how fast we can rebuild robots, not by demand.",
    },
    base: {
      world: "Retired humanoids sell for about US$5,000, a robot is 80% as productive as a person per hour, and the real trades at R$ 5.50 per dollar.",
      p: { capex: 46750, rent: 2800, util: 80, rph: 1.25, life: 4, resale: 12000, on: 900, off: 300, fleet: 3000 },
      take: "A healthy rental business. Each robot pays for itself in under three years and earns about 1.8 times its cost over its second run, counting resale.",
    },
    pessimistic: {
      world: "Retired robots stay expensive, the real weakens to R$ 6 per dollar, and robots stay slower than people for longer.",
      p: { capex: 66000, rent: 2300, util: 65, rph: 1.5, life: 4, resale: 6000, on: 1000, off: 350, fleet: 1200 },
      take: "No single fix saves this world. Charging R$ 3,000, keeping robots for six years and keeping them busy 75% of the time, all together, bring the return back to 15% with a 3.9-year payback. We have to be good at all three.",
    },
    cheapnew: {
      world: "New humanoids drop to about US$10,000, so fleets abroad sell retired ones for US$2,000. Customers could rent new robots, so we cut our rent to R$ 2,300.",
      p: { capex: 30250, rent: 2300, util: 80, rph: 1.25, life: 4, resale: 6000, on: 900, off: 300, fleet: 3000 },
      take: "Cheaper new robots squeeze our rent, but they make retired ones even cheaper to buy, so the return goes up, not down. Each robot still pays back in 2.4 years. The real threat is not cheap robots; it is robots we cannot update.",
    },
    doom: {
      world: "Manufacturers lock new brains to new bodies, Brazil blocks used imports, and our robots are stuck with old intelligence. The real falls to R$ 7 per dollar.",
      p: { capex: 98000, rent: 1800, util: 50, rph: 2, life: 3, resale: 2000, on: 1300, off: 400, fleet: 300 },
      take: "Owning robots stops making sense, so we stop owning them. Plan B: sell what is hard to copy — certification, the warehouse kit, field maintenance, and the software that moves fleets with the harvest — to whoever still runs robots in Brazil.",
    },
  };
  const money = (n) => "R$ " + fmt(Math.round(n));
  let cur = sc.base;
  function irr(cfs) {
    const f = (r) => cfs.reduce((a, c, i) => a + c / Math.pow(1 + r, i), 0);
    let lo = -0.99, hi = 3;
    if (f(lo) < 0) return null;
    for (let k = 0; k < 120; k++) { const m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  function compute() {
    const p = cur.p, capex = p.capex, rent = p.rent, u = p.util / 100;
    document.getElementById("out-capex").textContent = money(capex);
    document.getElementById("out-rent").textContent = money(rent);
    document.getElementById("out-util").textContent = Math.round(u * 100) + "%";
    const rev = rent * 12 * u, opex = p.on * 12 * u + p.off * 12 * (1 - u), c = rev - opex;
    const payback = c > 0 ? capex / c : Infinity;
    const cfs = [-capex]; for (let y = 1; y <= p.life; y++) cfs.push(c + (y === p.life ? p.resale : 0));
    const r = irr(cfs), mult = (c * p.life + p.resale) / capex;
    const people = (2 / p.rph) * SHIFT, cheaper = 1 - rent / people;
    const revenue = p.fleet * rev;
    const pbText = payback > 15 ? "Never" : payback.toFixed(1) + " years";
    const cls = (good, bad) => (good ? "good" : bad ? "bad" : "");
    document.getElementById("sc-metrics").innerHTML = [
      ["Payback per robot", pbText, cls(payback <= 3, payback > p.life)],
      ["Yearly return per robot", r === null ? "Below −99%" : Math.round(r * 100).toString().replace("-", "−") + "%", cls(r !== null && r >= 0.15, r === null || r < 0)],
      ["Money back over its run", mult.toFixed(1) + "×", cls(mult >= 1.5, mult < 1)],
      ["Earned per robot per year", money(c), cls(false, c <= 0)],
      ["Cheaper than the same work by people", Math.round(cheaper * 100) + "%", cls(false, cheaper < 0)],
      ["Revenue in 2035, " + fmt(p.fleet) + " robots", "R$ " + (revenue / 1e6).toFixed(revenue < 1e7 ? 1 : 0) + " m", ""],
    ].map(([k, v, c2]) => `<div><dt>${k}</dt><dd class="${c2}">${v}</dd></div>`).join("");
    // payback against the robot's working life with us
    const span = p.life + 1;
    document.getElementById("life-scale").innerHTML = Array.from({ length: span + 1 }, (_, i) => `<span>${i === 0 ? "Bought" : i + "y"}</span>`).join("");
    const pct = Math.min(100, (payback / span) * 100);
    const fill = document.getElementById("life-fill");
    fill.style.width = pct + "%"; fill.classList.toggle("late", payback > p.life);
    document.getElementById("life-mark").style.left = `calc(${(p.life / span) * 100}% - 1px)`;
    document.getElementById("life-cap").textContent = payback > p.life
      ? `It does not pay for itself before it leaves our fleet in year ${p.life}.`
      : `Pays for itself in ${payback.toFixed(1)} years, then earns for ${(p.life - payback).toFixed(1)} more years before its third run.`;
    document.getElementById("calc-note").textContent = `Also in this scenario: a ${p.life}-year life with us, a ${money(p.resale)} resale and running costs of ${money(p.on)} a month while rented. All in 2026 reais.`;
  }
  const scTabs = document.querySelectorAll(".scenario-tabs [role=tab]");
  function showScenario(key) {
    cur = sc[key];
    document.getElementById("sc-world").textContent = cur.world;
    document.getElementById("sc-take").textContent = cur.take;
    scTabs.forEach((t) => {
      const on = t.dataset.sc === key;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      if (on) document.getElementById("sc-panel").setAttribute("aria-labelledby", t.id);
    });
    compute();
  }
  setupTabs(scTabs, (t) => showScenario(t.dataset.sc));
  showScenario("base");

  document.querySelectorAll(".photo img").forEach(watchPhoto);

  /* ---------- Why now: robot rent falls below the cost of a shift (drawn as you scroll) ---------- */
  (function crossChart() {
    const svg = document.getElementById("cross-svg");
    if (!svg) return;
    const NS = "http://www.w3.org/2000/svg";
    const years = []; for (let y = 2026; y <= 2035; y++) years.push(y);
    const asp = (y) => 41.8 * Math.pow(21.3 / 41.8, (y - 2025) / 10); // Goldman Sachs average humanoid price, US$ thousand
    const shift = Math.round(SHIFT);
    // Robot cost per shift of work done = monthly rent / shifts of work it does.
    // Rent scales with the humanoid price; speed goes from a third of a person (2026) to 80% (2035), our assumption.
    const rph = (y) => 3.0 * Math.pow(1.25 / 3.0, (y - 2026) / 9);
    const data = years.map((y) => {
      const rent = (2800 * asp(y)) / asp(2035);
      return { y, rent: Math.round(rent / 10) * 10, shifts: 2 / rph(y), robot: Math.round(rent / (2 / rph(y)) / 10) * 10, person: shift };
    });
    let W, H, L, R, Tp = 16, B = 34, yMax = 8000, builtW = 0, line, head, xm, ar, len, cross = null;
    const X = (y) => L + ((y - 2026) / 9) * (W - L - R), Y = (v) => Tp + (1 - v / yMax) * (H - Tp - B);
    for (let i = 1; i < data.length; i++) {
      const a = data[i - 1], b = data[i];
      if (a.robot > shift && b.robot <= shift) cross = a.y + (a.robot - shift) / (a.robot - b.robot);
    }
    const tip = document.getElementById("cross-tip");
    function build() {
    const box = svg.parentElement.clientWidth;
    if (!box) return false;
    builtW = box;
    W = Math.max(320, Math.min(760, box)); H = W < 500 ? 260 : 340; L = W < 500 ? 44 : 56; R = W < 500 ? 76 : 110;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.querySelectorAll("g, line, polyline, polygon, text, circle, rect").forEach((n) => n.remove());
    let g = "";
    g += '<g class="grid">' + [0, 2000, 4000, 6000, 8000].map((v) => `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/>`).join("") + "</g>";
    g += '<g class="axis">' + [0, 2000, 4000, 6000, 8000].map((v) => `<text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${v ? "R$ " + v / 1000 + "k" : "0"}</text>`).join("");
    g += years.filter((y) => y % 3 === 2 || y === 2035).map((y) => `<text x="${X(y)}" y="${H - 10}" text-anchor="middle">${y}</text>`).join("") + "</g>";
    const pts = data.map((d) => `${X(d.y)},${Y(d.robot)}`).join(" ");
    // shaded gap after the crossing = what a customer saves
    const after = data.filter((d) => d.y >= Math.ceil(cross));
    const area = `${X(cross)},${Y(shift)} ` + after.map((d) => `${X(d.y)},${Y(d.robot)}`).join(" ") + " " + after.slice().reverse().map((d) => `${X(d.y)},${Y(shift)}`).join(" ");
    g += `<polygon class="area-save" points="${area}" opacity="0"/>`;
    g += `<line class="l-person" x1="${X(2026)}" x2="${X(2035)}" y1="${Y(shift)}" y2="${Y(shift)}"/>`;
    g += `<text class="lbl" x="${X(2035) + 10}" y="${Y(shift) - 6}">Person</text><text class="lbl" x="${X(2035) + 10}" y="${Y(shift) + 10}" style="font-weight:400">R$ ${fmt(shift)}</text>`;
    g += `<polyline class="l-robot" points="${pts}"/>`;
    g += `<text class="lbl" x="${X(2035) + 10}" y="${Y(data[9].robot) + 18}">Robot</text><text class="lbl" x="${X(2035) + 10}" y="${Y(data[9].robot) + 34}" style="font-weight:400">R$ ${fmt(data[9].robot)}</text>`;
    g += `<circle class="head" r="5" cx="${X(2026)}" cy="${Y(data[0].robot)}"/>`;
    g += `<g class="xmark" opacity="0"><circle class="x-dot" r="7" cx="${X(cross)}" cy="${Y(shift)}"/><text class="x-lbl" x="${X(cross)}" y="${Y(shift) - 18}" text-anchor="middle">Crosses in ${Math.round(cross)}</text></g>`;
    g += `<line class="hover-line" y1="${Tp}" y2="${H - B}" opacity="0"/><rect class="hit" x="${L}" y="${Tp}" width="${W - L - R}" height="${H - Tp - B}"/>`;
    svg.insertAdjacentHTML("beforeend", g);
    line = svg.querySelector(".l-robot"); head = svg.querySelector(".head"); xm = svg.querySelector(".xmark"); ar = svg.querySelector(".area-save");
    len = line.getTotalLength();
    line.style.strokeDasharray = len; line.style.strokeDashoffset = len;
    const hit = svg.querySelector(".hit"), hl = svg.querySelector(".hover-line");
    hit.addEventListener("pointermove", (ev) => hover(ev, hl));
    hit.addEventListener("pointerleave", () => { tip.hidden = true; hl.setAttribute("opacity", 0); });
    return true;
    }
    document.getElementById("cross-table").innerHTML = "<tr><th>Year</th><th>Robot rent per month</th><th>Shifts of work</th><th>Robot cost per shift</th><th>Person per shift</th></tr>" + data.map((d) => `<tr><td>${d.y}</td><td>R$ ${fmt(d.rent)}</td><td>${d.shifts.toFixed(2)}</td><td>R$ ${fmt(d.robot)}</td><td>R$ ${fmt(d.person)}</td></tr>`).join("");
    // The robot line draws itself once the chart is on screen
    let prog = reduce ? 1 : 0, started = false;
    function paint() {
      const box = svg.parentElement.clientWidth;
      if (!box) return;
      if (box !== builtW && !build()) return;
      line.style.strokeDashoffset = len * (1 - prog);
      const pt = line.getPointAtLength(len * prog);
      head.setAttribute("cx", pt.x); head.setAttribute("cy", pt.y);
      const past = pt.x >= X(cross);
      xm.setAttribute("opacity", past ? 1 : 0); ar.setAttribute("opacity", past ? Math.min(1, (pt.x - X(cross)) / 120) : 0);
    }
    function run() {
      if (started) return; started = true;
      const t0 = performance.now();
      const step = (now) => { prog = Math.min(1, (now - t0) / 1800); paint(); if (prog < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }
    new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { paint(); reduce ? paint() : run(); } }), { threshold: 0.45 }).observe(svg.parentElement);
    window.addEventListener("resize", paint);
    document.addEventListener("click", (e) => { if (e.target.closest("[data-switch]")) setTimeout(paint, 60); });
    paint();
    // Hover: crosshair and both values for the nearest year
    function hover(ev, hl) {
      const r = svg.getBoundingClientRect(), sx = ((ev.clientX - r.left) / r.width) * W;
      const yr = Math.max(2026, Math.min(2035, Math.round(2026 + ((sx - L) / (W - L - R)) * 9)));
      const d = data[yr - 2026];
      hl.setAttribute("x1", X(yr)); hl.setAttribute("x2", X(yr)); hl.setAttribute("opacity", 0.35);
      tip.hidden = false; tip.style.left = (X(yr) / W) * 100 + "%";
      tip.innerHTML = `<b>${yr}</b><br>Robot R$ ${fmt(d.robot)} per shift<br>(rent R$ ${fmt(d.rent)}, ${d.shifts.toFixed(1)} shifts)<br>Person R$ ${fmt(d.person)}`;
    }
  })();

  /* ---------- Numbers count up the first time they appear ---------- */
  const countEls = document.querySelectorAll(".inv-metrics dd, .pain-num, .fact, .compare .big");
  function countUp(el) {
    const node = Array.from(el.childNodes).find((n) => n.nodeType === 3 && /\d/.test(n.textContent));
    if (!node) return;
    const txt = node.textContent, m = txt.match(/\d[\d,]*(\.\d+)?/);
    const target = parseFloat(m[0].replace(/,/g, "")), dec = m[1] ? m[1].length - 1 : 0;
    const pre = txt.slice(0, m.index), post = txt.slice(m.index + m[0].length);
    const t0 = performance.now(), ms = 900;
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - p, 4);
      node.textContent = pre + (target * e).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + post;
      if (p < 1) requestAnimationFrame(tick); else node.textContent = txt;
    };
    requestAnimationFrame(tick);
  }
  if (!reduce) {
    const cio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); } }), { threshold: 0.6 });
    countEls.forEach((el) => cio.observe(el));
  }

  /* ---------- Scroll-triggered moments ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add(e.target.classList.contains("cta") ? "in-view" : "run");
      if (e.target.classList.contains("step")) {
        e.target.querySelectorAll(".check").forEach((c, i) => setTimeout(() => c.classList.add("on"), reduce ? 0 : 300 + i * 450));
        const t = e.target.querySelector(".brain-text");
        if (t) setTimeout(() => { t.textContent = "Brain updated"; t.parentElement.classList.replace("tag-progress", "tag-ok"); }, reduce ? 0 : 3700);
      }
      io.unobserve(e.target);
    });
  }, { threshold: 0.45 });
  document.querySelectorAll(".cta").forEach((el) => io.observe(el));

  /* ---------- How it works: the pinned robot follows the step you are reading ---------- */
  const hsSteps = Array.from(document.querySelectorAll(".hs-step"));
  hsSteps.forEach((st, j) => {
    const shot = document.querySelector(`.hs-shot[data-step="${j}"]`).cloneNode(true);
    const card = document.querySelector(`.hs-card[data-step="${j}"]`).cloneNode(true);
    const plate = document.createElement("div");
    plate.className = "mini-plate";
    plate.innerHTML = `<p class="mp-title">RX-7741 <span class="hs-run">${["Run 1", "Between runs", "Run 2"][j]}</span></p>`;
    card.classList.add("is-active");
    plate.appendChild(card);
    const box = document.createElement("div");
    box.className = "hs-inline";
    box.append(shot, plate);
    st.prepend(box);
    shot.querySelectorAll("img").forEach(watchPhoto);
  });
  const hsStage = document.querySelector(".how-stage");
  let hsActive = -1, rebuilt = false;
  function hsSet(i) {
    if (i === hsActive) return;
    hsActive = i;
    hsSteps.forEach((st, j) => st.classList.toggle("is-active", j === i));
    document.querySelectorAll(".how-stage .hs-shot").forEach((f) => f.classList.toggle("is-active", +f.dataset.step === i));
    document.querySelectorAll(".how-stage .hs-card").forEach((c) => c.classList.toggle("is-active", +c.dataset.step === i));
    document.querySelectorAll(".hs-progress li").forEach((li, j) => { li.classList.toggle("is-active", j === i); li.classList.toggle("is-done", j < i); });
    document.querySelector(".how-stage .hs-run").textContent = i === 0 ? "Run 1" : i === 1 ? "Between runs" : "Run 2";
    if (i === 1 && !rebuilt) {
      rebuilt = true;
      document.querySelectorAll('.hs-card[data-step="1"]').forEach((card) => {
        card.classList.add("go");
        card.querySelectorAll(".check").forEach((c, k) => setTimeout(() => c.classList.add("on"), reduce ? 0 : 300 + k * 450));
        const t = card.querySelector(".brain-text");
        setTimeout(() => { t.textContent = "Brain updated"; t.parentElement.classList.replace("tag-progress", "tag-ok"); }, reduce ? 0 : 3700);
      });
    }
  }
  function hsCheck() {
    if (!hsSteps.length || !hsSteps[0].offsetParent) return;
    const vh = window.innerHeight;
    const line = vh * 0.55;
    let i = 0;
    hsSteps.forEach((st, j) => { if (st.getBoundingClientRect().top < line) i = j; });
    hsSet(i);
  }
  window.addEventListener("scroll", hsCheck, { passive: true });
  window.addEventListener("resize", hsCheck);
  hsSet(0);

  /* ---------- CTA ---------- */
  const reply = document.getElementById("cta-reply");
  document.querySelectorAll("[data-cta]").forEach((b) =>
    b.addEventListener("click", () => {
      reply.textContent = b.dataset.cta === "rent"
        ? "Booked: one robot for the 2035 coffee harvest. Your field contact will call to plan the season."
        : "Noted: our buy-back team will send a quote for your fleet within a week.";
    })
  );

  // Voices: pinned 3D carousel. Same mechanics as Wispr Flow's testimonial deck:
  // the stage sticks to the screen, scrolling moves a "head" along a row of cards,
  // each card rotates on X from -50deg to +50deg around a point behind it.
  const vsec = document.querySelector(".voices-sec");
  const vheight = vsec && vsec.querySelector(".vt-height");
  const vtrack = vsec && vsec.querySelector(".vt-wrap");
  const vcards = vtrack ? Array.from(vtrack.querySelectorAll(".vc")) : [];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (vcards.length && reduceMotion) vsec.classList.add("is-static");
  if (vcards.length && !reduceMotion) {
    const GAP_PCT = 14, GAP_PCT_MOBILE = 22, GAP_MIN = 32, GAP_MAX = 160;
    const SCROLL_RATIO = 0.6, ORBIT_PCT = 65, ORBIT_MIN = 220, PERSP_PCT = 260;
    const ROT_IN = -50, ROT_OUT = 50, ROT_SPAN_PCT = 210, MIN_W = 768;
    const DECK_GROW = 0.55, DECK_FROM = 1920, DECK_MAX = 2, RAD = Math.PI / 180;
    const ease = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2); // power1.inOut
    let L = null, head = 0, target = 0, last = 0, running = false;

    const build = () => {
      const vw = window.innerWidth;
      const mobile = vw < MIN_W;
      const deck = mobile ? 1 : Math.min(DECK_MAX, Math.max(1, 1 + (vw / DECK_FROM - 1) * DECK_GROW));
      const widths = vcards.map((c) => (c.offsetWidth || 1) * deck);
      const sorted = widths.slice().sort((a, b) => a - b);
      const medW = sorted[Math.floor(sorted.length / 2)];
      const gap = Math.min(GAP_MAX, Math.max(GAP_MIN, (medW * (mobile ? GAP_PCT_MOBILE : GAP_PCT)) / 100));
      const offsets = [0];
      for (let i = 1; i < vcards.length; i++) offsets[i] = offsets[i - 1] + (widths[i - 1] + widths[i]) / 2 + gap;
      const span = offsets[offsets.length - 1];
      const orbit = Math.max(ORBIT_MIN, (medW * ORBIT_PCT) / 100);
      const persp = (medW * PERSP_PCT) / 100;
      vtrack.style.perspective = persp + "px";
      vcards.forEach((c) => { c.style.transformOrigin = "50% 50% -" + orbit + "px"; });
      vheight.style.height = Math.round(vtrack.offsetHeight + span * SCROLL_RATIO) + "px";
      L = { deck, offsets, span, orbit, persp, rotHalf: (medW * ROT_SPAN_PCT) / 100, smooth: !mobile };
    };

    const render = (h) => {
      vcards.forEach((card, j) => {
        const sx = h - L.offsets[j]; // as on Wispr Flow: the next card rises in from the lower left, the last one leaves up and to the right
        const p = Math.max(0, Math.min(1, (sx + L.rotHalf) / (L.rotHalf * 2)));
        const rot = ROT_IN + (ROT_OUT - ROT_IN) * ease(p);
        const f = L.persp / (L.persp + L.orbit * (1 - Math.cos(rot * RAD)));
        card._x = sx;
        card.style.transform = "translate(-50%, -50%) translate3d(" + (sx / f).toFixed(2) + "px, 0, 0) rotateX(" + rot.toFixed(2) + "deg) scale(" + L.deck + ")";
      });
      vcards.slice().sort((a, b) => Math.abs(a._x) - Math.abs(b._x))
        .forEach((card, rank) => { card.style.zIndex = String(vcards.length - rank); });
    };

    const readTarget = () => {
      const r = vheight.getBoundingClientRect();
      const len = r.height - window.innerHeight;
      const prog = len > 0 ? Math.max(0, Math.min(1, -r.top / len)) : 0;
      target = prog * L.span;
    };

    const loop = (now) => {
      const dt = Math.min(64, now - last); last = now;
      // scrub: the deck eases toward the scroll position instead of jumping to it
      head = L.smooth ? head + (target - head) * (1 - Math.exp(-dt / 180)) : target;
      if (Math.abs(target - head) < 0.3) head = target;
      render(head);
      if (head !== target) requestAnimationFrame(loop); else running = false;
    };
    const kick = () => { if (!L) return; readTarget(); if (!running) { running = true; last = performance.now(); requestAnimationFrame(loop); } };

    const relayout = () => { build(); readTarget(); head = target; render(head); };
    relayout();
    window.addEventListener("scroll", kick, { passive: true });
    let lastW = window.innerWidth, rt = null;
    window.addEventListener("resize", () => {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth; clearTimeout(rt); rt = setTimeout(relayout, 200);
    });
    window.addEventListener("load", relayout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
    document.addEventListener("click", (e) => { if (e.target.closest("[data-switch]")) setTimeout(relayout, 60); });

    // The dark panel's corners flatten as it meets the top and bottom of the screen
    const MAXR = () => (window.innerWidth > 991 ? 80 : 40);
    let rt0 = -1, rb0 = -1;
    const corners = () => {
      const r = vsec.getBoundingClientRect(), vh = window.innerHeight, m = MAXR();
      const t = Math.max(0, Math.min(m, r.top)), b = Math.max(0, Math.min(m, vh - r.bottom));
      rt0 = rt0 < 0 ? t : rt0 + (t - rt0) * 0.16; rb0 = rb0 < 0 ? b : rb0 + (b - rb0) * 0.16;
      vsec.style.borderRadius = rt0.toFixed(1) + "px " + rt0.toFixed(1) + "px " + rb0.toFixed(1) + "px " + rb0.toFixed(1) + "px";
      requestAnimationFrame(corners);
    };
    requestAnimationFrame(corners);
  }
})();
