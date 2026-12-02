(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fmt = (n) => n.toLocaleString("en-US");

  /* ---------- Robot drawing (feet at 0,0, about 210 units tall) ---------- */
  function bot(extra = "") {
    return `
    <g class="bot ${extra}">
      <g class="leg leg-l">
        <rect class="shell" x="-21" y="-74" width="16" height="42" rx="7"/>
        <rect class="shell" x="-21" y="-36" width="16" height="32" rx="7"/>
        <rect class="shell" x="-27" y="-7" width="23" height="9" rx="4"/>
      </g>
      <g class="leg leg-r">
        <rect class="shell" x="5" y="-74" width="16" height="42" rx="7"/>
        <rect class="shell" x="5" y="-36" width="16" height="32" rx="7"/>
        <rect class="shell" x="4" y="-7" width="23" height="9" rx="4"/>
      </g>
      <rect class="joint" x="-24" y="-88" width="48" height="16" rx="6"/>
      <rect class="shell" x="-32" y="-162" width="64" height="78" rx="16"/>
      <text class="chest-n" x="0" y="-112" text-anchor="middle">n</text>
      <rect class="joint" x="-7" y="-172" width="14" height="12" rx="3"/>
      <rect class="shell" x="-24" y="-210" width="48" height="40" rx="13"/>
      <rect class="visor" x="-17" y="-199" width="34" height="13" rx="6.5"/>
      <g class="arm arm-l">
        <rect class="shell" x="-49" y="-158" width="14" height="44" rx="7"/>
        <rect class="shell" x="-49" y="-118" width="14" height="40" rx="7"/>
        <circle class="joint" cx="-42" cy="-72" r="8"/>
      </g>
      <g class="arm arm-r">
        <rect class="shell" x="35" y="-158" width="14" height="44" rx="7"/>
        <rect class="shell" x="35" y="-118" width="14" height="40" rx="7"/>
        <circle class="joint" cx="42" cy="-72" r="8"/>
      </g>
    </g>`;
  }

  /* ---------- Hero sequence ---------- */
  const stage = document.querySelector(".hero-stage");
  document.getElementById("hero-bot").innerHTML = bot();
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
  const sack = (x, y) => `<path class="sc-sack" d="M${x - 26} ${y + 14} Q${x - 30} ${y - 10} ${x - 20} ${y - 14} L${x + 20} ${y - 14} Q${x + 30} ${y - 10} ${x + 26} ${y + 14} Z"/>`;
  const box = (x, y, w = 34, h = 26) => `<rect class="sc-box" x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="3"/>`;

  const scenes = {
    silo: {
      name: "Silo leveling",
      title: "Robot leveling grain inside a silo while tethered to the roof",
      desc: "Grain forms crusts and ridges inside a silo. People used to walk on it to break them up, and loose grain can swallow a person in seconds. Our robots do it tethered, while a supervisor watches from outside.",
      facts: [["Where", "Mato Grosso, Paraná, Bahia"], ["Season", "January to August"], ["Risk removed", "Engulfment and falls"], ["Robot setup", "Warehouse kit and tether"]],
      svg: () => {
        let dots = "";
        for (let i = 0; i < 26; i++) dots += `<circle class="sc-dot" cx="${80 + ((i * 53) % 370)}" cy="${246 + ((i * 17) % 46)}" r="3"/>`;
        return `
        <path class="sc-wall" d="M60 300 V74 L260 22 L460 74 V300"/>
        <polygon class="sc-grain" points="62,300 62,234 458,234 458,300"/>
        <polygon class="sc-grain ridge" points="312,236 372,184 432,236"/>
        ${dots}
        <g class="bot-move">
          <path class="sc-tether" d="M260 24 L232 108"/>
          <g transform="translate(232 236) scale(.62)">${bot()}</g>
        </g>
        <text class="sc-label" x="300" y="130">Supervisor watches</text><text class="sc-label" x="300" y="148">from outside</text>`;
      },
    },
    sacks: {
      name: "Coffee sacks",
      title: "Robot lifting a 60 kg coffee sack from one stack to another",
      desc: "Coffee is stored in 60 kg sacks that are moved and stacked by hand, again and again, through the whole harvest. It is the job that wears out backs in coffee country.",
      facts: [["Where", "Espírito Santo, Minas Gerais"], ["Season", "April to September"], ["Load", "60 kg per sack"], ["Robot hours", "16 a day"]],
      svg: () => `
        <line class="sc-floor" x1="20" y1="290" x2="500" y2="290"/>
        ${sack(150, 276)}${sack(150, 248)}${sack(150, 220)}
        ${sack(370, 276)}${sack(370, 248)}
        <g class="carry">${sack(150, 192)}</g>
        <g transform="translate(262 290) scale(.68)">${bot()}</g>
        <text class="sc-label" x="112" y="160">Pallet</text>
        <text class="sc-label" x="340" y="160">Stack for export</text>`,
    },
    picking: {
      name: "Order picking",
      title: "Robot taking a box from a shelf and placing it in a tote",
      desc: "In distribution centers, robots take items from shelves and fill orders. It was the first job humanoids did for paying customers, back in 2026, and it fills the months between harvests.",
      facts: [["Where", "São Paulo, Rio de Janeiro"], ["Season", "All year, peak in Nov and Dec"], ["Customers", "Retail distribution centers"], ["Robot hours", "16 a day"]],
      svg: () => `
        <line class="sc-floor" x1="20" y1="290" x2="500" y2="290"/>
        <path class="sc-shelf" d="M320 290 V70 M490 290 V70 M320 120 H490 M320 190 H490 M320 260 H490"/>
        ${box(380, 107)}${box(430, 107)}${box(410, 177)}${box(460, 177)}${box(370, 247)}${box(440, 247)}
        <g class="pick">${box(352, 177)}</g>
        <path class="sc-shelf" d="M70 262 V290 H160 V262"/>
        <g transform="translate(250 290) scale(.68)">${bot()}</g>
        <text class="sc-label" x="94" y="252">Tote</text>`,
    },
    night: {
      name: "Night inventory",
      title: "Robot scanning pallets in a dark warehouse at night",
      desc: "Counting pallets at night, when nobody wants to work and the lights can stay off. The robot scans every pallet and the stock report is ready when the morning shift arrives.",
      facts: [["Where", "Every customer site"], ["When", "10 pm to 6 am"], ["Output", "Stock report by 6 am"], ["Lights needed", "None"]],
      svg: () => `
        <rect class="sc-dark" x="0" y="0" width="520" height="320"/>
        <rect class="sc-pallet" x="330" y="200" width="60" height="90"/><rect class="sc-pallet" x="400" y="170" width="60" height="120"/>
        <rect class="sc-pallet" x="40" y="210" width="60" height="80"/><rect class="sc-pallet" x="470" y="230" width="40" height="60"/>
        <g class="bot-move">
          <polygon class="sc-beam beam" points="240,172 510,110 510,250"/>
          <g transform="translate(240 290) scale(.62)">${bot()}</g>
        </g>
        <text class="sc-label-light" x="24" y="36">Pallets counted tonight: 1,284</text>`,
    },
    unload: {
      name: "Truck unloading",
      title: "Robot moving boxes from a truck onto a conveyor belt",
      desc: "Unloading trucks and containers onto conveyors at the peak of the retail season, when warehouses cannot hire fast enough.",
      facts: [["Where", "São Paulo, Rio de Janeiro"], ["Season", "November and December"], ["Load", "Up to 25 kg per box"], ["Robots per truck", "Two"]],
      svg: () => `
        <defs><clipPath id="beltclip"><rect x="330" y="200" width="180" height="60"/></clipPath></defs>
        <line class="sc-floor" x1="20" y1="290" x2="500" y2="290"/>
        <rect class="sc-truck" x="20" y="110" width="150" height="180"/>
        ${box(60, 277)}${box(100, 277)}${box(60, 251)}${box(100, 251)}${box(60, 225)}${box(140, 277)}
        <rect class="sc-belt" x="330" y="250" width="180" height="16" rx="8"/>
        <line class="sc-floor" x1="350" y1="266" x2="350" y2="290"/><line class="sc-floor" x1="490" y1="266" x2="490" y2="290"/>
        <g clip-path="url(#beltclip)"><g class="belt-box">${box(260, 237)}${box(350, 237)}${box(440, 237)}${box(530, 237)}</g></g>
        <g class="carry">${box(140, 251)}</g>
        <g transform="translate(232 290) scale(.66)">${bot()}</g>`,
    },
  };

  const taskSvg = document.getElementById("task-svg");
  const tabs = document.querySelectorAll(".task-tabs [role=tab]");
  function showTask(key) {
    const s = scenes[key];
    taskSvg.setAttribute("class", "scene-" + key);
    taskSvg.innerHTML = `<title id="task-svg-title">${s.title}</title>` + s.svg();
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
  const avatar = (off) => `<svg viewBox="-60 -230 120 120" aria-hidden="true" class="${off ? "is-off" : "is-on"}">${bot()}</svg>`;
  const profiles = [
    { id: "RX-7741", head: "Coffee warehouse hand", open: "Open to night shifts", runs: [["Run 1", "2031–2034", "Moved totes in a fulfillment center, Ohio"], ["Run 2", "2035–", "Cooperative warehouse, Venda Nova do Imigrante, ES", true]], skills: ["60 kg sacks", "Night inventory", "Portuguese voice commands"] },
    { id: "RX-2210", head: "Silo operator", open: "Booked through August", runs: [["Run 1", "2030–2033", "Fed parts to a car assembly line, Germany"], ["Run 2", "2034–", "Grain silos, Sorriso, MT, then Paraná and Rio Grande do Sul", true]], skills: ["Warehouse kit certified", "Grain leveling", "Tethered work"] },
    { id: "RX-0093", head: "Bakery helper", open: "Sold for a third run", closed: true, runs: [["Run 1", "2029–2032", "Assembled electronics, Shenzhen"], ["Run 2", "2033–2035", "Rerunn fleet, coffee and soy warehouses"], ["Run 3", "2035–", "Family bakery, Marechal Floriano, ES", true]], skills: ["Dough handling", "Shelf restocking", "Gentle with customers"] },
    { id: "RX-5518", head: "Retired for good", open: "Recycled", closed: true, off: true, runs: [["Run 1", "2028–2031", "Loading docks, Texas"], ["Run 2", "2033–2035", "Rerunn fleet, grain warehouses in Goiás"], ["End", "2035", "4.1 kg of copper and 1.2 kg of magnets recovered", true]], skills: ["34,900 working hours", "Parts reused in 6 robots"] },
  ];
  document.getElementById("profile-grid").innerHTML = profiles.map((p) => `
    <article class="profile">
      <div class="avatar">${avatar(p.off)}</div>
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
      m: [["Cost to bring a robot back", "R$ 32,500"], ["Monthly rent", "R$ 3,200"], ["Cheaper than a shift by", "50%"], ["Months rented per year", "90%"], ["Payback per robot", "1.3 years", "good"], ["Yearly return per robot", "76%", "good"], ["Fleet in 2035", "6,000"], ["Revenue in 2035", "R$ 207 m"]],
      take: "Everything breaks our way. Growth is limited by how fast we can rebuild robots, not by demand.",
    },
    base: {
      world: "Retired humanoids sell for about US$5,000, a robot is 80% as productive as a person per hour, and the real trades at R$5.50 per dollar.",
      m: [["Cost to bring a robot back", "R$ 46,750"], ["Monthly rent", "R$ 2,800"], ["Cheaper than a shift by", "50%"], ["Months rented per year", "80%"], ["Payback per robot", "2.7 years"], ["Yearly return per robot", "24%", "good"], ["Fleet in 2035", "3,000"], ["Revenue in 2035", "R$ 81 m"]],
      take: "A healthy rental business. Each robot pays for itself in under three years and earns about 1.8 times its cost over its second run, counting resale.",
    },
    pessimistic: {
      world: "Retired robots stay expensive, the real weakens to R$6 per dollar, and robots stay slower than people for longer.",
      m: [["Cost to bring a robot back", "R$ 66,000"], ["Monthly rent", "R$ 2,300"], ["Cheaper than a shift by", "51%"], ["Months rented per year", "65%"], ["Payback per robot", "7.6 years", "bad"], ["Yearly return per robot", "−16%", "bad"], ["Fleet in 2035", "1,200"], ["Revenue in 2035", "R$ 21 m"]],
      take: "No single fix saves this world. Charging R$3,000, keeping robots for six years and keeping them busy 75% of the time, all together, bring the return back to 15% with a 3.9-year payback. We have to be good at all three.",
    },
    doom: {
      world: "Manufacturers lock new brains to new bodies, Brazil blocks used imports, and our robots are stuck with old intelligence. The real falls to R$7 per dollar.",
      m: [["Cost to bring a robot back", "R$ 98,000"], ["Monthly rent", "R$ 1,800"], ["Cheaper than a shift by", "49%"], ["Months rented per year", "50%"], ["Payback per robot", "Never", "bad"], ["Yearly return per robot", "−69%", "bad"], ["Fleet in 2035", "300"], ["Revenue in 2035", "R$ 3 m"]],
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

  /* ---------- CTA ---------- */
  const reply = document.getElementById("cta-reply");
  document.querySelectorAll("[data-cta]").forEach((b) =>
    b.addEventListener("click", () => {
      reply.textContent = b.dataset.cta === "rent"
        ? "Booked: one robot for the 2035 coffee harvest. Rerunn is a concept, so it won’t show up, but thanks for wanting it."
        : "Noted: we’ll quote a buy-back for your fleet in 2035. Rerunn is a concept, see the note at the bottom of the page.";
    })
  );
})();
