(function () {
  const API = (window.DC_COMPLAINT_API || "").replace(/\/$/, "");
  const CATS = window.DC_COMPLAINT_CATS || [];
  const SUBS = window.DC_COMPLAINT_SUBDIVISIONS || ["Gulberg", "Liaquatabad", "Nazimabad", "New Karachi", "North Nazimabad", "Not sure"];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const OFFLINE = `<div class="cf-offline"><i class="bi bi-info-circle"></i><div><strong>Online submission opens soon.</strong> Until then, please register your complaint by phone on <a href="tel:02199260049">(021) 99260049</a>, the Commissioner's Control Room on <a href="tel:1299">1299</a>, or in person at the Complaint Cell, DC Office, Sector 15-A/1, Buffer Zone.</div></div>`;

  function classify(text) {
    const t = " " + text.toLowerCase() + " "; let best = null, bestScore = 0;
    for (const c of CATS) { let s = 0; for (const w of c.kw) { const k = w.toLowerCase(); if (!k) continue; const n = t.split(k).length - 1; if (n) s += n * (k.length > 6 ? 2 : 1); } if (s > bestScore) { best = c; bestScore = s; } }
    return bestScore >= 2 && best && best.key !== "other" ? best : null;
  }
  function ucOptions(sub) {
    const town = (window.DC_DIR?.towns || []).find((t) => t.name === sub);
    return `<option value="">${town ? "Choose your UC (optional)" : "—"}</option>` + (town ? town.ucs.map((u) => `<option>UC-${u[0]} ${esc(u[1])}</option>`).join("") : "");
  }

  window.complaintFormSection = function () {
    return `<section class="section" id="complaint-form"><div class="container"><div class="section-heading"><span class="section-kicker">Register Online</span><h2>Submit Your Complaint</h2><p>Fill in the form below. You will get a reference number straight away, and the Complaint Cell will contact you. Fields marked * are required.</p></div>
    <form class="cf" novalidate>
      <div class="cf-step"><h3><span>1</span> What is the complaint about? *</h3>
        <div class="cf-cats">${CATS.map((c) => `<label class="cf-cat"><input type="radio" name="category" value="${c.key}"><span><i class="bi ${c.icon}"></i>${esc(c.label)}</span></label>`).join("")}</div>
        <div class="cf-err" data-err="category"></div></div>
      <div class="cf-step"><h3><span>2</span> Describe the problem</h3>
        <div class="row g-3"><div class="col-12"><label class="form-label">Subject</label><input class="form-control" name="title" maxlength="160" placeholder="e.g. Garbage not collected for a week"></div>
        <div class="col-12"><label class="form-label">Details *</label><textarea class="form-control" name="description" rows="5" maxlength="5000" placeholder="What is the problem, where exactly, since when, and who is involved? You can write in English or Urdu."></textarea><div class="cf-suggest" hidden></div><div class="cf-err" data-err="description"></div></div>
        <div class="col-12"><p class="cf-help"><i class="bi bi-info-circle"></i> <strong>Sub-division</strong> is the area under one Assistant Commissioner: District Central has five (Gulberg, Liaquatabad, Nazimabad, New Karachi and North Nazimabad). <strong>Union Committee (UC)</strong> is the smallest local government unit, a group of neighbourhoods with its own elected chairman; the list appears when you choose a sub-division. <a href="deputy-commissioner.html#union-committees" target="_blank" rel="noopener">See all UCs</a></p></div><div class="col-md-6"><label class="form-label">Sub-division *</label><select class="form-select" name="subdivision"><option value="">Choose…</option>${SUBS.map((s) => `<option>${s}</option>`).join("")}</select><div class="cf-err" data-err="subdivision"></div></div>
        <div class="col-md-6"><label class="form-label">Union Committee</label><select class="form-select" name="uc"><option value="">—</option></select></div>
        <div class="col-12"><label class="form-label">Location / address *</label><input class="form-control" name="address" maxlength="300" placeholder="Street, block, sector and a nearby landmark"><div class="cf-err" data-err="address"></div></div>
</div></div>
      <div class="cf-step"><h3><span>3</span> Your details</h3>
        <div class="row g-3"><div class="col-md-6"><label class="form-label">Full name *</label><input class="form-control" name="name" maxlength="120" autocomplete="name"><div class="cf-err" data-err="name"></div></div>
        <div class="col-md-6"><label class="form-label">Mobile number *</label><input class="form-control" name="phone" inputmode="numeric" maxlength="12" placeholder="0300-1234567" autocomplete="tel" maxlength="11"><div class="cf-err" data-err="phone"></div></div>
        <div class="col-md-6"><label class="form-label">Email</label><input class="form-control" type="email" name="email" maxlength="190" placeholder="To receive updates by email" autocomplete="email"><div class="cf-err" data-err="email"></div></div>
        <div class="col-md-6"><label class="form-label">CNIC *</label><input class="form-control" name="cnic" inputmode="numeric" maxlength="15" placeholder="42101-1234567-1"><div class="cf-err" data-err="cnic"></div></div>
        <div class="col-12"><label class="form-label d-block">How should we contact you?</label>${[["call", "Phone call"], ["whatsapp", "WhatsApp"], ["sms", "SMS"], ["email", "Email"]].map(([v, l], i) => `<label class="cf-pill"><input type="radio" name="contact_pref" value="${v}"${i ? "" : " checked"}> ${l}</label>`).join("")}</div>
        <div class="col-12"><label class="cf-consent"><input type="checkbox" name="consent" value="1"> I confirm the information is true. I understand that false complaints may lead to action under the law, and that my details will be shared only with the office handling the complaint.</label><div class="cf-err" data-err="consent"></div></div></div></div>
      <input type="text" name="website" tabindex="-1" autocomplete="off" class="cf-hp" aria-hidden="true">
      <div class="cf-msg"></div>
      <button class="btn btn-primary-gradient btn-lg" type="submit"><i class="bi bi-send"></i> Submit Complaint</button>
    </form></div></section>`;
  };

  window.trackForm = function () {
    return `<form class="cf tf" novalidate><div class="tf-panel"><div class="tf-boxes"><label class="tf-box"><i class="bi bi-hash"></i><span><small>Reference number</small><input name="ref" placeholder="DCC-26-00012" autocomplete="off"></span></label><label class="tf-box"><i class="bi bi-phone"></i><span><small>Mobile number</small><input name="phone" inputmode="numeric" maxlength="12" placeholder="0300-1234567"></span></label><button class="btn tf-go" type="submit"><i class="bi bi-search"></i> Track</button></div><p class="tf-hint"><i class="bi bi-info-circle"></i> The reference number is sent to you by SMS and email when you register a complaint.</p></div><div class="cf-msg"></div><div class="tf-result"></div></form>`;
  };
  window.trackFormSection = function () {
    return `<section class="section" id="track-online"><div class="container"><div class="section-heading"><span class="section-kicker">Track Online</span><h2>Check Your Complaint Status</h2><p>Enter the reference number you received (for example DCC-26-00012) and the mobile number you gave.</p></div>
    <div class="row justify-content-center"><div class="col-lg-8">${window.trackForm()}</div></div></div></section>`;
  };

  const fmt = (d) => { const x = new Date(String(d).replace(" ", "T")); return isNaN(x) ? d : x.toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }); };

  function initComplaint(form) {
    const sub = form.subdivision, uc = form.uc, desc = form.description, sug = form.querySelector(".cf-suggest"), msg = form.querySelector(".cf-msg");
    sub.addEventListener("change", () => (uc.innerHTML = ucOptions(sub.value)));
    const clearErr = (e) => { const n = (e.target.name || "").replace("[]", ""); e.target.classList && e.target.classList.remove("is-invalid"); const el = form.querySelector(`[data-err="${n === "photos" ? "photos" : n}"]`); if (el) el.textContent = ""; if (!form.querySelector(".cf-err:not(:empty)")) msg.innerHTML = ""; };
    form.addEventListener("input", clearErr); form.addEventListener("change", clearErr);
    const digitsOnly = (el, max, fmt) => el.addEventListener("input", () => { let d = el.value.replace(/\D/g, "").slice(0, max); if (fmt) d = fmt(d); el.value = d; });
    digitsOnly(form.cnic, 13, (d) => d.length > 12 ? `${d.slice(0, 5)}-${d.slice(5, 12)}-${d.slice(12)}` : d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d);
    digitsOnly(form.phone, 11);
    form.cnic.setAttribute("inputmode", "numeric"); form.phone.setAttribute("inputmode", "numeric");
    const validate = () => {
      const e = {}, v = (n) => (form[n].value || "").trim();
      if (!form.querySelector('input[name="category"]:checked')) e.category = "Choose what the complaint is about.";
      if (v("description").length < 15) e.description = "Please describe the problem (at least 15 characters).";
      if (!v("subdivision")) e.subdivision = "Choose your sub-division.";
      if (v("address").length < 5) e.address = "Please give the street, block or landmark.";
      if (v("name").length < 3) e.name = "Please enter your full name.";
      if (!/^03\d{9}$/.test(v("phone"))) e.phone = "Enter an 11-digit mobile number starting with 03, e.g. 03001234567.";
      if (v("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email"))) e.email = "Email address is not valid.";
      if (v("cnic") && !/^\d{5}-\d{7}-\d$/.test(v("cnic"))) e.cnic = "CNIC must be 13 digits, e.g. 42101-1234567-1.";
      if (!form.consent.checked) e.consent = "Please confirm the information is correct.";
      for (const [k, m] of Object.entries(e)) { const el = form.querySelector(`[data-err="${k}"]`); if (el) el.textContent = m; }
      form.querySelectorAll(".form-control,.form-select").forEach((c) => c.classList.toggle("is-invalid", !!e[(c.name || "").replace("[]", "")]));
      return !Object.keys(e).length;
    };
    const suggest = () => {
      const c = classify((form.title.value || "") + " " + desc.value); const chosen = form.querySelector('input[name="category"]:checked');
      if (c && (!chosen || chosen.value !== c.key)) { sug.hidden = false; sug.innerHTML = `<i class="bi bi-lightbulb"></i> This sounds like <strong>${esc(c.label)}</strong>. <button type="button" class="btn btn-sm btn-outline-primary">Use this category</button>`; sug.querySelector("button").onclick = () => { form.querySelector(`input[name="category"][value="${c.key}"]`).checked = true; sug.hidden = true; }; }
      else sug.hidden = true;
    };
    desc.addEventListener("input", suggest); form.title.addEventListener("input", suggest); form.addEventListener("change", (e) => e.target.name === "category" && suggest());
    form.addEventListener("submit", async (e) => {
      e.preventDefault(); form.querySelectorAll(".cf-err").forEach((x) => (x.textContent = "")); msg.innerHTML = "";
      if (!validate()) { msg.innerHTML = '<div class="cf-alert">Please correct the highlighted fields.</div>'; form.querySelector(".cf-err:not(:empty)")?.closest(".cf-step")?.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
      const v = (n) => (form.elements[n] ? String(form.elements[n].value || "").trim() : "");
      const errs = {};
      if (!form.querySelector('input[name="category"]:checked')) errs.category = "Choose what the complaint is about.";
      if (v("description").length < 15) errs.description = "Please describe the problem (at least 15 characters).";
      if (!v("subdivision")) errs.subdivision = "Choose your sub-division.";
      if (v("address").length < 5) errs.address = "Enter the street, block or a nearby landmark.";
      if (v("name").length < 3) errs.name = "Please enter your full name.";
      if (!/^03\d{2}-\d{7}$/.test(v("phone"))) errs.phone = "Enter an 11-digit mobile number starting with 03, e.g. 0300-1234567.";
      if (!/^\d{5}-\d{7}-\d$/.test(v("cnic"))) errs.cnic = "Enter your 13-digit CNIC, e.g. 42101-1234567-1.";
      if (v("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v("email"))) errs.email = "Enter a valid email address, or leave it empty.";
      if (!form.elements.consent.checked) errs.consent = "Please confirm the information is true.";
      const files = form.elements["photos[]"] ? [...form.elements["photos[]"].files] : [];
      if (files.length > 3) errs.photos = "You can attach up to 3 files."; else if (files.some((f) => f.size > 5 * 1048576)) errs.photos = "Each file must be under 5 MB.";
      if (Object.keys(errs).length) { for (const [k, t] of Object.entries(errs)) { const el = form.querySelector(`[data-err="${k}"]`); if (el) el.textContent = t; } msg.innerHTML = `<div class="cf-alert">Please correct the ${Object.keys(errs).length} highlighted field${Object.keys(errs).length > 1 ? "s" : ""}.</div>`; form.querySelector(".cf-err:not(:empty)")?.closest(".cf-step")?.scrollIntoView({ behavior: "smooth" }); return; }
      if (!API) { msg.innerHTML = OFFLINE; return; }
      const btn = form.querySelector('button[type="submit"]'); btn.disabled = true; btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Sending…';
      try {
        const r = await fetch(API + "/api/submit.php", { method: "POST", body: new FormData(form) }); const j = await r.json();
        if (j.ok) {
          form.outerHTML = `<div class="cf-done"><i class="bi bi-check-circle-fill"></i><h3>Complaint registered</h3><p>Your reference number is</p><div class="cf-ref">${esc(j.ref)}</div><p>Category: <strong>${esc(j.category)}</strong><br>It will be routed to: ${esc(j.office)}</p><p>Please note your reference number. The Complaint Cell aims to respond within 48 working hours${form.email.value ? ", and a copy has been sent to your email" : ""}.</p><a class="btn btn-outline-primary" href="track-complaint.html?ref=${encodeURIComponent(j.ref)}">Track this complaint</a></div>`;
          document.getElementById("complaint-form").scrollIntoView({ behavior: "smooth" }); return;
        }
        if (j.errors) { for (const [k, v] of Object.entries(j.errors)) { const el = form.querySelector(`[data-err="${k}"]`); if (el) el.textContent = v; } msg.innerHTML = '<div class="cf-alert">Please correct the highlighted fields.</div>'; form.querySelector(".cf-err:not(:empty)")?.closest(".cf-step")?.scrollIntoView({ behavior: "smooth" }); }
        else msg.innerHTML = `<div class="cf-alert">${esc(j.error || "Something went wrong.")}</div>`;
      } catch (err) { msg.innerHTML = '<div class="cf-alert">Could not reach the complaint system. Please try again, or call (021) 99260049.</div>'; }
      btn.disabled = false; btn.innerHTML = '<i class="bi bi-send"></i> Submit Complaint';
    });
  }

  function stepper(k) {
    if (k === "rejected") return '<p class="tf-note"><i class="bi bi-info-circle"></i> This complaint could not be acted on. The reason is given in the updates below.</p>';
    const steps = [["new", "Received", "bi-inbox"], ["assigned", "Assigned", "bi-person-check"], ["in-progress", "In progress", "bi-tools"], ["resolved", "Resolved", "bi-check2-circle"], ["closed", "Closed", "bi-archive"]];
    const at = Math.max(0, steps.findIndex((x) => x[0] === k));
    return `<ol class="tf-steps">${steps.map(([key, l, ic], i) => `<li class="${i < at ? "done" : i === at ? "now" : ""}"><i class="bi ${ic}"></i><span>${l}</span></li>`).join("")}</ol>`;
  }
  function initTrack(form) {
    const msg = form.querySelector(".cf-msg"), out = form.querySelector(".tf-result");
    const pre = new URLSearchParams(location.search).get("ref"); if (pre) form.ref.value = pre;
    form.addEventListener("submit", async (e) => {
      e.preventDefault(); msg.innerHTML = ""; out.innerHTML = "";
      if (!API) { msg.innerHTML = OFFLINE.replace("Online submission", "Online tracking").replace("register your complaint", "follow up"); return; }
      try {
        const r = await fetch(`${API}/api/track.php?ref=${encodeURIComponent(form.ref.value.trim())}&phone=${encodeURIComponent(form.phone.value.trim())}`); const j = await r.json();
        if (!j.ok) { msg.innerHTML = `<div class="cf-alert">${esc(j.error)}</div>`; return; }
        out.innerHTML = `<div class="tf-card"><div class="tf-head"><div><span>Reference</span><strong>${esc(j.ref)}</strong></div><span class="tf-status tf-${esc(j.status_key)}">${esc(j.status)}</span></div>${stepper(j.status_key)}<dl><dt>Category</dt><dd>${esc(j.category)}</dd><dt>Sub-division</dt><dd>${esc(j.subdivision)}</dd><dt>Handled by</dt><dd>${esc(j.office)}</dd><dt>Registered</dt><dd>${esc(fmt(j.submitted))}</dd><dt>Last update</dt><dd>${esc(fmt(j.updated))}</dd></dl><h4>Updates</h4><ul class="tf-updates">${j.updates.map((u) => `<li><span>${esc(fmt(u.date))}</span>${esc(u.text)}</li>`).join("")}</ul></div>`;
      } catch (err) { msg.innerHTML = '<div class="cf-alert">Could not reach the complaint system. Please try again later.</div>'; }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    setTimeout(() => { document.querySelectorAll("form.cf:not(.tf)").forEach(initComplaint); document.querySelectorAll("form.tf").forEach(initTrack); }, 0);
  });
})();
