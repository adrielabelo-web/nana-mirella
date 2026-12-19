(function () {
  "use strict";
  var C = window.NANA_CONFIG || {};
  var doc = document;
  var root = doc.documentElement;

  function main() {
    var player = doc.getElementById("player");
    var video = doc.getElementById("vsl");
    var playBtn = doc.getElementById("play");
    var ctas = Array.prototype.slice.call(doc.querySelectorAll("a[data-cta]"));

    /* 1. Destino dos botões: hoplink + parâmetros que vieram na página */
    function destination() {
      var base = String(C.HOPLINK || "").trim();
      if (!/^https?:\/\/[^\s]+$/i.test(base)) return "";
      var hash = "";
      var cut = base.indexOf("#");
      if (cut > -1) { hash = base.slice(cut); base = base.slice(0, cut); }
      var have;
      try { have = new URL(base).searchParams; } catch (e) { return ""; }
      var came = new URLSearchParams(location.search);
      var extra = [];
      var added = {};
      function add(key, value) {
        if (!key || !value || have.has(key) || added[key]) return;
        added[key] = true;
        extra.push(encodeURIComponent(key) + "=" + encodeURIComponent(value));
      }
      (C.PASS_PARAMS || []).forEach(function (key) { add(key, came.get(key)); });
      var map = C.PARAM_MAP || {};
      Object.keys(map).forEach(function (from) { add(map[from], came.get(from)); });
      if (!extra.length) return base + hash;
      var glue = base.indexOf("?") === -1 ? "?" : (/[?&]$/.test(base) ? "" : "&");
      return base + glue + extra.join("&") + hash;
    }

    var dest = destination();
    if (dest) {
      ctas.forEach(function (a) { a.href = dest; });
    } else {
      var bar = doc.getElementById("draft-bar");
      if (bar) bar.hidden = false;
    }

    /* 2. Pixel da Meta: só existe se houver id no config */
    var pixelId = String(C.META_PIXEL_ID || "").trim();
    var pixelOn = /^\d+$/.test(pixelId);
    var pixelAsked = false;
    function fb() { if (pixelOn && window.fbq) window.fbq.apply(null, arguments); }
    function loadPixel() {
      if (pixelAsked) return;
      pixelAsked = true;
      var s = doc.createElement("script");
      s.async = true;
      s.src = "https://connect.facebook.net/en_US/fbevents.js";
      doc.head.appendChild(s);
    }

    if (pixelOn) {
      var n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!window._fbq) window._fbq = n;
      n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
      fb("init", pixelId);
      fb("track", "PageView");
      // o script da Meta só baixa depois do load, para não atrasar a primeira tela
      if (doc.readyState === "complete") loadPixel();
      else window.addEventListener("load", loadPixel);
    }

    // InitiateCheckout no clique do botão: mede quem saiu para a página do produtor.
    // Uma vez por sessão, para voltar à página e clicar de novo não inflar o número.
    var IC_KEY = "nana_ic_sent";
    function icAlreadySent() { try { return sessionStorage.getItem(IC_KEY) === "1"; } catch (e) { return false; } }
    function icMarkSent() { try { sessionStorage.setItem(IC_KEY, "1"); } catch (e) { /* modo privado */ } }

    // espera o script da Meta existir (no máximo 900 ms) e mais 180 ms para o evento sair
    function afterPixel(go) {
      var t0 = Date.now();
      (function tick() {
        if (window.fbq && window.fbq.callMethod) return setTimeout(go, 180);
        if (Date.now() - t0 > 900) return go();
        setTimeout(tick, 50);
      })();
    }

    ctas.forEach(function (a) {
      a.addEventListener("click", function (ev) {
        if (!dest) { ev.preventDefault(); return; }
        var sent = false;
        if (pixelOn && !icAlreadySent()) {
          fb("track", "InitiateCheckout", { content_name: "soulmate_sketch", position: a.getAttribute("data-cta") });
          icMarkSent();
          sent = true;
        }
        var plain = ev.button === 0 && !ev.metaKey && !ev.ctrlKey && !ev.shiftKey && !ev.altKey;
        if (sent && plain) {
          ev.preventDefault();
          loadPixel();
          var gone = false;
          afterPixel(function () { if (gone) return; gone = true; location.href = a.href; });
        }
      });
    });

    /* 3. Botões com atraso */
    var delay = Number(C.CTA_DELAY_SECONDS) || 0;
    function reveal() { delay = 0; root.classList.remove("cta-wait"); }

    /* 4. Vídeo (o endereço, o poster e a legenda já foram postos pelo script logo depois do player) */
    var embed = String(C.VIDEO_EMBED || "").trim();

    if (embed && player) {
      player.textContent = "";
      if (/^https?:\/\//i.test(embed)) {
        var frame = doc.createElement("iframe");
        frame.src = embed;
        frame.title = "Message from Nana Mirella";
        frame.allow = "autoplay; fullscreen; picture-in-picture; encrypted-media";
        frame.allowFullscreen = true;
        player.appendChild(frame);
      } else {
        player.innerHTML = embed;
        // script colado por innerHTML não roda sozinho: recria cada um
        Array.prototype.slice.call(player.querySelectorAll("script")).forEach(function (old) {
          var fresh = doc.createElement("script");
          Array.prototype.slice.call(old.attributes).forEach(function (at) { fresh.setAttribute(at.name, at.value); });
          fresh.text = old.text;
          old.parentNode.replaceChild(fresh, old);
        });
      }
      if (delay > 0) setTimeout(reveal, delay * 1000);
      return;
    }

    if (!video || !video.getAttribute("src")) { reveal(); return; }

    // se o vídeo não carregar, os botões não podem ficar escondidos esperando
    video.addEventListener("error", function () { if (delay > 0) reveal(); });

    if (playBtn) {
      playBtn.addEventListener("click", function () {
        playBtn.hidden = true;
        video.controls = true;
        video.muted = false;
        // o Safari nem sempre liga sozinho a legenda marcada como padrão: liga no play
        if (video.textTracks && video.textTracks.length && video.textTracks[0].mode !== "showing") video.textTracks[0].mode = "showing";
        var p = video.play();
        if (p && p.catch) p.catch(function () { /* os controles nativos ficam à mostra */ });
        try { video.focus({ preventScroll: true }); } catch (e) { video.focus(); }
      });
    }

    var watched = 0;
    var last = 0;
    var marks = [25, 50, 75];
    video.addEventListener("seeking", function () { last = video.currentTime; });
    video.addEventListener("timeupdate", function () {
      var now = video.currentTime;
      var step = now - last;
      if (step > 0 && step < 1.5) watched += step;
      last = now;
      if (delay > 0 && watched >= delay) reveal();
      if (video.duration > 0) {
        var pct = (now / video.duration) * 100;
        while (marks.length && pct >= marks[0]) {
          fb("trackCustom", "VSL" + marks.shift());
        }
      }
    });
  }

  main();
  // avisa a rede de segurança do index.html que este arquivo rodou inteiro
  window.NANA_READY = true;
})();
