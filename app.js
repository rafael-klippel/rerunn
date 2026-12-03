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
      desc: "In distribution centers, robots take items from shelves and fill orders. It was the first job humanoids did for paying customers, back in 2026, and it fills the months between harvests.",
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
  Object.keys(scenes).forEach((k) => { const i = new Image(); i.src = `images/task-${k}.webp`; });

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
      taskImg.src = `images/task-${key}.webp`;
      taskImg.alt = s.alt;
      requestAnimationFrame(() => {
        taskImg.classList.remove("swap");
        if (!reduce) { taskImg.classList.remove("kb"); void taskImg.offsetWidth; taskImg.classList.add("kb"); }
      });
    };
    next.src = `images/task-${key}.webp`;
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
        if (e.key === "ArrowRight") j = (i + 1) % arr.length;
        if (e.key === "ArrowLeft") j = (i - 1 + arr.length) % arr.length;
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
      ${k === "ES" ? `<circle cx="${T - 10}" cy="10" r="5" fill="#B3202A"><title>Rebuild hub, Vitória</title></circle>` : ""}
    </g>`;
  }
  mapSvg.insertAdjacentHTML("beforeend", tileMarkup);

  function shade(n) {
    if (!n) return ["#F6F7F3", "#9AA39C"];
    if (n < 250) return ["#EBDDA8", "#1D3127"];
    if (n < 500) return ["#D9B24E", "#1D3127"];
    if (n < 800) return ["#5E7F5E", "#EDEFEA"];
    return ["#1D3127", "#EDEFEA"];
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
  slider.addEventListener("input", () => showMonth(+slider.value));
  showMonth(+slider.value);

  /* ---------- Robot profiles ---------- */
  const avatar = (id) => `<img src="images/avatar-${id.slice(3)}.webp" alt="" width="144" height="144" loading="lazy">`;
  const profiles = [
    { id: "RX-7741", head: "Coffee warehouse hand", open: "Open to night shifts", runs: [["Run 1", "2031–2034", "Moved totes in a fulfillment center, Ohio"], ["Run 2", "2035–", "Cooperative warehouse, Venda Nova do Imigrante, ES", true]], skills: ["60 kg sacks", "Night inventory", "Portuguese voice commands"] },
    { id: "RX-2210", head: "Silo operator", open: "Booked through August", runs: [["Run 1", "2030–2033", "Fed parts to a car assembly line, Germany"], ["Run 2", "2034–", "Grain silos, Sorriso, MT, then Paraná and Rio Grande do Sul", true]], skills: ["Warehouse kit certified", "Grain leveling", "Tethered work"] },
    { id: "RX-0093", head: "Bakery helper", open: "Sold for a third run", closed: true, runs: [["Run 1", "2029–2032", "Assembled electronics, Shenzhen"], ["Run 2", "2033–2035", "Rerunn fleet, coffee and soy warehouses"], ["Run 3", "2035–", "Family bakery, Marechal Floriano, ES", true]], skills: ["Dough handling", "Shelf restocking", "Gentle with customers"] },
    { id: "RX-5518", head: "Retired for good", open: "Recycled", closed: true, off: true, runs: [["Run 1", "2028–2031", "Loading docks, Texas"], ["Run 2", "2033–2035", "Rerunn fleet, grain warehouses in Goiás"], ["End", "2035", "4.1 kg of copper and 1.2 kg of magnets recovered", true]], skills: ["34,900 working hours", "Parts reused in 6 robots"] },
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

  /* ---------- Scenarios ---------- */
  const sc = {
    optimistic: {
      world: "Robot brains run on any body, retired humanoids flood the market, and Brazil’s remanufacturing rule arrives early. The real holds at R$5 per dollar.",
      m: [["Cost to bring a robot back", "R$ 32,500"], ["Monthly rent", "R$ 3,200"], ["Cheaper than the same work by people", "50%"], ["Months rented per year", "90%"], ["Payback per robot", "1.3 years", "good"], ["Yearly return per robot", "76%", "good"], ["Fleet in 2035", "6,000"], ["Revenue in 2035", "R$ 207 m"]],
      take: "Everything breaks our way. Growth is limited by how fast we can rebuild robots, not by demand.",
    },
    base: {
      world: "Retired humanoids sell for about US$5,000, a robot is 80% as productive as a person per hour, and the real trades at R$5.50 per dollar.",
      m: [["Cost to bring a robot back", "R$ 46,750"], ["Monthly rent", "R$ 2,800"], ["Cheaper than the same work by people", "50%"], ["Months rented per year", "80%"], ["Payback per robot", "2.7 years"], ["Yearly return per robot", "24%", "good"], ["Fleet in 2035", "3,000"], ["Revenue in 2035", "R$ 81 m"]],
      take: "A healthy rental business. Each robot pays for itself in under three years and earns about 1.8 times its cost over its second run, counting resale.",
    },
    pessimistic: {
      world: "Retired robots stay expensive, the real weakens to R$6 per dollar, and robots stay slower than people for longer.",
      m: [["Cost to bring a robot back", "R$ 66,000"], ["Monthly rent", "R$ 2,300"], ["Cheaper than the same work by people", "51%"], ["Months rented per year", "65%"], ["Payback per robot", "7.6 years", "bad"], ["Yearly return per robot", "−16%", "bad"], ["Fleet in 2035", "1,200"], ["Revenue in 2035", "R$ 21 m"]],
      take: "No single fix saves this world. Charging R$3,000, keeping robots for six years and keeping them busy 75% of the time, all together, bring the return back to 15% with a 3.9-year payback. We have to be good at all three.",
    },
    doom: {
      world: "Manufacturers lock new brains to new bodies, Brazil blocks used imports, and our robots are stuck with old intelligence. The real falls to R$7 per dollar.",
      m: [["Cost to bring a robot back", "R$ 98,000"], ["Monthly rent", "R$ 1,800"], ["Cheaper than the same work by people", "49%"], ["Months rented per year", "50%"], ["Payback per robot", "Never", "bad"], ["Yearly return per robot", "−69%", "bad"], ["Fleet in 2035", "300"], ["Revenue in 2035", "R$ 3 m"]],
      take: "Owning robots stops making sense, so we stop owning them. Plan B: sell what is hard to copy — certification, the warehouse kit, field maintenance, and the software that moves fleets with the harvest — to whoever still runs robots in Brazil.",
    },
  };
  const scTabs = document.querySelectorAll(".scenario-tabs [role=tab]");
  function showScenario(key) {
    const s = sc[key];
    document.getElementById("sc-world").textContent = s.world;
    document.getElementById("sc-metrics").innerHTML = s.m.map(([k, v, c]) => `<div><dt>${k}</dt><dd class="${c || ""}">${v}</dd></div>`).join("");
    document.getElementById("sc-take").textContent = s.take;
    scTabs.forEach((t) => {
      const on = t.dataset.sc === key;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      if (on) document.getElementById("sc-panel").setAttribute("aria-labelledby", t.id);
    });
  }
  setupTabs(scTabs, (t) => showScenario(t.dataset.sc));
  showScenario("base");

  document.querySelectorAll(".photo img").forEach(watchPhoto);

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
  document.querySelectorAll(".step, .cta").forEach((el) => io.observe(el));

  /* ---------- CTA ---------- */
  const reply = document.getElementById("cta-reply");
  document.querySelectorAll("[data-cta]").forEach((b) =>
    b.addEventListener("click", () => {
      reply.textContent = b.dataset.cta === "rent"
        ? "Booked: one robot for the 2035 coffee harvest. Rerunn is a concept, so it won’t show up, but thanks for wanting it."
        : "Noted: we’ll quote a buy-back for your fleet in 2035. Rerunn is a concept, see the note at the bottom of the page.";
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
    const SCROLL_RATIO = 0.85, ORBIT_PCT = 65, ORBIT_MIN = 220, PERSP_PCT = 260;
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
