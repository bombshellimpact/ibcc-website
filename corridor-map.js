/* <corridor-map> — muted world map with corridor arcs. Requires d3 + topojson-client globals (pinned tags in helmet). */
(function () {
  class CorridorMap extends HTMLElement {
    connectedCallback() {
      this.style.display = "block";
      this._mount();
    }
    async _mount() {
      for (let i = 0; i < 200 && !(window.d3 && window.topojson); i++) await new Promise(r => setTimeout(r, 50));
      if (!(window.d3 && window.topojson)) return;
      let topo;
      try {
        const res = await fetch("https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json");
        topo = await res.json();
      } catch (e) { return; }
      const corridors = JSON.parse(this.getAttribute("corridors") || "[]");
      const W = 1120, H = 520;
      const d3 = window.d3;
      const land = window.topojson.feature(topo, topo.objects.countries);
      const proj = d3.geoNaturalEarth1().fitExtent([[8, 8], [W - 8, H - 8]], { type: "Sphere" });
      const path = d3.geoPath(proj);
      const svg = d3.select(this).html("").append("svg")
        .attr("viewBox", `0 0 ${W} ${H}`).attr("width", "100%").style("display", "block");
      svg.append("g").selectAll("path").data(land.features).join("path")
        .attr("d", path).attr("fill", "#EDE8DF").attr("stroke", "#D9D2C7").attr("stroke-width", 0.5);
      const tip = d3.select(this).append("div")
        .style("position", "absolute").style("pointer-events", "none").style("opacity", "0")
        .style("background", "#1A1A1A").style("color", "#FAF7F2").style("border-radius", "6px")
        .style("padding", "10px 14px").style("font", "500 13px/1.5 Inter, sans-serif").style("max-width", "260px")
        .style("box-shadow", "0 8px 24px rgba(26,26,26,.25)").style("z-index", "5");
      this.style.position = "relative";
      const arcGen = (a, b) => {
        // great-circle-ish quadratic arc in projected space
        const p1 = proj(a), p2 = proj(b);
        const mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2;
        const dx = p2[0] - p1[0], dy = p2[1] - p1[1];
        const len = Math.sqrt(dx * dx + dy * dy);
        const cx = mx - dy * 0.22, cy = my + dx * 0.22 - len * 0.12;
        return `M${p1[0]},${p1[1]} Q${cx},${cy} ${p2[0]},${p2[1]}`;
      };
      const weight = s => s === "Active" ? 2.6 : s === "Developing" ? 1.8 : 1.2;
      const g = svg.append("g");
      corridors.forEach(c => {
        // invisible fat hit path + visible arc
        const d = arcGen(c.from, c.to);
        g.append("path").attr("d", d).attr("fill", "none").attr("stroke", "#0F6E56")
          .attr("stroke-width", weight(c.status)).attr("stroke-linecap", "round")
          .attr("stroke-dasharray", c.status === "Proposed" ? "2 6" : null).attr("opacity", 0.9);
        g.append("path").attr("d", d).attr("fill", "none").attr("stroke", "transparent")
          .attr("stroke-width", 16).style("cursor", "pointer")
          .on("mousemove", (ev) => {
            const r = this.getBoundingClientRect();
            tip.style("opacity", "1")
              .style("left", (ev.clientX - r.left + 14) + "px")
              .style("top", (ev.clientY - r.top - 10) + "px")
              .html(`<div style="font-family:'Playfair Display',Georgia,serif;font-size:15px;margin-bottom:4px">${c.name}</div><div style="font-weight:400;color:#B8B2A8">${c.chambers}</div>`);
          })
          .on("mouseleave", () => tip.style("opacity", "0"))
          .on("click", () => {
            const el = document.getElementById(c.id);
            if (el) { const y = el.getBoundingClientRect().top + window.scrollY - 90; window.scrollTo({ top: y, behavior: "smooth" }); }
          });
      });
      const pts = [];
      corridors.forEach(c => {
        [["from", c.fromLabel], ["to", c.toLabel]].forEach(([k, label]) => {
          const key = c[k].join(",");
          const found = pts.find(p => p.key === key);
          if (found) found.n++; else pts.push({ key, xy: proj(c[k]), label, n: 1 });
        });
      });
      const pg = svg.append("g");
      pts.forEach(p => {
        pg.append("circle").attr("cx", p.xy[0]).attr("cy", p.xy[1]).attr("r", 3.5 + p.n * 1.5)
          .attr("fill", "#b9985c").attr("stroke", "#FAF7F2").attr("stroke-width", 1.5);
        pg.append("text").attr("x", p.xy[0]).attr("y", p.xy[1] - (8 + p.n * 1.5))
          .attr("text-anchor", "middle").attr("fill", "#3D3A36")
          .style("font", "500 11px Inter, sans-serif").text(p.label);
      });
    }
  }
  if (!customElements.get("corridor-map")) customElements.define("corridor-map", CorridorMap);
})();
