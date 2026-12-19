// UI for the My jobs > Applied prototype. Data: src/data.js. Rules: src/signals.js.
(function () {
  const { getSignals, fmt } = window.Signals;
  const TODAY = window.DEMO_TODAY;
  const EMP = window.EMPLOYERS;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = {
    get(k, def) { try { return JSON.parse(localStorage.getItem("hsproto:" + k)) ?? def; } catch { return def; } },
    set(k, v) { try { localStorage.setItem("hsproto:" + k, JSON.stringify(v)); } catch {} }
  };

  const params = new URLSearchParams(location.search);
  const state = {
    tab: "applied",
    filter: "all",
    sort: "attention",
    selected: null,
    classic: params.get("compare") === "off",
    demo: ["loading", "empty", "error"].includes(params.get("state")) ? params.get("state") : "normal",
    archived: new Set(store.get("archived", [])),
    reminders: store.get("reminders", {}),
    showHow: false,
    loaded: false
  };

  // Attach signals once; they only depend on data + today.
  const apps = window.APPLICATIONS.map((a) => ({ ...a, emp: EMP[a.employer], sig: getSignals(a, EMP[a.employer], TODAY) }));

  const FILTERS = [
    { id: "all", label: "All", test: () => true },
    { id: "quiet", label: "Going quiet", test: (a) => a.sig.key === "quiet" },
    { id: "waiting", label: "Not viewed yet", test: (a) => a.sig.key === "waiting" },
    { id: "viewed", label: "Viewed", test: (a) => a.sig.key === "viewed" },
    { id: "interviewing", label: "Interviewing", test: (a) => a.sig.key === "interviewing" },
    { id: "declined", label: "Closed", test: (a) => a.sig.key === "declined" }
  ];
  const RANK = { quiet: 0, interviewing: 1, viewed: 2, waiting: 3, declined: 4 };

  // Today's Handshake shows only these statuses on My jobs.
  const CLASSIC = { applied: "Applied", in_review: "Applied", interviewing: "Interviewing", declined: "Declined" };

  function active() { return apps.filter((a) => !state.archived.has(a.id)); }
  function visible() {
    const f = FILTERS.find((x) => x.id === (state.classic ? "all" : state.filter));
    const list = active().filter(f.test);
    const byRecent = (a, b) => b.appliedAt.localeCompare(a.appliedAt);
    if (state.sort === "attention" && !state.classic) list.sort((a, b) => RANK[a.sig.key] - RANK[b.sig.key] || byRecent(a, b));
    else list.sort(byRecent);
    return list;
  }

  // ---------- Render ----------
  function render() {
    document.body.classList.toggle("classic", state.classic);
    $("#compare").checked = !state.classic;
    $("#demo-state").value = state.demo;
    document.querySelectorAll(".tabs button").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === state.tab));

    const empty = state.demo === "empty";
    $("#count-applied").textContent = empty ? 0 : active().length;
    $("#count-saved").textContent = window.SAVED.length;
    $("#count-archived").textContent = state.archived.size;

    const toolbarOn = state.tab === "applied" && state.demo === "normal" && state.loaded;
    document.querySelector(".toolbar").hidden = !toolbarOn;

    if (state.tab === "applied") {
      if (state.demo === "loading" || !state.loaded) return renderLoading();
      if (state.demo === "error") return renderError();
      if (empty) return renderEmpty();
      renderAttention(); renderChips(); renderList(); renderDetail();
    } else if (state.tab === "saved") {
      $("#attention").hidden = true; renderSaved();
    } else {
      $("#attention").hidden = true; renderArchived();
    }
  }

  function setSplit(listHTML, detailHTML) {
    $("#list").innerHTML = listHTML;
    $("#detail").innerHTML = detailHTML;
    $("#detail").hidden = detailHTML === null;
  }

  function renderLoading() {
    $("#attention").hidden = true;
    const sk = '<div class="skeleton sk-card"></div>'.repeat(4);
    setSplit(sk, '<div class="skeleton" style="height:28px;width:60%"></div><div class="skeleton" style="height:14px;width:40%;margin-top:12px"></div><div class="skeleton" style="height:90px;margin-top:28px"></div><div class="skeleton" style="height:120px;margin-top:20px"></div>');
  }

  function stateBox(icon, title, text, button) {
    return `<div class="state-box"><div class="state-icon ${icon === "err" ? "err" : ""}">${icon === "err"
      ? '<svg viewBox="0 0 24 24"><path d="M12 8v5M12 16.5v.5"/><circle cx="12" cy="12" r="9"/></svg>'
      : '<svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>'}</div>
      <h2>${title}</h2><p>${text}</p>${button}</div>`;
  }
  function renderEmpty() {
    $("#attention").hidden = true;
    setSplit(stateBox("job", "No applications yet",
      "When you apply to a job, it shows up here. You'll see when an employer views it and how long they usually take to reply.",
      '<button class="btn" data-act="find">Find jobs</button>'), null);
  }
  function renderError() {
    $("#attention").hidden = true;
    setSplit(stateBox("err", "We couldn't load your applications",
      "Your applications are safe. Check your connection and try again.",
      '<button class="btn" data-act="retry">Try again</button>'), null);
  }

  function renderAttention() {
    const quiet = active().filter((a) => a.sig.key === "quiet");
    const el = $("#attention");
    el.hidden = state.classic || quiet.length === 0 || state.filter === "quiet";
    el.innerHTML = `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
      <span><strong>${quiet.length} application${quiet.length > 1 ? "s have" : " has"} gone quiet</strong> past the employer's usual reply time.</span>
      <button class="btn ghost" data-act="show-quiet">Show ${quiet.length > 1 ? "them" : "it"}</button>`;
  }

  function renderChips() {
    $("#chips").innerHTML = FILTERS.map((f) => {
      const n = active().filter(f.test).length;
      return `<button class="chip" data-filter="${f.id}" aria-pressed="${state.filter === f.id}">${f.label}<span class="n">${n}</span></button>`;
    }).join("");
  }

  function tile(emp) { return `<span class="logo-tile" style="background:${emp.color}" aria-hidden="true">${esc(emp.name[0])}</span>`; }
  function pill(a) {
    if (state.classic) return `<span class="pill plain">${CLASSIC[a.stage]}</span>`;
    return `<span class="pill ${a.sig.tone}">${esc(a.sig.label)}</span>`;
  }

  function renderList() {
    const list = visible();
    if (!list.some((a) => a.id === state.selected)) state.selected = list[0]?.id ?? null;
    if (!list.length) {
      setSplit(stateBox("job", "Nothing here", "No applications match this filter.", '<button class="btn ghost" data-filter="all">Show all</button>'), null);
      return;
    }
    $("#detail").hidden = false;
    $("#list").innerHTML = list.map((a) => `
      <button class="card" data-id="${a.id}" aria-current="${a.id === state.selected}">
        ${tile(a.emp)}
        <span class="card-body">
          <p class="card-title">${esc(a.title)}</p>
          <p class="card-meta">${esc(a.emp.name)} · ${esc(a.location)} · Applied ${fmt(a.appliedAt)}</p>
          ${pill(a)}${state.reminders[a.id] && !state.classic ? ' <span class="pill plain new-part">⏰ Reminder set</span>' : ""}
        </span>
      </button>`).join("");
  }

  function renderDetail() {
    const a = apps.find((x) => x.id === state.selected);
    if (!a) { $("#detail").innerHTML = ""; return; }
    const s = a.sig, e = a.emp;
    const head = `<button class="back" data-act="back"><svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>Applied</button>
      <div class="d-head">${tile(e)}<div><h2>${esc(a.title)}</h2><p>${esc(e.name)} · ${esc(a.location)} · ${esc(a.type)}</p></div></div>`;

    if (state.classic) {
      $("#detail").innerHTML = `${head}
        <div class="d-status">${pill(a)}<span class="muted">Applied ${fmt(a.appliedAt)} · ${esc(a.via)}</span></div>
        <p class="classic-note">This is what a student sees today: the status stays at "Applied" until the employer makes a decision, with no sign of whether anyone has opened it.</p>
        <div class="actions"><button class="btn ghost" data-act="posting">View job posting</button></div>`;
      return;
    }

    const steps = s.timeline.map((t) => `<li class="${t.done ? "done" : ""} ${t.current ? "current" : ""}"><span class="node"></span><strong>${esc(t.name)}</strong><span>${t.label}</span></li>`).join("");
    const elapsed = a.viewedAt && a.stage === "in_review" ? s.sinceUpdate : s.sinceApplied;
    const open = !["declined", "interviewing"].includes(a.stage);
    const max = Math.max(s.quietLimit * 1.3, elapsed + 2);
    const pct = (n) => Math.min(100, (n / max) * 100).toFixed(1);
    const gauge = open ? `
      <div class="gauge new-part">
        <div class="gauge-bar"><div class="gauge-fill ${elapsed > s.quietLimit ? "over" : ""}" style="width:${pct(elapsed)}%"></div>
          <span class="gauge-mark" style="left:${pct(s.usual)}%" title="Usual reply time"></span></div>
        <div class="gauge-legend"><span>${elapsed} days ${a.viewedAt && a.stage === "in_review" ? "since last update" : "since you applied"}</span><span>Usual reply: ${s.usual} days</span></div>
      </div>` : "";
    const reminded = !!state.reminders[a.id];
    const followUp = s.key === "quiet"
      ? `<button class="btn" data-act="follow">Draft a follow-up</button>` : "";
    const closedNote = s.closed && open ? `<p class="muted new-part">The posting closed on ${fmt(a.closesAt)}.</p>` : "";

    $("#detail").innerHTML = `${head}
      <div class="d-status">${pill(a)}<span class="muted">Applied ${fmt(a.appliedAt)} · ${esc(a.via)}</span></div>
      <p class="d-summary">${esc(s.summary)}</p>${closedNote}

      <div class="section-title new-part">Where it is <span class="new-badge">NEW</span></div>
      <ol class="timeline new-part">${steps}</ol>

      <div class="section-title new-part">What to expect from ${esc(e.name)} <span class="new-badge">NEW</span>
        <button class="how" data-act="how" aria-expanded="${state.showHow}">How is this worked out?</button></div>
      ${state.showHow ? `<div class="how-text new-part">Based on ${e.sample} applicants to ${esc(e.name)} on Handshake this hiring season. "Usual reply" is the middle (median) number of days before an applicant's status changed. An application counts as "going quiet" after ${s.quietLimit} days with no update (1.5× the usual time). Made-up numbers in this prototype.</div>` : ""}
      <div class="stats new-part">
        <div class="stat"><b>${s.usual} days</b><small>usual reply time</small></div>
        <div class="stat"><b>${Math.round(e.replyRate * 100)}%</b><small>of applicants hear back</small></div>
        <div class="stat"><b>${s.sinceApplied} days</b><small>since you applied</small></div>
      </div>
      ${gauge}

      <div class="actions new-part">
        ${followUp}
        ${open ? `<button class="btn ghost" data-act="remind" aria-pressed="${reminded}">${reminded ? "Reminder set for " + fmt(state.reminders[a.id]) : "Remind me in 7 days"}</button>` : ""}
        <button class="btn ghost" data-act="posting">View job posting</button>
        <button class="btn ghost" data-act="archive">${a.stage === "declined" ? "Archive" : "I've moved on"}</button>
      </div>`;
  }

  function renderSaved() {
    $("#detail").hidden = false;
    $("#list").innerHTML = window.SAVED.map((j) => {
      const e = EMP[j.employer];
      return `<div class="card" style="cursor:default">${tile(e)}<span class="card-body"><p class="card-title">${esc(j.title)}</p><p class="card-meta">${esc(e.name)} · ${esc(j.location)} · ${esc(j.type)}</p><span class="pill plain">Saved</span></span></div>`;
    }).join("");
    $("#detail").innerHTML = `<p class="muted">Saved jobs work as they do today. The change in this prototype is on the <a href="#" data-tab="applied">Applied</a> tab.</p>`;
  }

  function renderArchived() {
    const list = apps.filter((a) => state.archived.has(a.id));
    if (!list.length) { setSplit(stateBox("job", "Nothing archived", "Applications you archive or mark as moved on show up here.", ""), null); return; }
    $("#detail").hidden = true;
    $("#list").innerHTML = list.map((a) => `<div class="card" style="cursor:default">${tile(a.emp)}<span class="card-body"><p class="card-title">${esc(a.title)}</p><p class="card-meta">${esc(a.emp.name)} · Applied ${fmt(a.appliedAt)}</p><button class="btn ghost" data-restore="${a.id}">Restore</button></span></div>`).join("");
  }

  // ---------- Actions ----------
  let toastTimer;
  function toast(msg, undo) {
    const t = $("#toast");
    t.innerHTML = esc(msg) + (undo ? ' <button data-act="undo">Undo</button>' : "");
    t.hidden = false; t._undo = undo;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.hidden = true), 4000);
  }

  function openFollowUp(a) {
    const first = a.recruiter.split(" ")[0];
    $("#modal-sub").textContent = `To ${a.recruiter} (made up), recruiter at ${a.emp.name}`;
    $("#modal-text").value = `Hi ${first},\n\nI applied for the ${a.title} role on ${fmt(a.appliedAt)} and wanted to check where it stands. I'm still very interested, and I'm happy to share anything else that would help.\n\nThank you,\n${window.STUDENT.name.split(" ")[0]}`;
    $("#modal").hidden = false;
    $("#modal-text").focus();
  }

  function syncURL() {
    const p = new URLSearchParams();
    if (state.demo !== "normal") p.set("state", state.demo);
    if (state.classic) p.set("compare", "off");
    history.replaceState(null, "", location.pathname + (p.toString() ? "?" + p : ""));
  }

  document.addEventListener("click", (ev) => {
    const el = ev.target.closest("[data-id],[data-filter],[data-act],[data-tab],[data-restore]");
    if (!el) return;
    if (el.dataset.tab) { ev.preventDefault(); state.tab = el.dataset.tab; document.body.classList.remove("detail-open"); return render(); }
    if (el.dataset.filter) { state.filter = el.dataset.filter; return render(); }
    if (el.dataset.id) { state.selected = el.dataset.id; state.showHow = false; document.body.classList.add("detail-open"); return render(); }
    if (el.dataset.restore) { state.archived.delete(el.dataset.restore); store.set("archived", [...state.archived]); toast("Restored to Applied"); return render(); }
    const a = apps.find((x) => x.id === state.selected);
    switch (el.dataset.act) {
      case "show-quiet": state.filter = "quiet"; return render();
      case "how": state.showHow = !state.showHow; return renderDetail();
      case "back": document.body.classList.remove("detail-open"); return;
      case "follow": return openFollowUp(a);
      case "remind": {
        if (state.reminders[a.id]) { delete state.reminders[a.id]; toast("Reminder removed"); }
        else { state.reminders[a.id] = window.Signals.addDays(TODAY, 7); toast(`We'll remind you on ${fmt(state.reminders[a.id])} (prototype)`); }
        store.set("reminders", state.reminders); return render();
      }
      case "archive": {
        const id = a.id; state.archived.add(id); store.set("archived", [...state.archived]);
        document.body.classList.remove("detail-open");
        toast("Moved to Archived", () => { state.archived.delete(id); store.set("archived", [...state.archived]); render(); });
        return render();
      }
      case "undo": { const t = $("#toast"); t.hidden = true; return t._undo && t._undo(); }
      case "posting": return toast("Prototype: the job posting isn't part of this demo");
      case "find": return toast("Prototype: Job search isn't part of this demo");
      case "retry": state.demo = "normal"; state.loaded = false; syncURL(); render(); return load();
    }
  });

  $("#sort").addEventListener("change", (e) => { state.sort = e.target.value; render(); });
  $("#compare").addEventListener("change", (e) => { state.classic = !e.target.checked; syncURL(); render(); });
  $("#demo-state").addEventListener("change", (e) => {
    state.demo = e.target.value; state.tab = "applied"; syncURL();
    if (state.demo === "normal") { state.loaded = false; render(); load(); } else render();
  });
  $("#modal-cancel").addEventListener("click", () => ($("#modal").hidden = true));
  $("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") $("#modal").hidden = true; });
  $("#modal-copy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText($("#modal-text").value); toast("Copied. Nothing was sent."); }
    catch { toast("Couldn't copy here. Select the text instead."); }
    $("#modal").hidden = true;
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") $("#modal").hidden = true; });

  // Fake network call: the real feature would fetch /applications with signals from the server.
  function load() { setTimeout(() => { state.loaded = true; render(); }, 650); }

  render();
  if (state.demo === "normal") load(); else { state.loaded = true; render(); }
})();
