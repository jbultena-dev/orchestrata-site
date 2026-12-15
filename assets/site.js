(function(){
  "use strict";
  var esc = function(s){ return String(s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };

  // Sample workflow demo (home page only).
  if (document.getElementById("stage")) (function(){
  var SCEN = {
    leads: {
      url: "harborcoffee.orchestrata.io/leads/LD-2026-0412",
      id: "LD-2026-0412",
      steps: [
        { kind:"arrive", name:"Arrive", title:"New wholesale lead", caption:"A wholesale inquiry comes in through the website form.",
          d:{ from:"Dana Ortiz, Tidewater Bistro", via:"Website form", received:"Mon, Nov 16, 8:42 AM", subject:"Coffee for our new location",
              body:"We’re opening a second location in Long Beach in January and want to talk about wholesale coffee and an espresso machine.",
              files:[], clock:"Reply within 1 business day" } },
        { kind:"sort", name:"Research", title:"Business file built from 6 sources", caption:"Agents look the business up in public records, on its website and in its reviews.",
          d:{ head:["Source","Result"], rows:[["State business filing","Active since 2019, 2 owners listed","ok"],["City business license","Second location licensed in November","ok"],["Health permit","Long Beach permit in progress","info"],["Reviews","1,240 reviews, 4.6 stars","ok"],["Website","Online ordering, open 7 days","ok"],["Current coffee supplier","Not found","muted"]] } },
        { kind:"check", name:"Score", title:"Scored A: strong fit", caption:"The lead is scored against Harbor’s criteria, with the reasons shown.",
          d:{ head:["Signal","Value","Score"], rows:[["Expected volume","About 90 lb of coffee a week","High","ok"],["Timing","New location opens in January","Now","ok"],["Decision maker","Dana Ortiz, owner, in 2 records","Confirmed","ok"],["Current contract","Unknown","Ask on the call","info"]] } },
        { kind:"route", name:"Route", title:"Assigned to wholesale, with times held", caption:"The lead goes to the wholesale lead with two meeting times held on the calendar.",
          d:{ stages:[["Inquiry","done"],["Research","done"],["Score","done"],["Meeting","now"],["Proposal",""]], waiting:"Sam Rivera, wholesale", reminder:"Today 11:00 AM", due:"Reply by Tue 8:42 AM" } },
        { kind:"approve", name:"Approve", title:"Reply ready for approval", caption:"Sam approves the reply. Every step is on the record.",
          d:{ summary:"A-tier lead. Send a personal reply with two meeting times and an offer of a tasting.",
              draft:"Hi Dana, congratulations on the Long Beach opening. We’d love to help you set up coffee for the new location. Could you do Wednesday at 10:30 AM or Thursday at 2:00 PM for a short call and a tasting?…",
              approver:"Sam Rivera, Wholesale Lead",
              audit:[["Nov 16, 8:42 AM","Inquiry received through the website"],["Nov 16, 8:45 AM","Business file built from 6 public sources"],["Nov 16, 8:46 AM","Scored A: new location, owner confirmed"],["Nov 16, 8:47 AM","Reply drafted and 2 meeting times held"]] } }
      ]
    },
    briefing: {
      url: "harborcoffee.orchestrata.io/stores/briefing",
      id: "BRF-1117",
      steps: [
        { kind:"arrive", name:"Arrive", title:"Yesterday’s sales synced", caption:"Overnight, the agents pull yesterday’s numbers from the point of sale.",
          d:{ from:"Point of sale, 2 locations", via:"POS connection", received:"Tue, Nov 17, 5:00 AM", subject:"Monday, Nov 16: 412 orders",
              body:"Orders, payments, inventory counts, cash drawers and staff hours for both locations.",
              files:[], clock:"Briefing goes out at 8:00 AM" } },
        { kind:"sort", name:"Review", title:"What changed overnight", caption:"Agents compare yesterday with the same day last week and flag what needs attention.",
          d:{ head:["Area","Result"], rows:[["Sales","$5,236, up 8% from last Monday","ok"],["Oat milk","About 2 days left","flag"],["Cash drawer 2","Closed $12.00 short","flag"],["Staff hours","1 shift still open","info"]] } },
        { kind:"check", name:"Plan", title:"Reorder and follow-ups drafted", caption:"A reorder and a short task list are drafted for the morning team.",
          d:{ head:["Item","Detail","Action"], rows:[["Oat milk","Sells about 6 cases a week","Order 3 cases","info"],["Butter croissants","Sold out by 2 PM, 3 days running","Bake one more tray","info"],["Drawer 2","Closed by Sam at 9:04 PM","Recount today","flag"],["Open shift","Jordan, clocked in since 6:00 AM yesterday","Ask to clock out","flag"]] } },
        { kind:"route", name:"Route", title:"Waiting on the owner’s OK", caption:"The briefing waits for the owner to approve the order before it goes out.",
          d:{ stages:[["Sync","done"],["Review","done"],["Plan","done"],["Owner OK","now"],["Sent",""]], waiting:"Maria Lopez, owner", reminder:"8:00 AM", due:"Order by 11:00 AM" } },
        { kind:"approve", name:"Approve", title:"Morning briefing ready", caption:"Maria approves the order and the task list from her phone.",
          d:{ summary:"Up 8% yesterday. Two things need you: oat milk and drawer 2. Approve the order and the team’s task list.",
              draft:"Good morning, Maria. Yesterday: $5,236 across 412 orders, up 8% from last Monday. Oat milk runs out in about 2 days, so I’ve drafted an order for 3 cases. Drawer 2 closed $12 short…",
              approver:"Maria Lopez, Owner",
              audit:[["Nov 17, 5:00 AM","Yesterday’s sales synced from the point of sale"],["Nov 17, 5:02 AM","Compared with last Monday"],["Nov 17, 5:03 AM","2 items flagged, reorder drafted"],["Nov 17, 8:00 AM","Briefing sent to the owner"]] } }
      ]
    },
    catering: {
      url: "harborcoffee.orchestrata.io/inbox/CAT-1187",
      id: "CAT-1187",
      steps: [
        { kind:"arrive", name:"Arrive", title:"New catering request", caption:"A catering request lands in the shared inbox.",
          d:{ from:"Ana Brooks, Brightline Studios", via:"Email", received:"Mon, Nov 16, 4:18 PM", subject:"Coffee bar for our team offsite",
              body:"We’re hosting 60 people on Friday, December 4, from 8 to 11 AM at our office in Santa Monica. Can you bring a coffee bar? What would it cost?",
              files:["floor_plan.pdf"], clock:"Reply within 1 business day" } },
        { kind:"sort", name:"Read", title:"Request details pulled", caption:"Agents read the email and the attachment and pull out the details.",
          d:{ head:["Detail","Found"], rows:[["Guests","60","ok"],["Date and time","Fri, Dec 4, 8 to 11 AM","ok"],["Location","Santa Monica office, floor plan attached","ok"],["Dietary needs","Not mentioned","flag"]] } },
        { kind:"check", name:"Check", title:"Checked against the calendar and pricing", caption:"Staff availability and the price are checked, and a quote is drafted.",
          d:{ head:["Item","Value","Check"], rows:[["Baristas","2 free on Dec 4","Available","ok"],["Package","Coffee bar, 60 guests, 3 hours","$1,140","ok"],["Travel","4 miles","No fee","ok"],["Dietary needs","Unknown","Ask in the reply","flag"]] } },
        { kind:"route", name:"Route", title:"Date held for the catering manager", caption:"December 4 is held on the catering calendar while the manager reviews the quote.",
          d:{ stages:[["Request","done"],["Details","done"],["Quote","done"],["Manager OK","now"],["Booked",""]], waiting:"Catering manager", reminder:"Tomorrow 9:00 AM", due:"Reply by Tue, Nov 17" } },
        { kind:"approve", name:"Approve", title:"Quote ready for approval", caption:"The catering manager approves the quote and the reply goes out.",
          d:{ summary:"Quote $1,140 for a 3-hour coffee bar, hold December 4, and ask about dietary needs.",
              draft:"Hi Ana, we’d love to set up a coffee bar for your offsite on Friday, December 4. For 60 guests from 8 to 11 AM, our coffee bar package is $1,140, including two baristas…",
              approver:"Lena Park, Catering Manager",
              audit:[["Nov 16, 4:18 PM","Request received by email"],["Nov 16, 4:19 PM","Details pulled from the email and floor plan"],["Nov 16, 4:21 PM","Calendar and pricing checked, quote drafted"],["Nov 16, 4:22 PM","December 4 held on the catering calendar"]] } }
      ]
    }
  };

  var state = { scen:"leads", step:0, seen:{leads:[0], briefing:[0], catering:[0]}, approved:{} };
  var stage = document.getElementById("stage");
  var prevBtn = document.getElementById("prev");
  var nextBtn = document.getElementById("next");

  function chip(cls, text){ return '<span class="chip ' + esc(cls) + '">' + esc(text) + '</span>'; }
  var stateWord = { done:", complete", now:", current stage" };

  function panel(s, id){
    var d = s.d, h = '<div class="stage-head"><h3 id="stage-title" tabindex="-1">' + esc(s.title) + '</h3><span class="id">' + esc(id) + '</span></div>';
    if (s.kind === "arrive"){
      h += '<div class="card"><dl class="meta"><dt>From</dt><dd>' + esc(d.from) + '</dd><dt>Received</dt><dd>' + esc(d.received) + ' via ' + esc(d.via) + '</dd><dt>Subject</dt><dd>' + esc(d.subject) + '</dd></dl></div>';
      h += '<p class="quote">' + esc(d.body) + '</p>';
      if (d.files.length) h += '<ul class="files" aria-label="Attachments">' + d.files.map(function(f){ return '<li class="file">' + esc(f) + '</li>'; }).join("") + '</ul>';
      h += '<p class="clock">' + esc(d.clock) + '</p>';
    } else if (s.kind === "sort"){
      h += '<div class="table-scroll"><table class="rows"><caption class="sr">' + esc(s.title) + '</caption><thead><tr><th scope="col">' + esc(d.head[0]) + '</th><th scope="col">' + esc(d.head[1]) + '</th></tr></thead><tbody>' +
        d.rows.map(function(r){ return '<tr><td>' + esc(r[0]) + '</td><td>' + chip(r[2], r[1]) + '</td></tr>'; }).join("") + '</tbody></table></div>';
    } else if (s.kind === "check"){
      h += '<div class="table-scroll"><table class="rows"><caption class="sr">' + esc(s.title) + '</caption><thead><tr><th scope="col">' + esc(d.head[0]) + '</th><th scope="col">' + esc(d.head[1]) + '</th><th scope="col">' + esc(d.head[2]) + '</th></tr></thead><tbody>' +
        d.rows.map(function(r){ return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td><td>' + chip(r[3], r[2]) + '</td></tr>'; }).join("") + '</tbody></table></div>';
    } else if (s.kind === "route"){
      h += '<ol class="track" aria-label="Stages">' + d.stages.map(function(st){
        return '<li class="stg ' + esc(st[1]) + '">' + esc(st[0]) + (stateWord[st[1]] ? '<span class="sr">' + stateWord[st[1]] + '</span>' : '') + '</li>';
      }).join("") + '</ol>';
      h += '<p class="waiting"><span>Waiting on <b>' + esc(d.waiting) + '</b></span><span>Reminder <b>' + esc(d.reminder) + '</b></span><span>Due <b>' + esc(d.due) + '</b></span></p>';
    } else if (s.kind === "approve"){
      var ok = !!state.approved[state.scen];
      h += '<p>' + esc(d.summary) + '</p><div class="draft" id="draft">' + esc(d.draft) + '</div>';
      h += ok ? '<p class="done-banner" id="done-banner" tabindex="-1">✓ Approved and sent by ' + esc(d.approver) + '</p>'
              : '<div class="actions"><button class="btn btn-gold" type="button" data-act="approve">Approve and send</button><button class="btn btn-ghost" type="button" data-act="edit">Edit draft</button></div>';
      var rows = d.audit.slice();
      if (ok) rows.push(["Just now", "Approved and sent by " + d.approver]);
      h += '<ul class="audit" aria-label="Audit trail">' + rows.map(function(a){ return '<li><span class="t">' + esc(a[0]) + '</span><span>' + esc(a[1]) + '</span></li>'; }).join("") + '</ul>';
    }
    return h;
  }

  function render(focusTarget){
    var sc = SCEN[state.scen], s = sc.steps[state.step], n = sc.steps.length;
    stage.innerHTML = panel(s, sc.id);
    document.getElementById("demo-url").textContent = sc.url;
    document.querySelectorAll(".tab").forEach(function(t){ t.setAttribute("aria-pressed", String(t.dataset.scen === state.scen)); });
    document.querySelectorAll("[data-side]").forEach(function(a){ a.classList.toggle("on", a.dataset.side === state.scen); });
    var seen = state.seen[state.scen];
    document.getElementById("steps").innerHTML = sc.steps.map(function(x, i){
      return '<button class="step-btn' + (seen.indexOf(i) >= 0 ? ' seen' : '') + '" type="button" data-step="' + i + '"' + (i === state.step ? ' aria-current="step"' : '') + ' aria-label="Step ' + (i+1) + ' of ' + n + ': ' + esc(x.name) + '">' + (i+1) + '</button>';
    }).join("");
    document.getElementById("caption").innerHTML = '<b>Step ' + (state.step+1) + ' of ' + n + ', ' + esc(s.name) + ':</b> ' + esc(s.caption);
    prevBtn.disabled = state.step === 0;
    nextBtn.disabled = state.step === n - 1;
    nextBtn.textContent = state.step === n - 2 ? "Final step" : "Next step";

    // Keep keyboard focus somewhere sensible after the content changes (WCAG 2.4.3).
    var el = null;
    if (focusTarget === "step") el = document.querySelector('[data-step="' + state.step + '"]');
    else if (focusTarget === "stage") el = document.getElementById("stage-title");
    else if (focusTarget === "done") el = document.getElementById("done-banner");
    else if (focusTarget === "next") el = nextBtn;
    if (el) el.focus();
  }

  function go(i, from){
    var n = SCEN[state.scen].steps.length;
    state.step = Math.max(0, Math.min(n - 1, i));
    if (state.seen[state.scen].indexOf(state.step) < 0) state.seen[state.scen].push(state.step);
    var target = null;
    if (from === "step") target = "step";
    else if (from === "next" && state.step === n - 1) target = "stage";
    else if (from === "prev" && state.step === 0) target = "next";
    render(target);
  }

  document.addEventListener("click", function(e){
    var t = e.target.closest(".tab");
    if (t){ state.scen = t.dataset.scen; state.step = 0; render(null); return; }
    var sb = e.target.closest("[data-step]");
    if (sb){ go(Number(sb.dataset.step), "step"); return; }
    var a = e.target.closest("[data-act]");
    if (a && a.dataset.act === "approve"){ state.approved[state.scen] = true; render("done"); return; }
    if (a && a.dataset.act === "edit"){
      var dr = document.getElementById("draft");
      if (dr){
        dr.setAttribute("contenteditable", "true");
        dr.setAttribute("role", "textbox");
        dr.setAttribute("aria-multiline", "true");
        dr.setAttribute("aria-label", "Draft letter");
        dr.focus();
      }
      return;
    }
  });
  prevBtn.addEventListener("click", function(){ go(state.step - 1, "prev"); });
  nextBtn.addEventListener("click", function(){ go(state.step + 1, "next"); });

  render(null);
  })();

  // Pause control for the scrolling logos (WCAG 2.2.2).
  var mq = document.getElementById("marquees"), mt = document.getElementById("marquee-toggle");
  if (mt) mt.addEventListener("click", function(){
    var paused = mt.getAttribute("aria-pressed") !== "true";
    mt.setAttribute("aria-pressed", String(paused));
    mt.textContent = paused ? "Resume scrolling" : "Pause scrolling";
    mq.classList.toggle("static", paused);
  });

  // Small-screen menu: a disclosure button that controls the nav list.
  var menuBtn = document.querySelector(".menu-btn"), menu = document.getElementById("nav-menu");
  function setMenu(open, refocus){
    menuBtn.setAttribute("aria-expanded", String(open));
    menu.classList.toggle("open", open);
    if (!open && refocus) menuBtn.focus();
  }
  menuBtn.addEventListener("click", function(){ setMenu(menuBtn.getAttribute("aria-expanded") !== "true"); });
  menu.addEventListener("click", function(e){ if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function(e){ if (e.key === "Escape" && menu.classList.contains("open")) setMenu(false, true); });
  window.matchMedia("(min-width: 861px)").addEventListener("change", function(m){ if (m.matches) setMenu(false); });


  // Inquiry forms (home page and /support/). Without JavaScript each is a plain form post; with
  // it, the form checks answers first, shows only the questions for the path chosen, and sends
  // without leaving the page. The support form has a fixed path (a hidden "kind" input).
  (function(){
    var form = document.getElementById("inquiry-form");
    if (!form || !window.fetch || !window.FormData) return;
    var note = document.getElementById("inquiry-note"), sent = document.getElementById("inquiry-sent");
    var summary = document.getElementById("inquiry-errors"), list = document.getElementById("inquiry-errors-list"), sumTitle = document.getElementById("inquiry-errors-title");
    var statusEl = document.getElementById("inquiry-status"), submit = document.getElementById("inquiry-submit");
    var submitLabel = submit.textContent, noun = form.getAttribute("data-noun") || "inquiry";
    var groups = {};
    Array.prototype.forEach.call(form.querySelectorAll("fieldset.group[data-path]"), function(g){ groups[g.getAttribute("data-path")] = g; });
    var interestsSet = document.getElementById("f-interests");
    var interestLabels = interestsSet ? Array.prototype.slice.call(interestsSet.querySelectorAll("[data-kinds]")) : [];
    var fixedKind = form.querySelector('input[type="hidden"][name="kind"]');
    var tried = false, busy = false;
    document.getElementById("f-started").value = String(Date.now());

    var EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[A-Za-z]{2,}$/;
    var PHONE = /^[+()0-9.\-\s]{7,30}(?:\s*(?:x|ext\.?)\s*\d{1,6})?$/i;
    function kind(){
      if (fixedKind) return fixedKind.value;
      var k = form.querySelector('input[name="kind"]:checked'); return k ? k.value : "";
    }
    function checked(name){ return !!form.querySelector('input[name="' + name + '"]:checked'); }
    function validUrl(v){
      try { var u = new URL(/^https?:\/\//i.test(v) ? v : "https://" + v); return (u.protocol === "https:" || u.protocol === "http:") && u.hostname.indexOf(".") > 0; }
      catch (err){ return false; }
    }

    // In page order, so the error summary lists problems top to bottom. Checks for fields that
    // aren't on this page are dropped.
    var checks = [
      { id:"f-kind", focus:"f-kind-smb", field:"kind", test:function(){ return kind() ? "" : "Choose what brings you here"; } },
      { id:"f-support-business", when:"support", field:"support_business", test:function(v){ return v ? "" : "Enter your business name"; } },
      { id:"f-interests", when:"any", field:"interests", focusFirst:true, test:function(){
          if (checked("interests")) return "";
          return { smb:"Choose at least one product", partner:"Choose how you want to work with us",
                   hire:"Choose at least one service", work:"Choose AI consulting, staff augmentation or both",
                   support:"Choose what your question is about" }[kind()];
        } },
      { id:"f-support-urgency", when:"support", field:"urgency", focusFirst:true, test:function(){ return checked("urgency") ? "" : "Choose how urgent this is"; } },
      { id:"f-support-details", when:"support", field:"support_details", test:function(v){ return v ? "" : "Tell us what’s happening"; } },
      { id:"f-biz-name", when:"smb", field:"business_name", test:function(v){ return v ? "" : "Enter your business name"; } },
      { id:"f-partner-company", when:"partner", field:"partner_company", test:function(v){ return v ? "" : "Enter your company name"; } },
      { id:"f-partner-type", when:"partner", field:"partner_type", test:function(v){ return v ? "" : "Choose your type of company"; } },
      { id:"f-organization", when:"hire", field:"organization", test:function(v){ return v ? "" : "Enter your organization’s name"; } },
      { id:"f-skills", when:"work", field:"skills", test:function(v){ return v ? "" : "Tell us your role and core skills"; } },
      { id:"f-profile", when:"work", field:"profile_url", test:function(v){ return !v || validUrl(v) ? "" : "Enter a web address like linkedin.com/in/yourname, or leave it blank"; } },
      { id:"f-name", field:"name", test:function(v){ return v ? "" : "Enter your name"; } },
      { id:"f-email", field:"email", test:function(v){ return !v ? "Enter your email address" : EMAIL.test(v) ? "" : "Enter an email address like name@example.com"; } },
      { id:"f-phone", field:"phone", test:function(v){ return !v || (PHONE.test(v) && v.replace(/\D/g, "").length >= 7) ? "" : "Enter a phone number like (310) 555-0100, or leave it blank"; } }
    ].filter(function(c){ return document.getElementById(c.id); });

    // Fields required only on one path (the support form's fields are always required).
    var requiredOn = { "f-biz-name":"smb", "f-partner-company":"partner", "f-partner-type":"partner", "f-organization":"hire", "f-skills":"work" };

    function showPath(){
      var k = kind();
      Object.keys(groups).forEach(function(key){ groups[key].hidden = key !== k; groups[key].disabled = key !== k; });
      if (interestsSet){
        // Interests: only the options that fit the path, and none until a path is chosen.
        interestsSet.hidden = !k;
        interestLabels.forEach(function(l){
          var fits = (" " + l.getAttribute("data-kinds") + " ").indexOf(" " + k + " ") >= 0;
          l.hidden = !fits;
          var box = l.querySelector("input");
          box.disabled = !fits;
          if (!fits) box.checked = false;
        });
      }
      Object.keys(requiredOn).forEach(function(id){
        var el = document.getElementById(id);
        if (el) el.required = requiredOn[id] === k;
      });
    }

    function setError(c, msg){
      var el = document.getElementById(c.id);
      document.getElementById(c.id + "-err").textContent = msg;
      var targets = el.tagName === "FIELDSET" ? el.querySelectorAll("input") : [el];
      Array.prototype.forEach.call(targets, function(t){ if (msg) t.setAttribute("aria-invalid", "true"); else t.removeAttribute("aria-invalid"); });
    }

    function validate(){
      var k = kind(), errors = [];
      checks.forEach(function(c){
        var el = document.getElementById(c.id), msg = "";
        if (!c.when || c.when === k || (c.when === "any" && k)) msg = c.test(el.tagName === "FIELDSET" ? "" : el.value.trim());
        if (c.focusFirst){ var first = el.querySelector("input:not([disabled])"); c.focus = first ? first.id : null; }
        setError(c, msg);
        if (msg) errors.push({ c:c, msg:msg });
      });
      return errors;
    }

    function showSummary(errors, moveFocus){
      if (!errors.length){ summary.hidden = true; return; }
      list.innerHTML = "";
      errors.forEach(function(e){
        var li = document.createElement("li"), a = document.createElement("a");
        a.href = "#" + (e.c.focus || e.c.id); a.setAttribute("data-target", e.c.focus || e.c.id); a.textContent = e.msg;
        li.appendChild(a); list.appendChild(li);
      });
      sumTitle.textContent = errors.length === 1 ? "Check this answer" : "Check these " + errors.length + " answers";
      summary.hidden = false;
      if (moveFocus) summary.focus();
    }

    function setStatus(msg, bad){ statusEl.textContent = msg; statusEl.classList.toggle("bad", !!bad); }
    function idle(){ busy = false; submit.removeAttribute("aria-disabled"); submit.textContent = submitLabel; }

    list.addEventListener("click", function(e){
      var a = e.target.closest("a");
      if (!a) return;
      e.preventDefault();
      document.getElementById(a.getAttribute("data-target")).focus();
    });

    form.addEventListener("change", function(e){ if (e.target.name === "kind") showPath(); });
    ["input", "change"].forEach(function(type){
      form.addEventListener(type, function(){ if (tried && !summary.hidden) showSummary(validate(), false); });
    });

    form.addEventListener("submit", function(e){
      e.preventDefault();
      if (busy) return;
      tried = true;
      setStatus("", false);
      var errors = validate();
      if (errors.length){ showSummary(errors, true); return; }
      summary.hidden = true;

      var fd = new FormData(form), body = {};
      fd.forEach(function(v, key){ if (key !== "interests") body[key] = typeof v === "string" ? v.trim() : v; });
      body.interests = fd.getAll("interests");

      busy = true; submit.setAttribute("aria-disabled", "true"); submit.textContent = "Sending…";
      setStatus("Sending your " + noun + "…", false);
      fetch(form.action, { method:"POST", headers:{ "Content-Type":"application/json" }, body:JSON.stringify(body) })
        .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ return { status:r.status, body:j }; }); })
        .then(function(res){
          if (res.status === 200 && res.body.ok){
            document.getElementById("inquiry-sent-msg").textContent = "A person on our team reads every " + noun + " and will reply to " + body.email + ".";
            form.hidden = true; if (note) note.hidden = true;
            sent.classList.add("show"); sent.focus();
            return;
          }
          idle();
          if (res.status === 400 && res.body.fields && res.body.fields.length){
            var fromServer = [];
            checks.forEach(function(c){
              if (res.body.fields.indexOf(c.field) < 0) return;
              var el = document.getElementById(c.id), msg = c.test(el.tagName === "FIELDSET" ? "" : el.value.trim()) || "Check this answer";
              setError(c, msg); fromServer.push({ c:c, msg:msg });
            });
            if (fromServer.length){ showSummary(fromServer, true); return; }
          }
          setStatus(res.status === 429 ? "Too many tries from this connection. Please wait an hour and try again." : "Your " + noun + " didn’t send. Please try again in a few minutes.", true);
        }, function(){
          idle();
          setStatus("Your " + noun + " didn’t send. Check your connection and try again.", true);
        });
    });

    // Links say which path to open. From another page: /?for=small-business&type=restaurant#contact
    // or /support/?want=bookings. On this page: <a href="#contact" data-for="partner" data-want="refer">.
    var kinds = { "small-business":"f-kind-smb", "partner":"f-kind-partner", "organization":"f-kind-hire", "work":"f-kind-work" };
    var bizType = document.getElementById("f-biz-type");
    function preselect(forVal, typeVal, wantVal, force){
      var id = kinds[forVal], radio = id && document.getElementById(id);
      if (radio && (force || !kind())) radio.checked = true;
      if (bizType && typeVal && /^[a-z_]+$/.test(typeVal) && bizType.querySelector('option[value="' + typeVal + '"]') && (force || !bizType.value)) bizType.value = typeVal;
      showPath();
      if (wantVal && /^[a-z]+$/.test(wantVal)){
        var box = document.getElementById("f-int-" + wantVal);
        if (box && !box.disabled) box.checked = true;
      }
    }
    var params = new URLSearchParams(location.search);
    preselect(params.get("for"), params.get("type"), params.get("want"), false);
    // Partner type, on the Partners page: /partners/?ptype=processor#apply or <a data-ptype="it_msp">.
    var partnerType = document.getElementById("f-partner-type");
    function setPartnerType(v){
      if (partnerType && v && /^[a-z_]+$/.test(v) && partnerType.querySelector('option[value="' + v + '"]')) partnerType.value = v;
    }
    setPartnerType(params.get("ptype"));
    document.addEventListener("click", function(e){
      var a = e.target.closest ? e.target.closest("a[data-for], a[data-ptype]") : null;
      if (!a) return;
      if (a.hasAttribute("data-for")) preselect(a.getAttribute("data-for"), a.getAttribute("data-type"), a.getAttribute("data-want"), true);
      setPartnerType(a.getAttribute("data-ptype"));
    });
  })();
  // App library filters (home page). Without JavaScript every app shows and the filter bar stays hidden.
  (function(){
    var bar = document.getElementById("plugin-filters"), list = document.getElementById("plugin-list");
    if (!bar || !list) return;
    var items = Array.prototype.slice.call(list.children), live = document.getElementById("plugin-count");
    bar.hidden = false;
    bar.addEventListener("click", function(e){
      var b = e.target.closest("button[data-cat]");
      if (!b) return;
      Array.prototype.forEach.call(bar.querySelectorAll("button"), function(x){ x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      var cat = b.getAttribute("data-cat"), n = 0;
      items.forEach(function(li){ var show = cat === "all" || li.getAttribute("data-cat") === cat; li.hidden = !show; if (show) n++; });
      live.textContent = "Showing " + n + (n === 1 ? " app" : " apps") + (cat === "all" ? "" : " in " + b.textContent.trim());
    });
  })();
})();
