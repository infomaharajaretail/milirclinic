/* Clinic virtual assistant. Conversation flows are BUILT from the JSON block #clinicBotConfig
   (generated from site.json, departments.json, services.json, doctors.json) - nothing clinic-specific is typed here. */
(function () {
  "use strict";
  var cfgEl = document.getElementById("clinicBotConfig");
  var launcher = document.getElementById("clinicBotLauncher");
  var panel = document.getElementById("clinicBotPanel");
  var closeBtn = document.getElementById("clinicBotClose");
  var chat = document.getElementById("clinicBotChat");
  if (!cfgEl || !launcher || !panel || !chat) return;
  var cfg;
  try { cfg = JSON.parse(cfgEl.textContent); } catch (e) { return; }

  var started = false, replyTimer;
  var greeting = document.getElementById("clinicBotGreeting");
  var greetingDismissed = false;
  var greetingTimer;
  var MENU = "start";

  function icon(cls) { var i = document.createElement("i"); i.className = "bi " + cls; i.setAttribute("aria-hidden", "true"); return i; }
  function scrollDown() { requestAnimationFrame(function () { chat.scrollTop = chat.scrollHeight; }); }
  function row(user) { var r = document.createElement("div"); r.className = "clinic-bot-row" + (user ? " user" : ""); return r; }
  function addMessage(text, user) {
    var r = row(user), b = document.createElement("div");
    b.className = "clinic-bot-bubble"; b.textContent = text; r.appendChild(b); chat.appendChild(r); scrollDown();
  }
  function addBot(nodes) {
    var r = row(false), b = document.createElement("div");
    b.className = "clinic-bot-bubble";
    [].concat(nodes).forEach(function (n) { b.appendChild(typeof n === "string" ? document.createTextNode(n) : n); });
    r.appendChild(b); chat.appendChild(r); scrollDown();
  }
  function link(href, text, external) {
    var a = document.createElement("a"); a.href = href; a.textContent = text;
    if (external) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
    return a;
  }
  function typing() {
    var r = row(false); r.id = "clinicBotTyping";
    var t = document.createElement("div"); t.className = "clinic-bot-typing";
    t.setAttribute("aria-label", "Assistant is typing");
    t.innerHTML = "<span></span><span></span><span></span><small class='typing-label'>Typing...</small>";
    r.appendChild(t); chat.appendChild(r); scrollDown();
  }
  function options(list) {
    var w = document.createElement("div"); w.className = "clinic-bot-options";
    list.forEach(function (o) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "clinic-bot-option";
      if (o.icon) b.appendChild(icon(o.icon));
      b.appendChild(document.createTextNode(o.label));
      b.addEventListener("click", function () { addMessage(o.label, true); o.run(); });
      w.appendChild(b);
    });
    chat.appendChild(w); scrollDown();
  }
  function say(nodes, opts, withTyping) {
    function render() {
      var t = document.getElementById("clinicBotTyping"); if (t) t.remove();
      addBot(nodes); if (opts && opts.length) options(opts);
    }
    window.clearTimeout(replyTimer);
    if (withTyping === false) render(); else { typing(); replyTimer = window.setTimeout(render, 700); }
  }

  var menuOpt = { label: "Main menu", icon: "bi-arrow-left", run: function () { start(); } };
  var bookOpt = { label: "Book an appointment", icon: "bi-calendar2-check", run: function () { appointment(); } };

  function start() {
    var opts = [bookOpt];
    cfg.departments.forEach(function (d, i) {
      opts.push({ label: d.shortName, icon: d.icon, run: function () { department(i); } });
    });
    opts.push({ label: "Meet our doctors", icon: "bi-person-badge", run: doctors });
    opts.push({ label: "Location & contact", icon: "bi-geo-alt", run: contact });
    say("Hi! 👋 Welcome to " + cfg.name + ". What can I help you with today?", opts);
  }
  function department(i) {
    var d = cfg.departments[i];
    var opts = d.categories.map(function (c, j) { return { label: c.name, icon: c.icon, run: function () { category(i, j); } }; });
    opts.push({ label: "Open the " + d.shortName + " page", icon: "bi-box-arrow-up-right", run: function () {
      say([ "Here is the page: ", link(d.url, d.name) ], [bookOpt, menuOpt], false); } });
    opts.push(menuOpt);
    say("Choose a category in " + d.name + " to see its services.", opts);
  }
  function category(i, j) {
    var d = cfg.departments[i], c = d.categories[j];
    var opts = c.services.map(function (s) {
      return { label: s.name, icon: s.icon, run: function () {
        say([ "Here is the information page: ", link(s.url, "View " + s.name) ], [
          bookOpt,
          { label: "Back to " + d.shortName, icon: "bi-arrow-left", run: function () { department(i); } },
          menuOpt ], false); } };
    });
    opts.push({ label: "Back to " + d.shortName, icon: "bi-arrow-left", run: function () { department(i); } });
    say("Services in " + c.name + ". Select one to read about it. For advice on what suits you, please consult the clinic.", opts);
  }
  function doctors() {
    var names = cfg.doctors.map(function (d) { return d.name + " (" + d.qualifications + "), " + d.specialization + ", " + d.experienceYears + " years of experience"; });
    say([ "Our doctors: " + names.join("; ") + ". ", link(cfg.doctorsUrl, "View doctor profiles") ], [bookOpt, menuOpt]);
  }
  function appointment() {
    say([ "You can request an appointment online. The clinic team will contact you to confirm availability. ",
      link(cfg.appointmentUrl, "Open the appointment page") ], [
      { label: "Call the clinic", icon: "bi-telephone", run: call }, menuOpt ]);
  }
  function call() {
    say([ "Call the clinic at ", link("tel:" + cfg.phone, cfg.phoneDisplay), "." ], [bookOpt, menuOpt], false);
  }
  function contact() {
    var opts = [ { label: "Call " + cfg.phoneDisplay, icon: "bi-telephone", run: call } ];
    if (cfg.whatsapp) opts.push({ label: "Message on WhatsApp", icon: "bi-whatsapp", run: function () {
      var url = "https://wa.me/" + cfg.whatsapp + "?text=" + encodeURIComponent("Hello " + cfg.shortName + ", I would like to contact the clinic.");
      say([ "You can message the clinic on ", link(url, "WhatsApp", true), "." ], [bookOpt, menuOpt], false); } });
    opts.push({ label: "Get directions", icon: "bi-map", run: function () {
      say([ link(cfg.directionsUrl, "Open directions in Google Maps", true) ], [menuOpt], false); } });
    opts.push({ label: "Clinic hours", icon: "bi-clock", run: function () { say(cfg.hoursNote, [bookOpt, { label: "Call the clinic", icon: "bi-telephone", run: call }, menuOpt]); } });
    opts.push(menuOpt);
    say(cfg.name + " is at " + cfg.address + ". Choose how you would like to contact or find us.", opts);
  }

  function open() {
  window.clearTimeout(greetingTimer);
  if (greeting) greeting.classList.add("is-hidden");

  panel.classList.add("is-open");
  launcher.setAttribute("aria-expanded", "true");

  if (!started) {
    started = true;
    start();
  }
  if (closeBtn) closeBtn.focus();
  }

  function close() { panel.classList.remove("is-open"); launcher.setAttribute("aria-expanded", "false"); launcher.focus(); }
  launcher.addEventListener("click", function () { panel.classList.contains("is-open") ? close() : open(); });
  closeBtn.addEventListener("click", close);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && panel.classList.contains("is-open")) close(); });

  if (greeting) {
    greetingTimer = window.setTimeout(function () {
      if (!greetingDismissed && !panel.classList.contains("is-open")) {
        greeting.classList.remove("is-hidden");
      }
    }, 5000);

    greeting.addEventListener("click", function (event) {
      event.stopPropagation();

      if (event.target.closest("#clinicBotGreetingClose")) {
        greetingDismissed = true;
        greeting.classList.add("is-hidden");
        window.clearTimeout(greetingTimer);
        return;
      }

      greetingDismissed = true;
      greeting.classList.add("is-hidden");
      window.clearTimeout(greetingTimer);
      open();
    });
  }

})();