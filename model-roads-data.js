/* Model Roads Programme, District Central – figures as of 16 Nov 2026, from the programme report to the Commissioner Karachi */
(function () {
  const MR = {
    asOf: "16 November 2026",
    total: { issues: 1093, resolved: 778, pending: 315, pct: "71.18%" },
    roads: [
      ["R1", "North Nazimabad", "Shahjahan Avenue", 41, 26, 15, "63.41%"],
      ["R2", "Gulberg", "Cafe Piyala to UBL Complex", 78, 75, 3, "96.15%"],
      ["R3", "Nazimabad", "Nawab Siddique Ali Khan Road", 217, 165, 52, "76.04%"],
      ["R4", "New Karachi", "Power House to 4K", 51, 45, 6, "88.24%"],
      ["R5", "New Karachi", "Nagan to Power House", 53, 44, 9, "83.02%"],
      ["R6", "North Nazimabad", "Allama Rashid Turabi Road", 78, 57, 21, "73.08%"],
      ["R7", "Liaquatabad", "Syed Muhammad Taufiq Road", 157, 87, 70, "55.41%"],
      ["R8", "Gulberg", "Karimabad Underpass Road", 84, 52, 32, "61.90%"],
      ["R9", "Liaquatabad & Nazimabad", "Syed Altaf Ali Barelvi Road", 222, 132, 90, "59.45%"],
      ["R10", "Nazimabad", "Eid Gah to Gol Market", 112, 96, 16, "88.53%"]
    ],
    subs: [
      { slug: "new-karachi", name: "New Karachi", ac: "ac-5", done: 89, total: 104, pct: 85.58, photos: 4 },
      { slug: "gulberg", name: "Gulberg", ac: "ac-2", done: 127, total: 163, pct: 77.91, photos: 5 },
      { slug: "nazimabad", name: "Nazimabad", ac: "ac-3", done: 270, total: 371, pct: 73, photos: 5 },
      { slug: "north-nazimabad", name: "North Nazimabad", ac: "ac-4", done: 73, total: 119, pct: 61, photos: 5 },
      { slug: "liaquatabad", name: "Liaquatabad", ac: "ac-1", done: 115, total: 225, pct: 51.11, photos: 4 }
    ]
  };
  MR.roadsOf = (name) => MR.roads.filter((r) => r[1].includes(name) && !(name === "Nazimabad" && r[1] === "North Nazimabad"));
  MR.photoGrid = (s) => `<div class="mr-photos">${Array.from({ length: s.photos }, (_, i) => `<a href="images/model-roads/${s.slug}-${i + 1}.jpg" target="_blank" rel="noopener" class="mr-photo"><img src="images/model-roads/${s.slug}-${i + 1}.jpg" alt="Before and after, Model Roads Programme, ${s.name}" loading="lazy"></a>`).join("")}</div>`;
  MR.subPanel = (s) => `<div class="mr-sub-head"><div class="mr-ring" style="--p:${s.pct}"><strong>${s.pct}%</strong><span>completed</span></div><div><h3>${s.name}</h3><p class="mb-2"><strong>${s.done}</strong> of <strong>${s.total}</strong> identified issues resolved by the Assistant Commissioner ${s.name} and the technical team.</p><ul class="mr-road-list">${MR.roadsOf(s.name).map((r) => `<li><span class="mr-code">${r[0]}</span> ${r[2]} <em>${r[4]}/${r[3]} · ${r[6]}</em></li>`).join("")}</ul></div></div>${MR.photoGrid(s)}`;
  MR.tabs = () => `<div class="uc-tabs mr-tabs" role="tablist">${MR.subs.map((s, i) => `<button class="uc-tab mr-tab${i ? "" : " on"}" type="button" role="tab" data-mr="${s.slug}"><strong>AC ${s.name}</strong><span>${s.pct}% · ${s.done}/${s.total}</span></button>`).join("")}</div>${MR.subs.map((s, i) => `<div class="mr-panel" data-mr="${s.slug}"${i ? " hidden" : ""}>${MR.subPanel(s)}</div>`).join("")}`;
  MR.stats = () => `<div class="mr-stats"><div><strong>10</strong><span>priority roads</span></div><div><strong>${MR.total.issues.toLocaleString()}</strong><span>issues identified</span></div><div><strong>${MR.total.resolved}</strong><span>issues resolved</span></div><div><strong>${MR.total.pct}</strong><span>completed</span></div></div>`;
  MR.intro = "The Model Roads Programme, launched by the Deputy Commissioner Central, turns ten priority roads into clean, safe, functional and sustainable corridors. Field teams surveyed every road and recorded each problem, from garbage points, encroachments and open manholes to broken footpaths, street lights and drainage, with geo-tagged photos. The issues were presented to the Commissioner Karachi and assigned to the Assistant Commissioners of each sub-division and the technical teams of the civic agencies, who resolve them and report back with before-and-after evidence.";
  window.DC_MODEL_ROADS = MR;
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".mr-tab"); if (!b) return;
    const box = b.closest(".container") || document;
    box.querySelectorAll(".mr-tab").forEach((x) => x.classList.toggle("on", x === b));
    box.querySelectorAll(".mr-panel").forEach((p) => (p.hidden = p.dataset.mr !== b.dataset.mr));
  });
})();
