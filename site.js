/* DayLeaf — public website interactions (no dependencies, no tracking). */
(function () {
  "use strict";
  var d = document;

  /* ---------- footer year ---------- */
  var year = d.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- horizontal chapters ---------- */
  var track = d.querySelector(".chapter-track");
  var navLinks = Array.prototype.slice.call(d.querySelectorAll("[data-nav]"));
  if (track) {
    var chapters = Array.prototype.slice.call(track.children);
    var index = function () { return Math.round(track.scrollLeft / track.clientWidth); };
    var lastLeft = track.scrollLeft;
    var updateDock = function () {
      var left = track.scrollLeft;
      if (left !== lastLeft) track.classList.toggle("going-back", left < lastLeft);
      lastLeft = left;
      var active = chapters[index()];
      navLinks.forEach(function (link) {
        if (active && link.dataset.nav === active.id) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    };
    var showChapter = function (number, reset) {
      var chapter = chapters[number];
      if (!chapter) return;
      if (reset) chapter.scrollTop = 0;
      track.scrollTo({ left: number * track.clientWidth });
    };
    navLinks.forEach(function (link, number) {
      link.addEventListener("click", function (event) {
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (location.hash !== link.hash) history.pushState(null, "", link.hash);
        showChapter(number, true);
      });
    });
    window.addEventListener("popstate", function () {
      var number = chapters.findIndex(function (chapter) { return "#" + chapter.id === location.hash; });
      if (number !== -1 || !location.hash) showChapter(Math.max(0, number), false);
    });
    var lastTurn = -Infinity;
    track.addEventListener("wheel", function (event) {
      if (event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      var current = index();
      var direction = Math.sign(event.deltaY);
      var chapter = chapters[current];
      if (!chapter || !chapters[current + direction]) return;
      // Read long chapters vertically, then keep turning in the same direction.
      var remaining = direction > 0
        ? chapter.scrollHeight - chapter.clientHeight - chapter.scrollTop
        : chapter.scrollTop;
      if (performance.now() - lastTurn < 400) {
        event.preventDefault();
        return;
      }
      if (remaining > 2) return;
      event.preventDefault();
      lastTurn = performance.now();
      showChapter(current + direction, direction > 0);
    }, { passive: false });
    track.addEventListener("scroll", updateDock, { passive: true });
    window.addEventListener("resize", updateDock);
    updateDock();
    d.addEventListener("keydown", function (event) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
          event.target.closest("input, textarea, select, [contenteditable], [role=tablist]")) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      showChapter(index() + (event.key === "ArrowLeft" ? -1 : 1), false);
    });
  }

  /* ---------- reveal on scroll ---------- */
  var reveals = Array.prototype.slice.call(d.querySelectorAll("[data-reveal]"));
  if ("IntersectionObserver" in window) {
    var revealIO = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      { root: track, threshold: 0.08 }
    );
    reveals.forEach(function (el) { revealIO.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- screenshot tour (accessible tabs) ---------- */
  var tablist = d.querySelector('[role="tablist"]');
  if (tablist) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    var selectTab = function (tab, moveFocus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        var panel = d.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
      if (moveFocus) tab.focus();
    };
    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () { selectTab(tab, false); });
      tab.addEventListener("keydown", function (event) {
        var next = null;
        if (event.key === "ArrowRight") next = tabs[(index + 1) % tabs.length];
        else if (event.key === "ArrowLeft") next = tabs[(index - 1 + tabs.length) % tabs.length];
        else if (event.key === "Home") next = tabs[0];
        else if (event.key === "End") next = tabs[tabs.length - 1];
        if (next) {
          event.preventDefault();
          selectTab(next, true);
        }
      });
    });
  }

  /* ---------- FAQ: keep one answer open at a time ---------- */
  var faqs = Array.prototype.slice.call(d.querySelectorAll(".faq-list details"));
  faqs.forEach(function (item) {
    item.addEventListener("toggle", function () {
      if (!item.open) return;
      faqs.forEach(function (other) { if (other !== item && other.open) other.open = false; });
    });
  });

  /* ---------- theme preview (real DayLeaf palette values) ---------- */
  var THEMES = [
    ["Meadow", "#fcfbf6", "#fffefa", "#305942", 1],
    ["Graphite", "#111213", "#191a1c", "#c3ef76", 0],
    ["Paper", "#fafbf9", "#ffffff", "#426e21", 1],
    ["Midnight", "#101221", "#181b31", "#b8afff", 0],
    ["Sand", "#faf5ea", "#fffbf2", "#89582e", 1],
    ["Pine", "#0e1815", "#15221e", "#81dfac", 0],
    ["Mono", "#050505", "#131313", "#eeeeee", 0],
    ["Eclipse", "#17121e", "#221a2d", "#dbadff", 0],
    ["Ink", "#0e151f", "#152130", "#87c7ff", 0],
    ["Slate", "#14171b", "#20242a", "#adc3d4", 0],
    ["Ember", "#1c1311", "#291c19", "#ffa787", 0],
    ["Clay", "#fff6ed", "#fffaf6", "#a1452b", 1],
    ["Basil", "#f2f6eb", "#fcfff5", "#3e6d33", 1],
    ["Lagoon", "#081b21", "#102932", "#6ee5da", 0],
    ["Rose", "#22151e", "#301e2a", "#ffabd6", 0],
    ["Blossom", "#fdf2f6", "#fffaff", "#a33868", 1],
    ["Butter", "#fdf7e0", "#fffdf3", "#815601", 1],
    ["Cobalt", "#11182c", "#1b2542", "#91acff", 0],
    ["Ice", "#eef6fe", "#fafdff", "#24569a", 1],
    ["Honey", "#201b12", "#2b2418", "#ffcf66", 0],
    ["Lavender", "#f6f3ff", "#fefcff", "#644bb6", 1],
    ["Orchid", "#1b1122", "#281a34", "#eba7ff", 0],
    ["Moss", "#151b13", "#20291d", "#bade83", 0],
    ["Cherry", "#211313", "#311d1d", "#ff9999", 0],
    ["Ocean", "#0c1921", "#152635", "#7dd4ff", 0]
  ];
  var twFrame = d.getElementById("twFrame");
  var swatchBox = d.getElementById("swatches");
  var themeName = d.getElementById("themeName");
  if (twFrame && swatchBox) {
    swatchBox.innerHTML = "";
    var applyTheme = function (theme) {
      var light = theme[4] === 1;
      twFrame.style.setProperty("--bg", theme[1]);
      twFrame.style.setProperty("--sf", theme[2]);
      twFrame.style.setProperty("--ac", theme[3]);
      twFrame.style.setProperty("--tx", light ? "#21332b" : "#f2f5f0");
      twFrame.style.setProperty("--mut", light ? "#5e6c62" : "#a9b8ae");
      if (themeName) themeName.textContent = theme[0];
      Array.prototype.forEach.call(swatchBox.children, function (btn) {
        var on = btn.getAttribute("data-theme") === theme[0];
        btn.classList.toggle("is-on", on);
        btn.setAttribute("aria-pressed", String(on));
      });
    };
    THEMES.forEach(function (theme) {
      var btn = d.createElement("button");
      btn.type = "button";
      btn.className = "swatch";
      btn.setAttribute("data-theme", theme[0]);
      btn.setAttribute("aria-label", theme[0] + " theme");
      btn.setAttribute("aria-pressed", "false");
      btn.title = theme[0];
      btn.style.setProperty("--bg", theme[1]);
      btn.style.setProperty("--ac", theme[3]);
      btn.appendChild(d.createElement("i"));
      btn.addEventListener("click", function () { applyTheme(theme); });
      swatchBox.appendChild(btn);
    });
    applyTheme(THEMES[0]);
  }

  /* ---------- live session illustration ---------- */
  var demo = d.querySelector(".live-demo");
  if (demo) {
    var TASKS = ["Pack the thermos", "Charge the camera", "Buy cocoa"];
    var COMMENTS = [
      "Cabin is booked for Friday to Sunday.",
      "I’ll bring the board games and a flask of cocoa.",
      "Let’s leave at 4 pm to miss the traffic."
    ];
    var POLL = ["Pancakes at the cabin", "Café in the village"];
    var FOCUS_MINUTES = 25;
    var timers = {};
    var state;

    function fresh() {
      return {
        actor: "Sam",
        tasks: [],
        comments: [],
        votes: { Sam: null, Maya: null },
        focusEnd: 0,
        activity: [],
        delivered: 0,
        busy: false,
        token: 0
      };
    }
    state = fresh();

    function win(actor) {
      return demo.querySelector('.demo-win[data-win="' + actor + '"]');
    }
    function pad(n) { return String(n).padStart(2, "0"); }
    function clockLabel() {
      var t = new Date(), h = t.getHours(), suffix = h >= 12 ? "PM" : "AM";
      h = h % 12 || 12;
      return h + ":" + pad(t.getMinutes()) + " " + suffix;
    }
    function fmtLeft() {
      var s = Math.max(0, Math.ceil((state.focusEnd - Date.now()) / 1000));
      return Math.floor(s / 60) + ":" + pad(s % 60);
    }

    function renderWindow(actor) {
      var root = win(actor);
      if (!root) return;

      var list = root.querySelector("[data-tasks]");
      list.innerHTML = "";
      ["Book the cabin"].concat(state.tasks).forEach(function (task) {
        var li = d.createElement("li");
        li.textContent = task;
        list.appendChild(li);
      });

      var pollBox = root.querySelector("[data-poll]");
      pollBox.innerHTML = "";
      POLL.forEach(function (label, index) {
        var count = (state.votes.Sam === index ? 1 : 0) + (state.votes.Maya === index ? 1 : 0);
        var mine = state.votes[actor] === index;
        var row = d.createElement("div");
        row.className = "poll-opt" + (mine ? " is-mine" : "");
        var fill = d.createElement("span");
        fill.className = "fill";
        fill.style.width = (count ? Math.max(24, (count / 2) * 100) : 0) + "%";
        row.appendChild(fill);
        var tick = d.createElement("span");
        tick.className = "tick";
        tick.textContent = mine ? "✓" : "";
        row.appendChild(tick);
        var text = d.createElement("span");
        text.className = "t";
        text.textContent = label;
        row.appendChild(text);
        var num = d.createElement("b");
        num.textContent = String(count);
        row.appendChild(num);
        pollBox.appendChild(row);
      });

      var focus = root.querySelector("[data-focus]");
      focus.innerHTML = '<svg class="ico" aria-hidden="true"><use href="#i-timer"/></svg>';
      var focusText = d.createElement("span");
      if (state.focusEnd > Date.now()) {
        focus.className = "demo-focus is-running";
        focusText.appendChild(d.createTextNode("Group focus · "));
        var countdown = d.createElement("b");
        countdown.setAttribute("data-countdown", "");
        countdown.textContent = fmtLeft();
        focusText.appendChild(countdown);
      } else {
        focus.className = "demo-focus";
        focusText.textContent = "Group focus · off";
      }
      focus.appendChild(focusText);

      var comment = root.querySelector("[data-comment]");
      comment.innerHTML = "";
      if (state.comments.length) {
        var latest = state.comments[state.comments.length - 1];
        comment.className = "demo-comment";
        var author = d.createElement("b");
        author.textContent = latest.who + ": ";
        comment.appendChild(author);
        comment.appendChild(d.createTextNode("“" + latest.text + "”"));
      } else {
        comment.className = "demo-comment is-empty";
        comment.textContent = "No comments yet.";
      }
    }

    function renderLog() {
      var log = d.getElementById("demoLog");
      if (!log) return;
      var counter = d.getElementById("demoCount");
      if (counter) counter.textContent = String(state.delivered);
      var counterWord = d.getElementById("demoCountWord");
      if (counterWord) counterWord.textContent = state.delivered === 1 ? "update" : "updates";
      log.innerHTML = "";
      if (!state.activity.length) {
        var empty = d.createElement("li");
        empty.className = "empty";
        empty.textContent = "Changes will show up here as they happen.";
        log.appendChild(empty);
        return;
      }
      state.activity.slice(0, 8).forEach(function (entry) {
        var li = d.createElement("li");
        var time = d.createElement("time");
        time.textContent = entry.time;
        li.appendChild(time);
        var text = d.createElement("span");
        var who = d.createElement("b");
        who.textContent = entry.who;
        text.appendChild(who);
        text.appendChild(d.createTextNode(" " + entry.msg));
        li.appendChild(text);
        log.appendChild(li);
      });
    }

    function renderControls() {
      var now = Date.now();
      Array.prototype.forEach.call(demo.querySelectorAll(".demo-btn"), function (btn) {
        var act = btn.getAttribute("data-act");
        var off = state.busy;
        if (act === "task" && state.tasks.length >= TASKS.length) off = true;
        if (act === "comment" && state.comments.length >= COMMENTS.length) off = true;
        if (act === "focus" && state.focusEnd > now) off = true;
        btn.disabled = off;
      });
      Array.prototype.forEach.call(demo.querySelectorAll(".actor"), function (btn) {
        var on = btn.getAttribute("data-actor") === state.actor;
        btn.classList.toggle("is-on", on);
        btn.setAttribute("aria-pressed", String(on));
      });
      var resetBtn = d.getElementById("demoReset");
      if (resetBtn) resetBtn.disabled = state.busy;
    }

    function setStatus(actor, syncing) {
      var root = win(actor);
      if (!root) return;
      var el = root.querySelector("[data-status]");
      if (!el) return;
      el.classList.toggle("is-syncing", !!syncing);
      var label = el.querySelector("span");
      if (label) label.textContent = syncing ? "Updating…" : "Live";
    }

    function showToast(actor, message) {
      var root = win(actor);
      if (!root) return;
      var el = root.querySelector("[data-toast]");
      if (!el) return;
      el.textContent = message;
      el.classList.add("is-show");
      clearTimeout(timers["toast-" + actor]);
      timers["toast-" + actor] = setTimeout(function () {
        el.classList.remove("is-show");
      }, 3400);
    }

    function act(kind) {
      if (state.busy) return;
      var who = state.actor;
      var peer = who === "Sam" ? "Maya" : "Sam";
      var message = "";

      if (kind === "task") {
        if (state.tasks.length >= TASKS.length) return;
        var task = TASKS[state.tasks.length];
        state.tasks.push(task);
        message = "added “" + task + "”";
      } else if (kind === "comment") {
        if (state.comments.length >= COMMENTS.length) return;
        var text = COMMENTS[state.comments.length];
        state.comments.push({ who: who, text: text });
        message = "posted a comment";
      } else if (kind === "vote") {
        state.votes[who] = state.votes[who] === 0 ? 1 : 0;
        message = "voted in a poll";
      } else if (kind === "focus") {
        if (state.focusEnd > Date.now()) return;
        state.focusEnd = Date.now() + FOCUS_MINUTES * 60000;
        message = "started " + FOCUS_MINUTES + " minutes of group focus";
      } else {
        return;
      }

      state.activity.unshift({ who: who, msg: message, time: clockLabel() });
      state.busy = true;
      var token = ++state.token;

      renderWindow(who);            /* the person acting sees it at once */
      renderLog();
      renderControls();
      setStatus(peer, true);        /* the other member's window catches up */

      clearTimeout(timers.sync);
      timers.sync = setTimeout(function () {
        if (token !== state.token) return;
        renderWindow(peer);
        setStatus(peer, false);
        state.delivered += 1;
        showToast(peer, who + " " + message + ".");
        state.busy = false;
        renderLog();
        renderControls();
      }, 700);
    }

    function resetDemo() {
      clearTimeout(timers.sync);
      state = fresh();
      ["Sam", "Maya"].forEach(function (actor) {
        renderWindow(actor);
        setStatus(actor, false);
        var toast = win(actor).querySelector("[data-toast]");
        if (toast) {
          toast.classList.remove("is-show");
          toast.textContent = "";
        }
        var root = win(actor);
        root.classList.remove("is-receiving");
      });
      renderLog();
      renderControls();
    }

    Array.prototype.forEach.call(demo.querySelectorAll(".demo-btn"), function (btn) {
      btn.addEventListener("click", function () { act(btn.getAttribute("data-act")); });
    });
    Array.prototype.forEach.call(demo.querySelectorAll(".actor"), function (btn) {
      btn.addEventListener("click", function () {
        if (state.busy) return;
        state.actor = btn.getAttribute("data-actor");
        renderControls();
      });
    });
    var resetBtn = d.getElementById("demoReset");
    if (resetBtn) resetBtn.addEventListener("click", resetDemo);

    /* countdown ticker for group focus */
    timers.tick = setInterval(function () {
      if (!state.focusEnd) return;
      if (state.focusEnd <= Date.now()) {
        state.focusEnd = 0;
        renderWindow("Sam");
        renderWindow("Maya");
        renderControls();
        return;
      }
      var text = fmtLeft();
      Array.prototype.forEach.call(demo.querySelectorAll("[data-countdown]"), function (el) {
        el.textContent = text;
      });
    }, 500);

    resetDemo();
  }
})();
