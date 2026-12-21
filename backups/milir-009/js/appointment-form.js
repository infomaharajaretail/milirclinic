/* Appointment form: validation, lazy-loaded reCAPTCHA v3, POST to the Cloudflare worker.
   All configuration is read from data-* attributes on <form id="clinicForm"> (set from site.json). */
(function () {
  "use strict";
  var form = document.getElementById("clinicForm");
  if (!form) return;

  var cfg = {
    workerUrl: form.dataset.workerUrl || "",
    siteKey: form.dataset.recaptchaKey || "",
    siteId: form.dataset.siteId || window.location.hostname,
    phoneDisplay: form.dataset.phoneDisplay || "",
    tel: form.dataset.tel || "",
    email: form.dataset.email || ""
  };
  var alertBox = document.getElementById("formAlert");
  var dateInput = document.getElementById("appointmentDate");
  var submitButton = document.getElementById("appointmentSubmit");
  var submitNormal = document.getElementById("submitNormal");
  var submitLoading = document.getElementById("submitLoading");

  function setMinDate() {
    if (!dateInput) return;
    var d = new Date();
    dateInput.min = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  setMinDate();

  function showAlert(type, html) {
    alertBox.className = "alert alert-" + type + " appointment-alert";
    alertBox.innerHTML = html;
    alertBox.classList.remove("d-none");
    alertBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  function hideAlert() {
    alertBox.className = "alert d-none appointment-alert";
    alertBox.innerHTML = "";
  }
  function setLoading(on) {
    submitButton.disabled = on;
    submitNormal.classList.toggle("d-none", on);
    submitLoading.classList.toggle("d-none", !on);
  }

  /* Load reCAPTCHA only when the visitor interacts with the form (keeps the page fast). */
  var recaptchaPromise = null;
  function loadRecaptcha() {
    if (!cfg.siteKey) return Promise.resolve(false);
    if (recaptchaPromise) return recaptchaPromise;
    recaptchaPromise = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = "https://www.google.com/recaptcha/api.js?render=" + encodeURIComponent(cfg.siteKey);
      s.async = true;
      s.onload = function () { resolve(true); };
      s.onerror = function () { recaptchaPromise = null; reject(new Error("reCAPTCHA failed to load")); };
      document.head.appendChild(s);
    });
    return recaptchaPromise;
  }
  ["focusin", "pointerdown", "touchstart"].forEach(function (evt) {
    form.addEventListener(evt, function () { loadRecaptcha().catch(function () {}); }, { once: true, passive: true });
  });

  function getToken() {
    if (!cfg.siteKey) return Promise.resolve("");
    return loadRecaptcha().then(function () {
      return new Promise(function (resolve, reject) {
        if (typeof grecaptcha === "undefined") return reject(new Error("Security verification is unavailable."));
        grecaptcha.ready(function () {
          grecaptcha.execute(cfg.siteKey, { action: "submit" }).then(resolve).catch(reject);
        });
      });
    });
  }

  function fallbackMessage() {
    var parts = [];
    if (cfg.tel) parts.push('call <a href="tel:' + cfg.tel + '">' + (cfg.phoneDisplay || cfg.tel) + "</a>");
    if (cfg.email) parts.push('email <a href="mailto:' + cfg.email + '">' + cfg.email + "</a>");
    return parts.length ? " You can also " + parts.join(" or ") + "." : "";
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    hideAlert();
    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      var bad = form.querySelector(":invalid");
      if (bad) bad.focus();
      return;
    }
    /* Honeypot: bots fill the hidden "website" field. Pretend success and send nothing. */
    var hp = form.querySelector('input[name="website"]');
    if (hp && hp.value) { form.reset(); return; }

    setLoading(true);
    getToken()
      .then(function (token) {
        var data = Object.assign({}, Object.fromEntries(new FormData(form)), { token: token, site: cfg.siteId });
        return fetch(cfg.workerUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data)
        });
      })
      .then(function (response) {
        return response.json().catch(function () { throw new Error("Invalid response from server."); })
          .then(function (result) {
            if (!response.ok) throw new Error(result.error || "Unable to send appointment request.");
          });
      })
      .then(function () {
        showAlert("success", '<i class="bi bi-check-circle-fill me-2" aria-hidden="true"></i><strong>Appointment request received.</strong> Our clinic team will contact you to confirm your appointment.');
        form.reset();
        form.classList.remove("was-validated");
        setMinDate();
      })
      .catch(function (err) {
        if (window.console) console.error("Appointment submission error:", err);
        showAlert("danger", '<i class="bi bi-exclamation-triangle-fill me-2" aria-hidden="true"></i><strong>Unable to send your request.</strong> Please try again.' + fallbackMessage());
      })
      .then(function () { setLoading(false); });
  });
})();
