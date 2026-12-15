/* Waitlist form + small page behaviour.
 *
 * WAITLIST_ENDPOINT is the only integration point. Point it at your form
 * backend before publishing:
 *
 *   1. A JSON endpoint (Formspree, a Cloudflare Worker, ...):
 *        WAITLIST_ENDPOINT = "https://formspree.io/f/xxxxxxx"
 *   2. A Google Form (no CORS headers, answered with an opaque response):
 *        WAITLIST_ENDPOINT  = "https://docs.google.com/forms/d/e/.../formResponse"
 *        WAITLIST_FIELDS    = { email: "entry.1000001", plan: "entry.1000002",
 *                               source: "entry.1000003" }
 *      Each key names a payload field and each value is that question's entry id;
 *      `source` is the page path plus any utm/ref query, sent as one answer.
 *
 * While WAITLIST_ENDPOINT is empty the form validates and stores the signup in
 * this browser only, so the page can be reviewed without sending anything
 * anywhere. That mode must not stay in place on a live page: nobody's signup
 * reaches you.
 */
(function () {
  "use strict";

  var WAITLIST_ENDPOINT =
    "https://docs.google.com/forms/d/e/1FAIpQLSeOBJuEjo3r0Pc0PzrisuR75AOjZplGZKHNhfQSApQVz09EIQ/formResponse";
  var WAITLIST_FIELDS = {
    email: "entry.184570001",
    plan: "entry.1766228261",
    source: "entry.68197929"
  };
  var CONTACT_EMAIL = "hahaysh@gmail.com";

  var form = document.getElementById("waitlist-form");
  var note = document.getElementById("waitlist-note");
  var email = document.getElementById("email");
  var plan = document.getElementById("plan");
  var year = document.getElementById("year");

  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

  // Pricing buttons carry the plan into the form so the request is specific.
  document.querySelectorAll("[data-plan]").forEach(function (button) {
    button.addEventListener("click", function () {
      if (plan) {
        plan.value = button.getAttribute("data-plan") || "";
      }
      window.setTimeout(function () {
        if (email) { email.focus({ preventScroll: true }); }
      }, 400);
    });
  });

  function setNote(message, state) {
    if (!note) { return; }
    note.textContent = message;
    note.className = "form-note" + (state ? " " + state : "");
  }

  function utm() {
    var params = new URLSearchParams(window.location.search);
    var out = {};
    ["utm_source", "utm_medium", "utm_campaign", "ref"].forEach(function (key) {
      var value = params.get(key);
      if (value) { out[key] = value.slice(0, 120); }
    });
    return out;
  }

  if (!form || !email) { return; }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var value = email.value.trim();

    if (!value || !email.checkValidity()) {
      setNote("Please enter a valid email address.", "error");
      email.focus();
      return;
    }

    var button = form.querySelector("button[type=submit]");
    var payload = {
      email: value,
      plan: plan ? plan.value : "",
      page: window.location.pathname,
      // Path plus query string, so a Google Form row still shows which channel
      // (utm/ref) a signup came from.
      source: (window.location.pathname + window.location.search).slice(0, 300),
      submitted_at: new Date().toISOString()
    };
    Object.assign(payload, utm());

    if (button) { button.disabled = true; button.textContent = "Sending…"; }

    function done() {
      form.reset();
      if (plan) { plan.value = ""; }
      setNote("Thanks — you are on the early access list. We will email " + value +
              " once, when your slot opens.", "success");
      if (button) { button.disabled = false; button.textContent = "Request access"; }
    }

    function fail() {
      setNote("That did not go through. Please try again, or email " + CONTACT_EMAIL + ".",
              "error");
      if (button) { button.disabled = false; button.textContent = "Request access"; }
    }

    if (!WAITLIST_ENDPOINT) {
      // No backend configured: keep the signup in this browser and say so
      // plainly instead of claiming a subscription that would reach nobody.
      try {
        var key = "waglnet-waitlist-draft";
        var list = JSON.parse(window.localStorage.getItem(key) || "[]");
        list.push(payload);
        window.localStorage.setItem(key, JSON.stringify(list));
      } catch (error) {
        /* storage can be blocked; the message still tells them what to do */
      }
      window.setTimeout(function () {
        setNote("The waitlist form is not connected yet. Email " + CONTACT_EMAIL +
                " and we will add " + value + " by hand.", "success");
        if (button) { button.disabled = false; button.textContent = "Request access"; }
      }, 350);
      return;
    }

    if (WAITLIST_FIELDS) {
      // Google Forms answers a cross-origin POST with an opaque response, so the
      // page cannot read the status. A network-level failure still throws.
      var body = new URLSearchParams();
      Object.keys(WAITLIST_FIELDS).forEach(function (key) {
        if (payload[key] !== undefined) {
          body.append(WAITLIST_FIELDS[key], payload[key]);
        }
      });
      fetch(WAITLIST_ENDPOINT, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
        body: body.toString()
      })
        .then(function () { done(); })
        .catch(fail);
      return;
    }

    fetch(WAITLIST_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function (response) {
        if (!response.ok) { throw new Error("HTTP " + response.status); }
        done();
      })
      .catch(fail);
  });
})();
