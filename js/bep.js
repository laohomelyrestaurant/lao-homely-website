(function () {
  var LANG_KEY = "homely_bep_lang";
  var I18N = {
    lo: {
      pageTitle: "ໜ້າຄົວ",
      headerTitle: "ໜ້າຄົວ - ຮ້ານອາຫານ Lao Homely",
      bellOff: "🔔 ກົດເປີດສຽງ",
      bellOn: "🔔 ເປີດສຽງແລ້ວ",
      statusConnecting: "ກຳລັງເຊື່ອມຕໍ່...",
      statusOnline: "ເຊື່ອມຕໍ່ແລ້ວ - ອັບເດດຕາມເວລາຈິງ",
      statusInitErr: "ຜິດພາດການເຊື່ອມຕໍ່ Firebase",
      statusReadErr: "ຜິດພາດການອ່ານຂໍ້ມູນ: ",
      pendingHeading: "ກຳລັງລໍຖ້າດຳເນີນການ",
      pendingEmpty: "ຍັງບໍ່ມີອໍເດີ.",
      doneHeading: "ສຳເລັດແລ້ວ",
      clearDoneBtn: "ເຊື່ອງອໍເດີທີ່ສຳເລັດ",
      confirmClear: "ເຊື່ອງອໍເດີທີ່ສຳເລັດແລ້ວອອກຈາກໜ້າຄົວ? (ຍັງເກັບໄວ້ໃນລາຍຮັບ)",
      tableLabel: "ໂຕະ",
      takeaway: "ກັບບ້ານ",
      codeLabel: "ເລກທີ",
      totalLabel: "ລວມ",
      acceptBtn: "ຮັບອໍເດີ",
      doneBtn: "ສຳເລັດ",
      doneLabel: "ສຳເລັດແລ້ວ"
    },
    en: {
      pageTitle: "Kitchen Board",
      headerTitle: "Kitchen Board - Lao Homely Restaurant",
      bellOff: "🔔 Enable Sound",
      bellOn: "🔔 Sound Enabled",
      statusConnecting: "Connecting...",
      statusOnline: "Connected - live updates",
      statusInitErr: "Firebase connection error",
      statusReadErr: "Error reading orders: ",
      pendingHeading: "PENDING ORDERS",
      pendingEmpty: "No pending orders.",
      doneHeading: "COMPLETED",
      clearDoneBtn: "Hide completed orders",
      confirmClear: "Hide all completed orders from the kitchen board? (Kept in revenue history)",
      tableLabel: "TABLE",
      takeaway: "TAKEAWAY",
      codeLabel: "Code",
      totalLabel: "Total",
      acceptBtn: "Accept Order",
      doneBtn: "Done",
      doneLabel: "Done"
    }
  };

  var currentLang = "lo";
  try {
    var saved = localStorage.getItem(LANG_KEY);
    if (saved === "lo" || saved === "en") currentLang = saved;
  } catch (e) {}

  var audio = null, ringing = false, MAX_AGE = 24 * 3600e3;
  var connState = "connecting"; // connecting | online | initErr | readErr
  var lastErrMsg = "";
  var lastPending = [], lastDone = [];
  var ordersRefGlobal = null;

  function tr(key) {
    return (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || key;
  }

  function initFirebaseApp() {
    try {
      if (typeof firebase !== "undefined" && window.HOMELY_FIREBASE_CONFIG && !firebase.apps.length) {
        firebase.initializeApp(window.HOMELY_FIREBASE_CONFIG);
      }
    } catch (e) {}
  }

  function fmtPrice(n) {
    return (n || 0).toLocaleString("en-US").replace(/,/g, ".") + " Lak";
  }

  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; });
  }

  function beep() {
    if (!audio || !ringing) return;
    [0, 0.25, 0.5].forEach(function (t) {
      var o = audio.createOscillator(), g = audio.createGain();
      o.frequency.value = 988; g.gain.value = 0.5; o.connect(g); g.connect(audio.destination);
      o.start(audio.currentTime + t); o.stop(audio.currentTime + t + 0.18);
    });
  }
  setInterval(beep, 3000);

  function keepAwake() {
    if (navigator.wakeLock && document.visibilityState === "visible") navigator.wakeLock.request("screen").catch(function () {});
  }

  function pad2(n) {
    return (n < 10 ? "0" : "") + n;
  }

  function fmtTime(ts) {
    var d = new Date(ts || Date.now());
    return pad2(d.getHours()) + ":" + pad2(d.getMinutes());
  }

  function orderCode(key, table) {
    var prefix = Number(table) === 0 ? "TA" : ("T" + table);
    return prefix + "-" + String(key).slice(-4).toUpperCase();
  }

  function tableDisplay(table) {
    return Number(table) === 0 ? tr("takeaway") : (tr("tableLabel") + " " + table);
  }

  function dishHtml(it) {
    var lo = it.nameLo || "";
    var en = it.nameEn || "";
    var fallback = it.nameVi || "";
    var main = currentLang === "lo" ? (lo || en || fallback) : (en || lo || fallback);
    var sub = currentLang === "lo" ? (en && en !== main ? en : "") : (lo && lo !== main ? lo : "");
    return esc(main) + (sub ? "<br><small>" + esc(sub) + "</small>" : "");
  }

  function renderOrderCard(key, order) {
    var card = document.createElement("div");
    card.className = "bep-card" + (order.status === "xong" ? " bep-card-done" : "");
    var itemsHtml = (order.items || []).map(function (it) {
      return '<li><span class="bep-item-qty">x' + esc(it.qty) + '</span> <span class="bep-item-name">' + dishHtml(it) + '</span></li>';
    }).join("");
    card.innerHTML =
      '<div class="bep-card-head">' +
        '<span class="bep-card-table">' + esc(tableDisplay(order.table)) + '</span>' +
        '<span class="bep-card-time">' + fmtTime(order.createdAt) + '</span>' +
      '</div>' +
      '<div class="bep-card-code">' + esc(tr("codeLabel")) + ': ' + esc(orderCode(key, order.table)) + '</div>' +
      '<ul class="bep-card-items">' + itemsHtml + '</ul>' +
      '<div class="bep-card-total">' + esc(tr("totalLabel")) + ': ' + fmtPrice(order.total) + '</div>' +
      (order.status === "xong"
        ? '<div class="bep-card-done-label">' + esc(tr("doneLabel")) + '</div>'
        : (order.status === "nhan" ? "" : '<button type="button" class="bep-done-btn bep-take-btn" data-act="nhan" data-key="' + esc(key) + '">' + esc(tr("acceptBtn")) + '</button>') +
          '<button type="button" class="bep-done-btn" data-act="xong" data-key="' + esc(key) + '">' + esc(tr("doneBtn")) + '</button>');
    return card;
  }

  function attachDoneHandlers(container, ordersRef) {
    container.querySelectorAll(".bep-done-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-key");
        btn.disabled = true;
        var act = btn.getAttribute("data-act");
        ordersRef.child(key).update(act === "nhan" ? { status: "nhan", acceptedAt: Date.now() } : { status: "xong", doneAt: Date.now() });
      });
    });
  }

  function updateStatusText() {
    var statusEl = document.getElementById("bep-status");
    if (!statusEl) return;
    if (connState === "online") statusEl.textContent = tr("statusOnline");
    else if (connState === "initErr") statusEl.textContent = tr("statusInitErr");
    else if (connState === "readErr") statusEl.textContent = tr("statusReadErr") + lastErrMsg;
    else statusEl.textContent = tr("statusConnecting");
  }

  function renderLists() {
    var pendingList = document.getElementById("bep-pending-list");
    var doneList = document.getElementById("bep-done-list");
    var pendingCount = document.getElementById("bep-pending-count");
    var doneCount = document.getElementById("bep-done-count");
    var pendingEmpty = document.getElementById("bep-pending-empty");
    if (!pendingList || !doneList) return;

    document.title = (ringing ? "(!) " : "") + tr("pageTitle");

    pendingList.innerHTML = "";
    lastPending.forEach(function (pair) {
      pendingList.appendChild(renderOrderCard(pair[0], pair[1]));
    });
    if (ordersRefGlobal) attachDoneHandlers(pendingList, ordersRefGlobal);
    if (pendingEmpty) pendingEmpty.hidden = lastPending.length > 0;
    if (pendingCount) pendingCount.textContent = lastPending.length;

    doneList.innerHTML = "";
    lastDone.slice(0, 20).forEach(function (pair) {
      doneList.appendChild(renderOrderCard(pair[0], pair[1]));
    });
    if (doneCount) doneCount.textContent = lastDone.length;
  }

  function applyLanguage(lang) {
    currentLang = (lang === "en") ? "en" : "lo";
    try { localStorage.setItem(LANG_KEY, currentLang); } catch (e) {}
    document.documentElement.lang = currentLang;

    document.querySelectorAll(".bep-lang-btn").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-lang") === currentLang);
    });
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = tr(el.getAttribute("data-i18n"));
    });
    var start = document.getElementById("bep-start");
    if (start) start.textContent = audio ? tr("bellOn") : tr("bellOff");
    updateStatusText();
    renderLists();
  }

  function initKitchenBoard() {
    document.querySelectorAll(".bep-lang-btn").forEach(function (b) {
      b.addEventListener("click", function () { applyLanguage(b.getAttribute("data-lang")); });
    });
    applyLanguage(currentLang);

    initFirebaseApp();
    if (typeof firebase === "undefined" || !firebase.apps.length) {
      connState = "initErr";
      updateStatusText();
      return;
    }
    var ordersRef = firebase.database().ref("orders");
    ordersRefGlobal = ordersRef;
    var latest = [];

    function markSeen() {
      if (!audio || document.visibilityState !== "visible") return;
      latest.forEach(function (p) {
        if (!p[1].seenAt && p[1].status === "moi") {
          p[1].seenAt = Date.now();
          ordersRef.child(p[0]).update({ seenAt: p[1].seenAt });
        }
      });
    }

    var start = document.getElementById("bep-start");
    if (start) start.addEventListener("click", function () {
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      audio.resume();
      start.textContent = tr("bellOn");
      keepAwake(); markSeen();
      var r = ringing; ringing = true; beep(); ringing = r;
    });
    document.addEventListener("visibilitychange", function () {
      if (audio && document.visibilityState === "visible") { audio.resume(); keepAwake(); markSeen(); }
    });

    ordersRef.on("value", function (snapshot) {
      connState = "online";
      updateStatusText();
      var val = snapshot.val() || {};
      var pending = [];
      var done = [];
      Object.keys(val).forEach(function (key) {
        var order = val[key];
        if (order.status === "xong") { if (!order.kitchenHidden) done.push([key, order]); }
        else if ((order.createdAt || 0) > Date.now() - MAX_AGE) pending.push([key, order]);
      });
      pending.sort(function (a, b) { return (a[1].createdAt || 0) - (b[1].createdAt || 0); });
      done.sort(function (a, b) { return (b[1].doneAt || b[1].createdAt || 0) - (a[1].doneAt || a[1].createdAt || 0); });

      ringing = pending.some(function (p) { return p[1].status === "moi"; });
      latest = pending;
      lastPending = pending;
      lastDone = done;
      markSeen();
      beep();
      renderLists();
    }, function (err) {
      connState = "readErr";
      lastErrMsg = err && err.message ? err.message : String(err);
      updateStatusText();
    });

    var clearBtn = document.getElementById("bep-clear-done-btn");
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        if (!window.confirm(tr("confirmClear"))) return;
        ordersRef.once("value").then(function (snapshot) {
          var val = snapshot.val() || {};
          var updates = {};
          Object.keys(val).forEach(function (key) {
            if (val[key].status === "xong" && !val[key].kitchenHidden) updates[key + "/kitchenHidden"] = true;
          });
          ordersRef.update(updates);
        });
      });
    }
  }

  document.addEventListener("DOMContentLoaded", initKitchenBoard);
})();
