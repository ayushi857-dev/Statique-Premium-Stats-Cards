    const DATA = {
      7:  { rev: [120,140,90,160,180,150,190], users: [40,52,38,60,71,66,80], rate: 62, ret: 41 },
      30: { rev: [400,520,480,610,590,700,650,720,690,800,760,840], users: [200,260,240,300,320,350,340,380,400,420,450,470], rate: 48, ret: 58 },
      90: { rev: [1500,1800,1700,2100,2000,2300,2250,2600,2500,2800,2750,3100], users: [800,950,900,1100,1080,1200,1180,1350,1320,1450,1420,1600], rate: 35, ret: 66 },
    };
    const CARD_DEFS = [
      { key: "rev", label: "Revenue", icon: "💰", prefix: "$" },
      { key: "users", label: "New users", icon: "👥", prefix: "" },
      { key: "rate", label: "Conversion rate", icon: "📈", suffix: "%" },
      { key: "ret", label: "Retention", icon: "🔁", suffix: "%" },
    ];
    const grid = document.getElementById("grid");
    let range = 30;

    function sum(a) { return a.reduce((x, y) => x + y, 0); }
    function animateNumber(el, to, prefix = "", suffix = "") {
      const start = performance.now(), dur = 900;
      function step(now) {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = prefix + Math.round(to * eased).toLocaleString() + suffix;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    function render() {
      const d = DATA[range];
      grid.innerHTML = CARD_DEFS.map((c, i) => {
        const isArr = Array.isArray(d[c.key]);
        const series = isArr ? d[c.key] : null;
        const value = isArr ? sum(series) : d[c.key];
        const max = isArr ? Math.max(...series) : 100;
        const delta = isArr ? Math.round((series.at(-1) - series[0]) / series[0] * 100) : 0;
        const up = isArr ? delta >= 0 : true;
        let visual = "";
        if (isArr) {
          visual = `<div class="bars">${series.map((v, k) => `<i style="height:${Math.round(v / max * 100)}%;--bd:${k * 0.04}s"></i>`).join("")}</div>`;
        } else {
          const C = 2 * Math.PI * 30;
          visual = `
            <svg class="ring" viewBox="0 0 70 70">
              <defs><linearGradient id="rg" x1="0" x2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#a855f7"/></linearGradient></defs>
              <circle class="bg" cx="35" cy="35" r="30"/>
              <circle class="fg" cx="35" cy="35" r="30" stroke-dasharray="${C}" stroke-dashoffset="${C}" transform="rotate(-90 35 35)" data-to="${C * (1 - value / 100)}"/>
            </svg>`;
        }
        return `
          <article class="card" style="--d:${i * 0.1}s">
            <div class="top">
              <div class="ico">${c.icon}</div>
              ${isArr ? `<span class="delta ${up ? "up" : "down"}">${up ? "▲" : "▼"} ${Math.abs(delta)}%</span>` : ""}
            </div>
            <div class="label">${c.label}</div>
            <div class="value" data-v="${value}" data-p="${c.prefix || ""}" data-s="${c.suffix || ""}">0</div>
            ${visual}
          </article>`;
      }).join("");

      // Animate counters and rings after paint
      requestAnimationFrame(() => {
        grid.querySelectorAll(".value").forEach(el => animateNumber(el, +el.dataset.v, el.dataset.p, el.dataset.s));
        grid.querySelectorAll(".fg").forEach(c => { c.style.strokeDashoffset = c.dataset.to; });
      });
    }

    document.getElementById("range").addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      range = +b.dataset.r;
      document.querySelectorAll("#range button").forEach(x => x.classList.toggle("on", x === b));
      render();
    });

    render();
  
