(function () {
  var CFG_KEY = "homely_pos_config_v1";
  var DEFAULT_CFG = { pin: "1234", gasUrl: "", gasSecret: "HOMELY2026", qrDataUrl: "" };
  var TABLES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0]; // 0 = Mang ve

  var ordersRef = null;
  var allOrders = {};
  var selectedTable = null;
  var currentRange = "today";
  var menuCatalog = [];
  var draftItems = [];

  function loadCfg() {
    try {
      return Object.assign({}, DEFAULT_CFG, JSON.parse(localStorage.getItem(CFG_KEY) || "{}"));
    } catch (e) {
      return Object.assign({}, DEFAULT_CFG);
    }
  }
  function saveCfg(c) {
    try { localStorage.setItem(CFG_KEY, JSON.stringify(c)); } catch (e) {}
  }

  function fmtPrice(n) {
    return (Math.round(n || 0)).toLocaleString("en-US").replace(/,/g, ".") + " Lak";
  }
  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; });
  }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function fmtDateTime(ts) {
    var d = new Date(ts || Date.now());
    return pad2(d.getDate()) + "/" + pad2(d.getMonth() + 1) + "/" + d.getFullYear() + " " + pad2(d.getHours()) + ":" + pad2(d.getMinutes());
  }
  function tableLabel(t) { return Number(t) === 0 ? "Mang về" : ("Bàn " + t); }

  function initFirebase() {
    if (typeof firebase !== "undefined" && window.HOMELY_FIREBASE_CONFIG && !firebase.apps.length) {
      firebase.initializeApp(window.HOMELY_FIREBASE_CONFIG);
    }
    return firebase.database().ref("orders");
  }

  /* ---------------- Load menu dynamically from menu.html ---------------- */
  function loadMenuFromHtml() {
    var st = document.getElementById("menu-load-status");
    if (st) st.textContent = "Đang tải thực đơn...";
    fetch("menu.html?v=" + Date.now())
      .then(function (r) { return r.text(); })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, "text/html");
        var nodes = doc.querySelectorAll(".cart-controls[data-id]");
        var list = [];
        nodes.forEach(function (el) {
          var id = el.getAttribute("data-id");
          var kind = el.getAttribute("data-kind") || "fixed";
          var nameLo = el.getAttribute("data-name-lo") || "";
          var nameEn = el.getAttribute("data-name-en") || "";
          var nameVi = el.getAttribute("data-name-vi") || "";
          if (kind === "variant") {
            var sel = el.querySelector(".variant-select");
            if (sel) {
              Array.prototype.forEach.call(sel.options, function (opt, idx) {
                var p = parseInt(opt.value, 10) || 0;
                var vl = opt.getAttribute("data-label-vi") || opt.getAttribute("data-label-en") || opt.textContent;
                list.push({
                  id: id + "_v" + idx,
                  unitPrice: p,
                  nameLo: nameLo + (opt.getAttribute("data-label-lo") ? " (" + opt.getAttribute("data-label-lo") + ")" : ""),
                  nameEn: nameEn + (opt.getAttribute("data-label-en") ? " (" + opt.getAttribute("data-label-en") + ")" : ""),
                  nameVi: (nameVi || nameEn || nameLo) + (vl ? " (" + vl + ")" : "")
                });
              });
            }
          } else {
            var price = parseInt(el.getAttribute("data-price"), 10) || 0;
            list.push({ id: id, unitPrice: price, nameLo: nameLo, nameEn: nameEn, nameVi: nameVi || nameEn || nameLo });
          }
        });
        menuCatalog = list;
        if (st) st.textContent = list.length + " món sẵn sàng";
        renderCatalog("");
      })
      .catch(function () {
        if (st) st.textContent = "Không tải được menu.html (mở qua web server/GitHub Pages)";
      });
  }

  /* ---------------- Data helpers ---------------- */
  function getUnpaidOrdersByTable(t) {
    var arr = [];
    Object.keys(allOrders).forEach(function (k) {
      var o = allOrders[k];
      if (!o || o.paidAt || o.status === "huy") return;
      if (Number(o.table || 0) === Number(t)) arr.push({ key: k, order: o });
    });
    arr.sort(function (a, b) { return (a.order.createdAt || 0) - (b.order.createdAt || 0); });
    return arr;
  }

  function mergeItems(orderPairs) {
    var map = {};
    var out = [];
    orderPairs.forEach(function (p) {
      (p.order.items || []).forEach(function (it) {
        var nameVi = it.nameVi || it.nameEn || it.nameLo || "Món";
        var key = (it.id || nameVi) + "|" + (it.unitPrice || 0);
        if (!map[key]) {
          map[key] = {
            id: it.id || key,
            nameVi: nameVi,
            nameLo: it.nameLo || "",
            nameEn: it.nameEn || "",
            unitPrice: Number(it.unitPrice || 0),
            qty: 0
          };
          out.push(map[key]);
        }
        map[key].qty += Number(it.qty || 0);
      });
    });
    return out;
  }

  /* ---------------- Render Tables & Bill ---------------- */
  function renderTables() {
    var grid = document.getElementById("tables-grid");
    var openCount = 0;
    grid.innerHTML = "";
    TABLES.forEach(function (t) {
      var pairs = getUnpaidOrdersByTable(t);
      var total = pairs.reduce(function (s, p) { return s + Number(p.order.total || 0); }, 0);
      var qty = pairs.reduce(function (s, p) {
        return s + (p.order.items || []).reduce(function (q, i) { return q + Number(i.qty || 0); }, 0);
      }, 0);
      if (pairs.length > 0) openCount++;

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "table-tile" + (pairs.length > 0 ? " occupied" : "") + (selectedTable === t ? " selected" : "");
      btn.innerHTML =
        '<div class="t-name">' + esc(tableLabel(t)) + '</div>' +
        '<div class="t-meta">' + (pairs.length > 0 ? (pairs.length + " lượt · " + qty + " món") : "Trống") + '</div>' +
        (pairs.length > 0 ? '<div class="t-amt">' + fmtPrice(total) + '</div>' : "");
      btn.addEventListener("click", function () {
        selectedTable = t;
        renderTables();
        renderSelectedTable();
      });
      grid.appendChild(btn);
    });
    document.getElementById("active-tables-count").textContent = openCount + " bàn đang mở";
  }

  function renderSelectedTable() {
    var titleEl = document.getElementById("selected-table-title");
    var emptyEl = document.getElementById("table-detail-empty");
    var bodyEl = document.getElementById("table-detail-body");
    var addBtn = document.getElementById("btn-open-pos-menu");

    if (selectedTable === null) {
      titleEl.textContent = "Chọn một bàn để xem hóa đơn";
      emptyEl.hidden = false;
      bodyEl.hidden = true;
      addBtn.disabled = true;
      return;
    }

    titleEl.textContent = "Hóa đơn: " + tableLabel(selectedTable);
    addBtn.disabled = false;
    var pairs = getUnpaidOrdersByTable(selectedTable);
    if (!pairs.length) {
      emptyEl.textContent = tableLabel(selectedTable) + " hiện chưa có đơn chưa thanh toán. Bấm '+ Thêm món (POS)' để tạo đơn mới.";
      emptyEl.hidden = false;
      bodyEl.hidden = true;
      return;
    }

    emptyEl.hidden = true;
    bodyEl.hidden = false;
    var items = mergeItems(pairs);
    var tbody = document.getElementById("table-items-tbody");
    tbody.innerHTML = "";
    var grand = 0, totalQty = 0;
    items.forEach(function (it) {
      var lineAmt = it.qty * it.unitPrice;
      grand += lineAmt;
      totalQty += it.qty;
      var tr = document.createElement("tr");
      tr.innerHTML =
        "<td><strong>" + esc(it.nameVi) + "</strong>" + (it.nameLo ? "<br><span class='muted'>" + esc(it.nameLo) + "</span>" : "") + "</td>" +
        "<td class='num'>" + it.qty + "</td>" +
        "<td class='num'>" + fmtPrice(it.unitPrice) + "</td>" +
        "<td class='num'><strong>" + fmtPrice(lineAmt) + "</strong></td>";
      tbody.appendChild(tr);
    });
    document.getElementById("bill-qty-total").textContent = totalQty;
    document.getElementById("bill-grand-total").textContent = fmtPrice(grand);
  }

  /* ---------------- Print Receipt 80mm ---------------- */
  function buildAndPrintReceipt(meta) {
    var cfg = loadCfg();
    var qrSrc = cfg.qrDataUrl || "images/qr/qr-thanh-toan.jpg";
    var rows = meta.items.map(function (it) {
      return "<tr><td>" + esc(it.nameVi) + "</td><td class='num'>" + it.qty + "</td><td class='num'>" + fmtPrice(it.qty * it.unitPrice) + "</td></tr>";
    }).join("");

    var rc = document.getElementById("print-receipt");
    rc.innerHTML =
      '<div class="rc-center">' +
        '<div class="rc-title">NHÀ HÀNG LAO HOMELY</div>' +
        '<div class="rc-sub">HÓA ĐƠN THANH TOÁN / ໃບບິນ</div>' +
        '<div class="rc-sub">Mã: ' + esc(meta.billNo) + ' | ' + esc(tableLabel(meta.table)) + '</div>' +
        '<div class="rc-sub">Ngày: ' + fmtDateTime(meta.time) + '</div>' +
        (meta.payMethod ? '<div class="rc-sub">Thanh toán: ' + esc(meta.payMethod) + '</div>' : "") +
      '</div>' +
      '<div class="rc-line"></div>' +
      '<table class="rc-table"><thead><tr><th>Món</th><th class="num">SL</th><th class="num">Tiền</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div class="rc-line"></div>' +
      '<div class="rc-total"><span>TỔNG CỘNG</span><span>' + fmtPrice(meta.total) + '</span></div>' +
      '<div class="rc-qr">' +
        '<img src="' + esc(qrSrc) + '" alt="QR thanh toán" onerror="this.style.display=\'none\'">' +
        '<div class="rc-sub">Cảm ơn Quý khách / ຂອບໃຈ!</div>' +
      '</div>';

    setTimeout(function () { window.print(); }, 120);
  }

  /* ---------------- Sync to Google Sheets ---------------- */
  function syncBillToGoogleSheets(billPayload, statusTargetId) {
    var cfg = loadCfg();
    var el = document.getElementById(statusTargetId || "sync-note");
    if (!cfg.gasUrl) {
      if (el) el.textContent = "Đã lưu trên Firebase (chưa dán URL Google Sheets trong Cài đặt).";
      return;
    }
    var body = Object.assign({ secret: cfg.gasSecret || "" }, billPayload);
    if (el) el.textContent = "Đang đồng bộ sang Google Sheets...";
    fetch(cfg.gasUrl, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(body)
    }).then(function () {
      if (el) el.textContent = "Đã thu tiền và gửi dữ liệu sang Google Sheets (" + billPayload.billNo + ").";
    }).catch(function () {
      if (el) el.textContent = "Đã lưu Firebase; chưa gửi được sang Google Sheets (kiểm tra mạng/URL).";
    });
  }

  /* ---------------- Pay Selected Table ---------------- */
  function payCurrentTable(methodLabel) {
    if (selectedTable === null) return;
    var pairs = getUnpaidOrdersByTable(selectedTable);
    if (!pairs.length) return;
    var items = mergeItems(pairs);
    var total = items.reduce(function (s, it) { return s + it.qty * it.unitPrice; }, 0);
    if (!window.confirm("Xác nhận đã thu " + fmtPrice(total) + " (" + methodLabel + ") cho " + tableLabel(selectedTable) + "?")) return;

    var now = Date.now();
    var d = new Date(now);
    var billNo = "HD" + String(d.getFullYear()).slice(-2) + pad2(d.getMonth() + 1) + pad2(d.getDate()) + "-" + pad2(d.getHours()) + pad2(d.getMinutes()) + pad2(d.getSeconds());
    var updates = {};
    pairs.forEach(function (p) {
      updates[p.key + "/paidAt"] = now;
      updates[p.key + "/payMethod"] = methodLabel;
      updates[p.key + "/billNo"] = billNo;
      if (p.order.status !== "xong") {
        updates[p.key + "/status"] = "xong";
        updates[p.key + "/doneAt"] = now;
      }
    });

    ordersRef.update(updates).then(function () {
      syncBillToGoogleSheets({
        billNo: billNo,
        time: fmtDateTime(now),
        table: tableLabel(selectedTable),
        payMethod: methodLabel,
        total: total,
        items: items
      }, "sync-note");
    });
  }

  /* ---------------- POS 1-Tap Order Modal ---------------- */
  function renderCatalog(q) {
    var box = document.getElementById("menu-catalog-list");
    var kw = (q || "").trim().toLowerCase();
    box.innerHTML = "";
    menuCatalog.forEach(function (item) {
      var hay = (item.nameVi + " " + item.nameLo + " " + item.nameEn).toLowerCase();
      if (kw && hay.indexOf(kw) === -1) return;
      var card = document.createElement("div");
      card.className = "dish-card";
      card.innerHTML =
        '<div><div class="dish-title">' + esc(item.nameVi) + '</div>' +
        (item.nameLo ? '<div class="dish-sub">' + esc(item.nameLo) + '</div>' : "") + '</div>' +
        '<div class="dish-foot"><span class="dish-price">' + fmtPrice(item.unitPrice) + '</span>' +
        '<button type="button" class="btn btn-primary btn-sm">+ Thêm</button></div>';
      card.querySelector("button").addEventListener("click", function () {
        var found = draftItems.find(function (d) { return d.id === item.id; });
        if (found) found.qty++;
        else draftItems.push(Object.assign({ qty: 1 }, item));
        renderDraft();
      });
      box.appendChild(card);
    });
  }

  function renderDraft() {
    var ul = document.getElementById("draft-list");
    ul.innerHTML = "";
    var total = 0, cnt = 0;
    draftItems.forEach(function (it, idx) {
      total += it.qty * it.unitPrice;
      cnt += it.qty;
      var li = document.createElement("li");
      li.innerHTML =
        '<span>' + esc(it.nameVi) + ' <strong>x' + it.qty + '</strong></span>' +
        '<span>' + fmtPrice(it.qty * it.unitPrice) + ' <button type="button" class="btn btn-dark btn-sm" data-i="' + idx + '">-</button></span>';
      li.querySelector("button").addEventListener("click", function () {
        if (draftItems[idx].qty > 1) draftItems[idx].qty--;
        else draftItems.splice(idx, 1);
        renderDraft();
      });
      ul.appendChild(li);
    });
    document.getElementById("draft-count").textContent = cnt;
    document.getElementById("draft-total-val").textContent = fmtPrice(total);
    document.getElementById("btn-submit-pos-order").disabled = draftItems.length === 0;
  }

  function submitPosOrder() {
    if (selectedTable === null || !draftItems.length) return;
    var total = draftItems.reduce(function (s, it) { return s + it.qty * it.unitPrice; }, 0);
    var payload = {
      table: selectedTable,
      items: draftItems.slice(),
      total: total,
      status: "moi",
      source: "pos-thungan",
      createdAt: Date.now()
    };
    ordersRef.push(payload).then(function () {
      draftItems = [];
      renderDraft();
      document.getElementById("pos-menu-modal").hidden = true;
    });
  }

  /* ---------------- Dashboard & CSV Export ---------------- */
  function getPaidBills(range) {
    var now = new Date();
    var startTs = 0;
    if (range === "today") startTs = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    else if (range === "7days") startTs = Date.now() - 7 * 86400e3;
    else if (range === "month") startTs = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

    var billsMap = {};
    Object.keys(allOrders).forEach(function (k) {
      var o = allOrders[k];
      if (!o || !o.paidAt || o.paidAt < startTs) return;
      var bno = o.billNo || ("OLD-" + k.slice(-5).toUpperCase());
      if (!billsMap[bno]) {
        billsMap[bno] = { billNo: bno, paidAt: o.paidAt, table: o.table || 0, payMethod: o.payMethod || "Tiền mặt", total: 0, pairs: [] };
      }
      billsMap[bno].total += Number(o.total || 0);
      billsMap[bno].pairs.push({ key: k, order: o });
    });
    return Object.keys(billsMap).map(function (b) {
      var obj = billsMap[b];
      obj.items = mergeItems(obj.pairs);
      return obj;
    }).sort(function (a, b) { return b.paidAt - a.paidAt; });
  }

  function renderDashboard() {
    var bills = getPaidBills(currentRange);
    var totalRev = 0, cashRev = 0, qrRev = 0;
    var dishStats = {};
    bills.forEach(function (b) {
      totalRev += b.total;
      if ((b.payMethod || "").toLowerCase().indexOf("qr") !== -1) qrRev += b.total;
      else cashRev += b.total;
      b.items.forEach(function (it) {
        if (!dishStats[it.nameVi]) dishStats[it.nameVi] = { name: it.nameVi, qty: 0, rev: 0 };
        dishStats[it.nameVi].qty += it.qty;
        dishStats[it.nameVi].rev += it.qty * it.unitPrice;
      });
    });

    document.getElementById("kpi-revenue").textContent = fmtPrice(totalRev);
    document.getElementById("kpi-bills").textContent = bills.length;
    var cashPct = totalRev ? Math.round(cashRev * 100 / totalRev) : 0;
    var qrPct = totalRev ? (100 - cashPct) : 0;
    document.getElementById("kpi-paymix").textContent = cashPct + "% / " + qrPct + "%";
    document.getElementById("kpi-avg").textContent = fmtPrice(bills.length ? totalRev / bills.length : 0);

    var topTbody = document.getElementById("top-dishes-tbody");
    topTbody.innerHTML = "";
    Object.keys(dishStats).map(function (k) { return dishStats[k]; })
      .sort(function (a, b) { return b.qty - a.qty; }).slice(0, 10)
      .forEach(function (d) {
        var tr = document.createElement("tr");
        tr.innerHTML = "<td>" + esc(d.name) + "</td><td class='num'>" + d.qty + "</td><td class='num'>" + fmtPrice(d.rev) + "</td>";
        topTbody.appendChild(tr);
      });

    var hTbody = document.getElementById("history-tbody");
    hTbody.innerHTML = "";
    bills.forEach(function (b) {
      var tr = document.createElement("tr");
      tr.innerHTML =
        "<td><strong>" + esc(b.billNo) + "</strong></td>" +
        "<td>" + fmtDateTime(b.paidAt) + "</td>" +
        "<td>" + esc(tableLabel(b.table)) + "</td>" +
        "<td>" + esc(b.payMethod) + "</td>" +
        "<td class='num'><strong>" + fmtPrice(b.total) + "</strong></td>" +
        "<td><button type='button' class='btn btn-dark btn-sm'>In lại</button></td>";
      tr.querySelector("button").addEventListener("click", function () {
        buildAndPrintReceipt({ billNo: b.billNo, table: b.table, time: b.paidAt, payMethod: b.payMethod, total: b.total, items: b.items });
      });
      hTbody.appendChild(tr);
    });
  }

  function exportCsv() {
    var bills = getPaidBills(currentRange);
    var lines = [["MaBill", "ThoiGian", "Ban", "HinhThucThanhToan", "TongTien_LAK", "ChiTietMon"].join(",")];
    bills.forEach(function (b) {
      var desc = b.items.map(function (i) { return i.nameVi + " x" + i.qty; }).join("; ");
      lines.push([b.billNo, fmtDateTime(b.paidAt), tableLabel(b.table), b.payMethod, b.total, desc].map(function (v) {
        return '"' + String(v).replace(/"/g, '""') + '"';
      }).join(","));
    });
    var blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "Doanh_thu_LaoHomely_" + currentRange + ".csv";
    a.click();
  }

  /* ---------------- Boot ---------------- */
  document.addEventListener("DOMContentLoaded", function () {
    var cfg = loadCfg();
    var pinInput = document.getElementById("pin-input");
    var pinErr = document.getElementById("pin-err");

    function unlock() {
      if (pinInput.value.trim() === String(loadCfg().pin)) {
        document.getElementById("pin-overlay").hidden = true;
        document.getElementById("app-shell").hidden = false;
        startApp();
      } else {
        pinErr.hidden = false;
      }
    }
    document.getElementById("pin-submit").addEventListener("click", unlock);
    pinInput.addEventListener("keydown", function (e) { if (e.key === "Enter") unlock(); });

    // Tabs
    document.querySelectorAll(".tab-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.querySelectorAll(".tab-btn").forEach(function (b) { b.classList.remove("active"); });
        document.querySelectorAll(".tab-panel").forEach(function (p) { p.classList.remove("active"); });
        btn.classList.add("active");
        document.getElementById("tab-" + btn.getAttribute("data-tab")).classList.add("active");
        if (btn.getAttribute("data-tab") === "dashboard") renderDashboard();
      });
    });

    // Dashboard range filters
    document.querySelectorAll(".filter-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.querySelectorAll(".filter-btn").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        currentRange = btn.getAttribute("data-range");
        renderDashboard();
      });
    });

    // Actions
    document.getElementById("btn-print-bill").addEventListener("click", function () {
      if (selectedTable === null) return;
      var pairs = getUnpaidOrdersByTable(selectedTable);
      if (!pairs.length) return;
      var items = mergeItems(pairs);
      var total = items.reduce(function (s, it) { return s + it.qty * it.unitPrice; }, 0);
      buildAndPrintReceipt({ billNo: "TAM-TINH", table: selectedTable, time: Date.now(), payMethod: "Chưa thanh toán", total: total, items: items });
    });
    document.getElementById("btn-pay-cash").addEventListener("click", function () { payCurrentTable("Tiền mặt"); });
    document.getElementById("btn-pay-qr").addEventListener("click", function () { payCurrentTable("Chuyển khoản QR"); });
    document.getElementById("btn-export-csv").addEventListener("click", exportCsv);

    // POS Menu modal
    document.getElementById("btn-open-pos-menu").addEventListener("click", function () {
      if (selectedTable === null) return;
      document.getElementById("modal-table-label").textContent = "Thêm món cho " + tableLabel(selectedTable);
      document.getElementById("pos-menu-modal").hidden = false;
      if (!menuCatalog.length) loadMenuFromHtml();
    });
    document.getElementById("btn-close-modal").addEventListener("click", function () {
      document.getElementById("pos-menu-modal").hidden = true;
    });
    document.getElementById("menu-search-input").addEventListener("input", function (e) { renderCatalog(e.target.value); });
    document.getElementById("btn-submit-pos-order").addEventListener("click", submitPosOrder);

    // Settings
    document.getElementById("cfg-pin").value = cfg.pin;
    document.getElementById("cfg-gas-url").value = cfg.gasUrl;
    document.getElementById("cfg-gas-secret").value = cfg.gasSecret;
    if (cfg.qrDataUrl) {
      document.getElementById("cfg-qr-preview").innerHTML = '<img src="' + cfg.qrDataUrl + '" alt="QR">';
    }
    document.getElementById("cfg-qr-file").addEventListener("change", function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        var c = loadCfg();
        c.qrDataUrl = rd.result;
        saveCfg(c);
        document.getElementById("cfg-qr-preview").innerHTML = '<img src="' + rd.result + '" alt="QR">';
      };
      rd.readAsDataURL(f);
    });
    document.getElementById("btn-save-settings").addEventListener("click", function () {
      var c = loadCfg();
      c.pin = document.getElementById("cfg-pin").value.trim() || "1234";
      c.gasUrl = document.getElementById("cfg-gas-url").value.trim();
      c.gasSecret = document.getElementById("cfg-gas-secret").value.trim() || "HOMELY2026";
      saveCfg(c);
      document.getElementById("settings-msg").textContent = "Đã lưu cài đặt trên thiết bị này.";
    });
    document.getElementById("btn-test-sheets").addEventListener("click", function () {
      syncBillToGoogleSheets({
        billNo: "TEST-" + Date.now().toString().slice(-4),
        time: fmtDateTime(Date.now()),
        table: "Bàn thử nghiệm",
        payMethod: "Chuyển khoản QR",
        total: 100000,
        items: [{ nameVi: "Món thử nghiệm", qty: 1, unitPrice: 100000 }]
      }, "settings-msg");
    });

    function startApp() {
      ordersRef = initFirebase();
      ordersRef.on("value", function (snap) {
        allOrders = snap.val() || {};
        document.getElementById("pos-status").textContent = "Đã kết nối trực tuyến";
        renderTables();
        renderSelectedTable();
        if (document.getElementById("tab-dashboard").classList.contains("active")) renderDashboard();
      }, function (err) {
        document.getElementById("pos-status").textContent = "Lỗi Firebase: " + (err && err.message ? err.message : err);
      });
    }
  });
})();
