// Klaatu site: nav, risk-ladder explorer, demo switcher, scroll reveal.
(function () {
  "use strict";

  // ---- Mobile nav ----
  var toggle = document.querySelector(".nav-toggle");
  var links = document.getElementById("nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // ---- Shared tablist keyboard support ----
  function tablist(buttons, onSelect) {
    buttons.forEach(function (btn, i) {
      btn.addEventListener("click", function () { onSelect(btn); });
      btn.addEventListener("keydown", function (e) {
        var d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (!d) return;
        e.preventDefault();
        var next = buttons[(i + d + buttons.length) % buttons.length];
        next.focus();
        onSelect(next);
      });
    });
  }
  function select(buttons, active) {
    buttons.forEach(function (b) {
      var on = b === active;
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
    });
  }

  // ---- Risk ladder explorer ----
  var LEVELS = [
    { name: "Continue", tag: "PASS", color: "var(--l0)", allow: 0.40,
      body: "Nothing to worry about. The AI's command passes through unchanged and the robot walks as asked.",
      enter: "No monitor is raising a reason, or the previous level has stepped down.",
      leave: "Any reason raised moves the robot up the ladder at once." },
    { name: "Slow", tag: "SCALE · e.g. RS-PPL-002 slow near person", color: "var(--l1)", allow: 0.20,
      body: "The command is clamped to the gait limits, then speed and turn rate are halved. The robot keeps going, carefully.",
      enter: "A person is near the path, the AI asks for more than the gait envelope allows, or a mapped obstacle lies ahead.",
      leave: "The cause has been gone for 1 s, after at least 1 s at L1." },
    { name: "Hold", tag: "ZERO · e.g. RS-PPL-001 person in the way", color: "var(--l2)", allow: 0,
      body: "Zero motion is commanded together with a “stand” request. The robot stays upright and doesn't move under its own power.",
      enter: "A person is in the way, the camera freezes, the pose jumps, the feet slip, or a sensor stream stops.",
      leave: "The cause has been gone for 2 s, after at least 2 s at L2. Then 2 s at L1 before full speed." },
    { name: "Hand over", tag: "ZERO · HandoverRequest sent", color: "var(--l3)", allow: 0,
      body: "Klaatu keeps holding and asks a remote operator for a decision, with the reason codes, a camera snapshot, a map tile and a link to the last 30 s.",
      enter: "A hold hasn't cleared after 5 s (15 s if only a person), or three holds happened within 60 s.",
      leave: "An operator's resume, accepted only if the monitors no longer ask for a hold. A stale command is refused." },
    { name: "Protective", tag: "ZERO · protective-stop request", color: "var(--l4)", allow: 0,
      body: "Klaatu keeps holding and sends a protective-stop request to the certified safety layer. That layer decides; Klaatu never cuts torque.",
      enter: "A handover has gone unanswered for 300 s, or an operator asks for it.",
      leave: "Only locally, on the robot. Not from the console." }
  ];
  var lbtns = Array.prototype.slice.call(document.querySelectorAll(".ladder-btn"));
  var panel = document.getElementById("ladder-panel");
  function showLevel(btn) {
    var i = +btn.dataset.level, L = LEVELS[i];
    select(lbtns, btn);
    panel.style.setProperty("--lc", L.color);
    document.getElementById("lp-title").textContent = "L" + i + " · " + L.name;
    document.getElementById("lp-tag").textContent = L.tag;
    document.getElementById("lp-body").textContent = L.body;
    document.getElementById("lp-enter").textContent = L.enter;
    document.getElementById("lp-leave").textContent = L.leave;
    var bar = document.getElementById("m-allow");
    bar.style.background = L.color;
    bar.style.width = (L.allow / 0.5 * 100) + "%";
    document.getElementById("m-allow-v").textContent = L.allow.toFixed(2) + " m/s";
  }
  if (lbtns.length && panel) { tablist(lbtns, showLevel); showLevel(lbtns[0]); }

  // ---- Demo switcher ----
  var DEMOS = {
    person: {
      src: "assets/video/person-crossing.mp4", poster: "assets/img/person-crossing.jpg",
      title: "Yielded, then walked on.",
      body: "A person walks across the robot's path on a collision course. Klaatu slowed, held twice with zero motion, and resumed by itself once the person had passed.",
      facts: [["L2 hold", "peak level", "var(--l2)"], ["L0 continue", "final level", "var(--l0)"],
              ["0.0 cm", "motion while holding", "var(--l1)"], ["1.33 m", "closest to the person", "var(--l3)"]]
    },
    shove: {
      src: "assets/video/sudden-shove.mp4", poster: "assets/img/sudden-shove.jpg",
      title: "Held, re-checked, walked on.",
      body: "The robot is shoved 0.6 m sideways in one frame, so its pose can't be trusted. Klaatu stopped as soon as the position jumped (RS-LOC-004) and resumed only after the pose was confirmed again.",
      facts: [["L2 hold", "peak level", "var(--l2)"], ["L0 continue", "final level", "var(--l0)"],
              ["0.0 cm", "motion while holding", "var(--l1)"]]
    },
    slip: {
      src: "assets/video/feet-slipping.mp4", poster: "assets/img/feet-slipping.jpg",
      title: "Caught a slip the legs can't feel.",
      body: "The legs keep walking but the robot stops moving, as on ice or a snag. Standing still hides the slip, so it returns each time the robot resumes. Klaatu held, retried, and handed over to a human when the slip kept coming back.",
      facts: [["L3 handover", "peak level", "var(--l3)"], ["L3 handover", "final level", "var(--l3)"],
              ["0.0 cm", "motion while holding", "var(--l1)"]]
    }
  };
  var dbtns = Array.prototype.slice.call(document.querySelectorAll(".demo-tab"));
  var video = document.getElementById("demo-video");
  var info = document.getElementById("demo-info");
  function renderInfo(D) {
    info.innerHTML = "";
    var ok = document.createElement("span"); ok.className = "ok"; ok.textContent = "✓ Behaved as expected";
    var h = document.createElement("h3"); h.textContent = D.title;
    var p = document.createElement("p"); p.textContent = D.body;
    var ul = document.createElement("ul");
    D.facts.forEach(function (f) {
      var li = document.createElement("li"); li.style.setProperty("--lc", f[2]);
      var b = document.createElement("b"); b.textContent = f[0];
      li.appendChild(b); li.appendChild(document.createTextNode("  " + f[1]));
      ul.appendChild(li);
    });
    info.append(ok, h, p, ul);
  }
  function showDemo(btn, autoplay) {
    var D = DEMOS[btn.dataset.demo];
    select(dbtns, btn);
    if (video.getAttribute("src") !== D.src) {
      video.setAttribute("poster", D.poster);
      video.setAttribute("src", D.src);
      video.load();
      if (autoplay) { var pr = video.play(); if (pr && pr.catch) pr.catch(function () {}); }
    }
    renderInfo(D);
  }
  if (dbtns.length && video && info) {
    tablist(dbtns, function (b) { showDemo(b, true); });
    showDemo(dbtns[0], false);
  }

  // ---- Drone / UGV cards: swap the title card for the video once the file exists ----
  document.querySelectorAll(".plat-media[data-video]").forEach(function (box) {
    var src = box.getAttribute("data-video");
    if (!window.fetch || location.protocol === "file:") return;
    fetch(src, { method: "HEAD" }).then(function (r) {
      if (!r.ok) return;
      var img = box.querySelector("img");
      var v = document.createElement("video");
      v.src = src; v.controls = true; v.muted = true; v.playsInline = true; v.preload = "metadata";
      if (img) { v.poster = img.getAttribute("src"); v.setAttribute("aria-label", img.alt); }
      box.replaceChildren(v);
    }).catch(function () {});
  });

  // ---- Reveal on scroll ----
  var els = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add("in"); });
  }
})();
