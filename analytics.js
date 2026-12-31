// Cookieless usage statistics with our own Umami (umami.the-dino-labs.com).
// Paste the website ID below. While it is empty, nothing is sent.
// Only the page, the domain the visitor came from and clicks on our main links
// are sent, and only after a "yes". No screen size, no language. Keep /privacy/ in sync.
(function () {
  "use strict";
  var WEBSITE_ID = "";
  var ENDPOINT = "https://umami.the-dino-labs.com/api/send";
  var HOSTS = ["the-dino-labs.com", "www.the-dino-labs.com"];
  var KEY = "stats"; // "yes" or "no", saved only after the visitor answers
  var answer = null;
  try { answer = localStorage.getItem(KEY); } catch (e) {}

  function browserSaysNo() {
    return navigator.doNotTrack === "1" || navigator.globalPrivacyControl === true;
  }
  function send(event) {
    if (!WEBSITE_ID || HOSTS.indexOf(location.hostname) < 0 || browserSaysNo() || answer !== "yes") return;
    var from = "";
    try {
      var h = document.referrer ? new URL(document.referrer).hostname : "";
      if (h && HOSTS.indexOf(h) < 0) from = "https://" + h + "/";
    } catch (e) {}
    var p = { website: WEBSITE_ID, hostname: "the-dino-labs.com", url: location.pathname, referrer: from };
    if (event) p.name = event;
    fetch(ENDPOINT, {
      method: "POST", keepalive: true, credentials: "omit",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "event", payload: p })
    }).catch(function () {});
  }

  // The small question at the bottom. Nothing is sent before a "yes".
  var box = null;
  function ask() {
    if (box) return;
    var link = document.getElementById("privacy-link");
    box = document.createElement("section");
    box.id = "ask";
    box.setAttribute("aria-label", "Statistics");
    box.innerHTML = '<p><b>Can we count your visit?</b> No cookies, no names, no email addresses. We only count visits and clicks. <a>Privacy policy</a></p>' +
      '<div><button type="button" class="btn" value="yes">Yes, sure</button><button type="button" class="btn" value="no">No, thanks</button></div>';
    box.querySelector("a").href = link ? link.href : "/privacy/";
    box.addEventListener("click", function (e) {
      var v = e.target.value;
      if (v !== "yes" && v !== "no") return;
      var before = answer;
      answer = v;
      try { localStorage.setItem(KEY, v); } catch (err) {}
      box.remove(); box = null;
      if (v === "yes" && before !== "yes") send();
    });
    document.body.appendChild(box);
  }

  send();
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-count]");
    if (a) send(a.getAttribute("data-count"));
  });

  var b = document.getElementById("stats");
  if (browserSaysNo()) {
    if (b) { b.textContent = "Statistics off (browser setting)"; b.disabled = true; }
    return;
  }
  if (b) b.addEventListener("click", ask);
  if (answer !== "yes" && answer !== "no") ask();
})();
