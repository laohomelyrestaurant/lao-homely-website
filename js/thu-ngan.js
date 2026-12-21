(function () {
  var CFG_KEY = "homely_pos_config_v1";
  var LANG_KEY = "homely_pos_lang";
  var DEFAULT_CFG = { pin: "1234", qrDataUrl: "" };
  var TABLES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0]; // 0 = Mang ve

  var I18N = {
    vi: {
      pinTitle: "Thu ngân POS",
      pinPlaceholder: "Nhập mã PIN (mặc định 1234)",
      pinBtn: "Mở quầy thu ngân",
      pinErr: "Sai mã PIN, vui lòng thử lại.",
      brandTitle: "POS Thu ngân - Lao Homely",
      statusOnline: "Đã kết nối trực tuyến",
      statusErr: "Lỗi kết nối Firebase: ",
      tabTables: "Thu ngân & Bàn",
      tabDash: "Doanh thu & Lịch sử",
      tabSettings: "Cài đặt",
      openKitchen: "Mở Bảng bếp",
      tablesHeading: "Sơ đồ bàn (1 đến 10 & Mang về)",
      activeTables: "bàn đang mở",
      selectTablePrompt: "Chọn một bàn để xem hóa đơn",
      btnAddDish: "+ Thêm món (POS)",
      emptyTableHint: "Bấm vào một bàn bên trái để xem các món khách đã gọi, gọi thêm món, in hóa đơn hoặc thu tiền.",
      tableEmptyDetail: "hiện chưa có đơn chưa thanh toán. Bấm '+ Thêm món (POS)' để tạo đơn mới.",
      billFor: "Hóa đơn:",
      tableName: "Bàn",
      takeaway: "Mang về",
      emptySlot: "Trống",
      turns: "lượt",
      unitDish: "món",
      colDish: "Món ăn",
      colQty: "SL",
      colPrice: "Đơn giá",
      colAmount: "Thành tiền",
      colRev: "Doanh thu",
      colBillNo: "Mã Bill",
      colTime: "Thời gian",
      colTable: "Bàn",
      colPayMethod: "Thanh toán",
      colTotal: "Tổng tiền",
      totalLabel: "Tổng cộng",
      btnPrint: "In Bill 80mm",
      btnPayCash: "Thu Tiền mặt",
      btnPayQr: "Thu Chuyển khoản QR",
      payCashLabel: "Tiền mặt",
      payQrLabel: "Chuyển khoản QR",
      unpaidLabel: "Tạm tính (Chưa thanh toán)",
      confirmPay: "Xác nhận đã thu {amount} ({method}) cho {table}?",
      savedRevenue: "Đã thu tiền và lưu vào Báo cáo Doanh thu ({billNo}).",
      rangeToday: "Hôm nay",
      range7d: "7 ngày qua",
      rangeMonth: "Tháng này",
      rangeAll: "Tất cả",
      btnExportCsv: "Xuất Excel (CSV)",
      kpiRev: "Tổng doanh thu",
      kpiBills: "Số hóa đơn đã thu",
      kpiPayMix: "Tỷ lệ Tiền mặt / QR",
      kpiAvg: "Bình quân / hóa đơn",
      topDishesTitle: "Top 10 món bán chạy",
      historyTitle: "Lịch sử hóa đơn đã thu",
      btnReprint: "In lại",
      settingsTitle: "Cài đặt Quầy Thu ngân (lưu trên thiết bị này)",
      lblPin: "Mã PIN đăng nhập Thu ngân:",
      lblQr: "Đổi ảnh mã QR thanh toán in trên hóa đơn (mặc định đang dùng ảnh QR VietinBank đã tải lên):",
      btnSaveCfg: "Lưu cài đặt",
      cfgSaved: "Đã lưu cài đặt thành công.",
      modalAddFor: "Thêm món cho",
      searchPlaceholder: "Tìm nhanh tên món (Việt, Lào, Anh)...",
      loadingMenu: "Đang tải thực đơn...",
      menuReady: "món sẵn sàng",
      menuErr: "Không tải được menu.html",
      btnAddOne: "+ Thêm",
      draftHeading: "Món đang chọn",
      draftSubtotal: "Tạm tính",
      btnSendKitchen: "Gửi đơn xuống bếp",
      rcTitle: "NHÀ HÀNG LAO HOMELY",
      rcSub: "HÓA ĐƠN THANH TOÁN / ໃບບິນ",
      rcCode: "Mã",
      rcDate: "Ngày",
      rcPay: "Thanh toán",
      rcDish: "Món",
      rcQty: "SL",
      rcAmt: "Tiền",
      rcTotal: "TỔNG CỘNG",
      rcThanks: "Cảm ơn Quý khách / ຂອບໃຈ!"
    },
    lo: {
      pinTitle: "ຄິດໄລ່ເງິນ POS",
      pinPlaceholder: "ປ້ອນລະຫັດ PIN (ຄ່າເລີ່ມຕົ້ນ 1234)",
      pinBtn: "ເປີດໜ້າຄິດໄລ່ເງິນ",
      pinErr: "ລະຫັດ PIN ບໍ່ຖືກຕ້ອງ, ກະລຸນາລອງໃໝ່.",
      brandTitle: "POS ຄິດໄລ່ເງິນ - Lao Homely",
      statusOnline: "ເຊື່ອມຕໍ່ອອນລາຍແລ້ວ",
      statusErr: "ຜິດພາດການເຊື່ອມຕໍ່ Firebase: ",
      tabTables: "ຄິດໄລ່ເງິນ & ໂຕະ",
      tabDash: "ລາຍຮັບ & ປະຫວັດ",
      tabSettings: "ຕັ້ງຄ່າ",
      openKitchen: "ເປີດໜ້າຄົວ",
      tablesHeading: "ແຜນຜັງໂຕະ (1 ຫາ 10 & ກັບບ້ານ)",
      activeTables: "ໂຕະກຳລັງເປີດ",
      selectTablePrompt: "ເລືອກໂຕະເພື່ອເບິ່ງໃບບິນ",
      btnAddDish: "+ ເພີ່ມເມນູ (POS)",
      emptyTableHint: "ກົດເລືອກໂຕະທາງຊ້າຍເພື່ອເບິ່ງລາຍການອາຫານ, ສັ່ງເພີ່ມ, ພິມບິນ ຫຼື ຄິດໄລ່ເງິນ.",
      tableEmptyDetail: "ຍັງບໍ່ມີອໍເດີຄ້າງຈ່າຍ. ກົດ '+ ເພີ່ມເມນູ (POS)' ເພື່ອສ້າງອໍເດີໃໝ່.",
      billFor: "ໃບບິນ:",
      tableName: "ໂຕະ",
      takeaway: "ກັບບ້ານ",
      emptySlot: "ວ່າງ",
      turns: "ຮອບ",
      unitDish: "ລາຍການ",
      colDish: "ລາຍການອາຫານ",
      colQty: "ຈຳນວນ",
      colPrice: "ລາຄາ",
      colAmount: "ເປັນເງິນ",
      colRev: "ລາຍຮັບ",
      colBillNo: "ເລກບິນ",
      colTime: "ເວລາ",
      colTable: "ໂຕະ",
      colPayMethod: "ການຊຳລະ",
      colTotal: "ລວມເງິນ",
      totalLabel: "ລວມທັງໝົດ",
      btnPrint: "ພິມບິນ 80mm",
      btnPayCash: "ຮັບເງິນສົດ",
      btnPayQr: "ຮັບໂອນ QR",
      payCashLabel: "ເງິນສົດ",
      payQrLabel: "ໂອນ QR",
      unpaidLabel: "ໃບແຈ້ງຄ່າອາຫານ (ຍັງບໍ່ທັນຊຳລະ)",
      confirmPay: "ຢືນຢັນຮັບເງິນ {amount} ({method}) ສຳລັບ {table}?",
      savedRevenue: "ຮັບເງິນ ແລະ ບັນທຶກລາຍຮັບສຳເລັດ ({billNo}).",
      rangeToday: "ມື້ນີ້",
      range7d: "7 ມື້ຜ່ານມາ",
      rangeMonth: "ເດືອນນີ້",
      rangeAll: "ທັງໝົດ",
      btnExportCsv: "ສົ່ງອອກ Excel (CSV)",
      kpiRev: "ລາຍຮັບທັງໝົດ",
      kpiBills: "ຈຳນວນບິນທີ່ຊຳລະແລ້ວ",
      kpiPayMix: "ອັດຕາ ເງິນສົດ / QR",
      kpiAvg: "ສະເລ່ຍ / ໃບບິນ",
      topDishesTitle: "10 ເມນູຂາຍດີທີ່ສຸດ",
      historyTitle: "ປະຫວັດໃບບິນທີ່ຊຳລະແລ້ວ",
      btnReprint: "ພິມຄືນ",
      settingsTitle: "ຕັ້ງຄ່າເຄື່ອງຄິດໄລ່ເງິນ (ບັນທຶກໃນເຄື່ອງນີ້)",
      lblPin: "ລະຫັດ PIN ເຂົ້າລະບົບ:",
      lblQr: "ປ່ຽນຮູບ QR ຊຳລະເງິນໃສ່ໃບບິນ (ຄ່າເລີ່ມຕົ້ນໃຊ້ QR VietinBank ທີ່ອັບໂຫຼດໄວ້):",
      btnSaveCfg: "ບັນທຶກການຕັ້ງຄ່າ",
      cfgSaved: "ບັນທຶກການຕັ້ງຄ່າສຳເລັດແລ້ວ.",
      modalAddFor: "ເພີ່ມເມນູສຳລັບ",
      searchPlaceholder: "ຄົ້ນຫາຊື່ອາຫານ (ລາວ, ຫວຽດ, ອັງກິດ)...",
      loadingMenu: "ກຳລັງໂຫຼດເມນູ...",
      menuReady: "ເມນູພ້ອມໃຊ້",
      menuErr: "ບໍ່ສາມາດໂຫຼດ menu.html",
      btnAddOne: "+ ເພີ່ມ",
      draftHeading: "ລາຍການທີ່ເລືອກ",
      draftSubtotal: "ລວມຊົ່ວຄາວ",
      btnSendKitchen: "ສົ່ງອໍເດີໄປຄົວ",
      rcTitle: "ຮ້ານອາຫານ LAO HOMELY",
      rcSub: "ໃບບິນຊຳລະເງິນ / HÓA ĐƠN",
      rcCode: "ເລກທີ",
      rcDate: "ວັນທີ",
      rcPay: "ຊຳລະ",
      rcDish: "ລາຍການ",
      rcQty: "ຈນ",
      rcAmt: "ເງິນ",
      rcTotal: "ລວມທັງໝົດ",
      rcThanks: "ຂອບໃຈທີ່ໃຊ້ບໍລິການ / Cảm ơn!"
    }
  };

  var currentLang = "vi";
  try {
    var savedLang = localStorage.getItem(LANG_KEY);
    if (savedLang === "lo" || savedLang === "vi") currentLang = savedLang;
  } catch (e) {}

  var ordersRef = null;
  var allOrders = {};
  var selectedTable = null;
  var currentRange = "today";
  var menuCatalog = [];
  var draftItems = [];
  var isConnected = false;

  function tr(key) {
    return (I18N[currentLang] && I18N[currentLang][key]) || I18N.vi[key] || key;
  }

  function dishDisplay(it) {
    if (currentLang === "lo") {
      return {
        main: it.nameLo || it.nameEn || it.nameVi || "ອາຫານ",
        sub: it.nameVi && it.nameVi !== it.nameLo ? it.nameVi : ""
      };
    }
    return {
      main: it.nameVi || it.nameEn || it.nameLo || "Món",
      sub: it.nameLo && it.nameLo !== it.nameVi ? it.nameLo : ""
    };
  }

  function payMethodDisplay(raw) {
    var s = String(raw || "").toLowerCase();
    if (s.indexOf("qr") !== -1) return tr("payQrLabel");
    return tr("payCashLabel");
  }

  function applyLanguage(lang) {
    currentLang = (lang === "lo") ? "lo" : "vi";
    try { localStorage.setItem(LANG_KEY, currentLang); } catch (e) {}
    document.documentElement.lang = currentLang;

    document.querySelectorAll(".lang-btn").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-lang") === currentLang);
    });
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = tr(el.getAttribute("data-i18n"));
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      el.setAttribute("placeholder", tr(el.getAttribute("data-i18n-placeholder")));
    });

    if (isConnected) {
      document.getElementById("pos-status").textContent = tr("statusOnline");
      renderTables();
      renderSelectedTable();
      if (document.getElementById("tab-dashboard").classList.contains("active")) renderDashboard();
      if (menuCatalog.length) {
        var st = document.getElementById("menu-load-status");
        if (st) st.textContent = menuCatalog.length + " " + tr("menuReady");
        renderCatalog(document.getElementById("menu-search-input").value);
        renderDraft();
      }
      if (selectedTable !== null) {
        document.getElementById("modal-table-label").textContent = tr("modalAddFor") + " " + tableLabel(selectedTable);
      }
    }
  }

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
  function tableLabel(t) { return Number(t) === 0 ? tr("takeaway") : (tr("tableName") + " " + t); }

  function initFirebase() {
    if (typeof firebase !== "undefined" && window.HOMELY_FIREBASE_CONFIG && !firebase.apps.length) {
      firebase.initializeApp(window.HOMELY_FIREBASE_CONFIG);
    }
    return firebase.database().ref("orders");
  }

  /* ---------------- Load menu dynamically from menu.html ---------------- */
  function loadMenuFromHtml() {
    var st = document.getElementById("menu-load-status");
    if (st) st.textContent = tr("loadingMenu");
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
                var vlo = opt.getAttribute("data-label-lo") || opt.getAttribute("data-label-en") || opt.textContent;
                list.push({
                  id: id + "_v" + idx,
                  unitPrice: p,
                  nameLo: (nameLo || nameEn || nameVi) + (vlo ? " (" + vlo + ")" : ""),
                  nameEn: nameEn + (opt.getAttribute("data-label-en") ? " (" + opt.getAttribute("data-label-en") + ")" : ""),
                  nameVi: (nameVi || nameEn || nameLo) + (vl ? " (" + vl + ")" : "")
                });
              });
            }
          } else {
            var price = parseInt(el.getAttribute("data-price"), 10) || 0;
            list.push({ id: id, unitPrice: price, nameLo: nameLo || nameEn || nameVi, nameEn: nameEn, nameVi: nameVi || nameEn || nameLo });
          }
        });
        menuCatalog = list;
        if (st) st.textContent = list.length + " " + tr("menuReady");
        renderCatalog("");
      })
      .catch(function () {
        if (st) st.textContent = tr("menuErr");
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
        '<div class="t-meta">' + (pairs.length > 0 ? (pairs.length + " " + tr("turns") + " · " + qty + " " + tr("unitDish")) : tr("emptySlot")) + '</div>' +
        (pairs.length > 0 ? '<div class="t-amt">' + fmtPrice(total) + '</div>' : "");
      btn.addEventListener("click", function () {
        selectedTable = t;
        renderTables();
        renderSelectedTable();
      });
      grid.appendChild(btn);
    });
    document.getElementById("active-tables-count").textContent = openCount + " " + tr("activeTables");
  }

  function renderSelectedTable() {
    var titleEl = document.getElementById("selected-table-title");
    var emptyEl = document.getElementById("table-detail-empty");
    var bodyEl = document.getElementById("table-detail-body");
    var addBtn = document.getElementById("btn-open-pos-menu");

    if (selectedTable === null) {
      titleEl.textContent = tr("selectTablePrompt");
      emptyEl.textContent = tr("emptyTableHint");
      emptyEl.hidden = false;
      bodyEl.hidden = true;
      addBtn.disabled = true;
      return;
    }

    titleEl.textContent = tr("billFor") + " " + tableLabel(selectedTable);
    addBtn.disabled = false;
    var pairs = getUnpaidOrdersByTable(selectedTable);
    if (!pairs.length) {
      emptyEl.textContent = tableLabel(selectedTable) + " " + tr("tableEmptyDetail");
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
      var dn = dishDisplay(it);
      var trEl = document.createElement("tr");
      trEl.innerHTML =
        "<td><strong>" + esc(dn.main) + "</strong>" + (dn.sub ? "<br><span class='muted'>" + esc(dn.sub) + "</span>" : "") + "</td>" +
        "<td class='num'>" + it.qty + "</td>" +
        "<td class='num'>" + fmtPrice(it.unitPrice) + "</td>" +
        "<td class='num'><strong>" + fmtPrice(lineAmt) + "</strong></td>";
      tbody.appendChild(trEl);
    });
    document.getElementById("bill-qty-total").textContent = totalQty;
    document.getElementById("bill-grand-total").textContent = fmtPrice(grand);
  }

  /* ---------------- Print Receipt 80mm ---------------- */
  function buildAndPrintReceipt(meta) {
    var cfg = loadCfg();
    var qrSrc = cfg.qrDataUrl || "images/qr/qr-thanh-toan.jpg";
    var rows = meta.items.map(function (it) {
      var dn = dishDisplay(it);
      return "<tr><td>" + esc(dn.main) + "</td><td>" + it.qty + "</td><td>" + fmtPrice(it.qty * it.unitPrice) + "</td></tr>";
    }).join("");

    var rc = document.getElementById("print-receipt");
    rc.innerHTML =
      '<div class="rc-center">' +
        '<div class="rc-title">' + esc(tr("rcTitle")) + '</div>' +
        '<div class="rc-sub">' + esc(tr("rcSub")) + '</div>' +
        '<div class="rc-sub">' + esc(tr("rcCode")) + ': ' + esc(meta.billNo) + ' | ' + esc(tableLabel(meta.table)) + '</div>' +
        '<div class="rc-sub">' + esc(tr("rcDate")) + ': ' + fmtDateTime(meta.time) + '</div>' +
        (meta.payMethod ? '<div class="rc-sub">' + esc(tr("rcPay")) + ': ' + esc(meta.payMethod) + '</div>' : "") +
      '</div>' +
      '<div class="rc-line"></div>' +
      '<table class="rc-table"><thead><tr><th>' + esc(tr("rcDish")) + '</th><th>' + esc(tr("rcQty")) + '</th><th>' + esc(tr("rcAmt")) + '</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div class="rc-line"></div>' +
      '<div class="rc-total"><span>' + esc(tr("rcTotal")) + '</span><span>' + fmtPrice(meta.total) + '</span></div>' +
      '<div class="rc-qr">' +
        '<img src="' + esc(qrSrc) + '" alt="QR" onerror="this.style.display=\'none\'">' +
        '<div class="rc-sub">' + esc(tr("rcThanks")) + '</div>' +
      '</div>';

    setTimeout(function () { window.print(); }, 120);
  }

  /* ---------------- Pay Selected Table ---------------- */
  function payCurrentTable(methodCode) {
    if (selectedTable === null) return;
    var pairs = getUnpaidOrdersByTable(selectedTable);
    if (!pairs.length) return;
    var items = mergeItems(pairs);
    var total = items.reduce(function (s, it) { return s + it.qty * it.unitPrice; }, 0);
    var methodLabel = (methodCode === "qr") ? tr("payQrLabel") : tr("payCashLabel");
    var msg = tr("confirmPay").replace("{amount}", fmtPrice(total)).replace("{method}", methodLabel).replace("{table}", tableLabel(selectedTable));
    if (!window.confirm(msg)) return;

    var now = Date.now();
    var d = new Date(now);
    var billNo = "HD" + String(d.getFullYear()).slice(-2) + pad2(d.getMonth() + 1) + pad2(d.getDate()) + "-" + pad2(d.getHours()) + pad2(d.getMinutes()) + pad2(d.getSeconds());
    var storedMethod = (methodCode === "qr") ? "Chuyển khoản QR" : "Tiền mặt";
    var updates = {};
    pairs.forEach(function (p) {
      updates[p.key + "/paidAt"] = now;
      updates[p.key + "/payMethod"] = storedMethod;
      updates[p.key + "/billNo"] = billNo;
      if (p.order.status !== "xong") {
        updates[p.key + "/status"] = "xong";
        updates[p.key + "/doneAt"] = now;
      }
    });

    ordersRef.update(updates).then(function () {
      var note = document.getElementById("sync-note");
      if (note) note.textContent = tr("savedRevenue").replace("{billNo}", billNo);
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
      var dn = dishDisplay(item);
      var card = document.createElement("div");
      card.className = "dish-card";
      card.innerHTML =
        '<div><div class="dish-title">' + esc(dn.main) + '</div>' +
        (dn.sub ? '<div class="dish-sub">' + esc(dn.sub) + '</div>' : "") + '</div>' +
        '<div class="dish-foot"><span class="dish-price">' + fmtPrice(item.unitPrice) + '</span>' +
        '<button type="button" class="btn btn-primary btn-sm">' + esc(tr("btnAddOne")) + '</button></div>';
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
      var dn = dishDisplay(it);
      var li = document.createElement("li");
      li.innerHTML =
        '<span>' + esc(dn.main) + ' <strong>x' + it.qty + '</strong></span>' +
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
        var dn = dishDisplay(it);
        var key = it.id || it.nameVi;
        if (!dishStats[key]) dishStats[key] = { name: dn.main, qty: 0, rev: 0 };
        dishStats[key].qty += it.qty;
        dishStats[key].rev += it.qty * it.unitPrice;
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
        var trEl = document.createElement("tr");
        trEl.innerHTML = "<td>" + esc(d.name) + "</td><td class='num'>" + d.qty + "</td><td class='num'>" + fmtPrice(d.rev) + "</td>";
        topTbody.appendChild(trEl);
      });

    var hTbody = document.getElementById("history-tbody");
    hTbody.innerHTML = "";
    bills.forEach(function (b) {
      var trEl = document.createElement("tr");
      trEl.innerHTML =
        "<td><strong>" + esc(b.billNo) + "</strong></td>" +
        "<td>" + fmtDateTime(b.paidAt) + "</td>" +
        "<td>" + esc(tableLabel(b.table)) + "</td>" +
        "<td>" + esc(payMethodDisplay(b.payMethod)) + "</td>" +
        "<td class='num'><strong>" + fmtPrice(b.total) + "</strong></td>" +
        "<td><button type='button' class='btn btn-dark btn-sm'>" + esc(tr("btnReprint")) + "</button></td>";
      trEl.querySelector("button").addEventListener("click", function () {
        buildAndPrintReceipt({ billNo: b.billNo, table: b.table, time: b.paidAt, payMethod: payMethodDisplay(b.payMethod), total: b.total, items: b.items });
      });
      hTbody.appendChild(trEl);
    });
  }

  function exportCsv() {
    var bills = getPaidBills(currentRange);
    var lines = [["MaBill", "ThoiGian", "Ban", "HinhThucThanhToan", "TongTien_LAK", "ChiTietMon"].join(",")];
    bills.forEach(function (b) {
      var desc = b.items.map(function (i) { return dishDisplay(i).main + " x" + i.qty; }).join("; ");
      lines.push([b.billNo, fmtDateTime(b.paidAt), tableLabel(b.table), payMethodDisplay(b.payMethod), b.total, desc].map(function (v) {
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

    // Language switchers
    document.querySelectorAll(".lang-btn").forEach(function (b) {
      b.addEventListener("click", function () { applyLanguage(b.getAttribute("data-lang")); });
    });
    applyLanguage(currentLang);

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
      buildAndPrintReceipt({ billNo: "TAM-TINH", table: selectedTable, time: Date.now(), payMethod: tr("unpaidLabel"), total: total, items: items });
    });
    document.getElementById("btn-pay-cash").addEventListener("click", function () { payCurrentTable("cash"); });
    document.getElementById("btn-pay-qr").addEventListener("click", function () { payCurrentTable("qr"); });
    document.getElementById("btn-export-csv").addEventListener("click", exportCsv);

    // POS Menu modal
    document.getElementById("btn-open-pos-menu").addEventListener("click", function () {
      if (selectedTable === null) return;
      document.getElementById("modal-table-label").textContent = tr("modalAddFor") + " " + tableLabel(selectedTable);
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
    if (cfg.qrDataUrl) {
      document.getElementById("cfg-qr-preview").innerHTML = '<img src="' + cfg.qrDataUrl + '" alt="QR">';
    } else {
      document.getElementById("cfg-qr-preview").innerHTML = '<img src="images/qr/qr-thanh-toan.jpg" alt="QR VietinBank">';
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
      saveCfg(c);
      document.getElementById("settings-msg").textContent = tr("cfgSaved");
    });

    function startApp() {
      ordersRef = initFirebase();
      ordersRef.on("value", function (snap) {
        isConnected = true;
        allOrders = snap.val() || {};
        document.getElementById("pos-status").textContent = tr("statusOnline");
        renderTables();
        renderSelectedTable();
        if (document.getElementById("tab-dashboard").classList.contains("active")) renderDashboard();
      }, function (err) {
        document.getElementById("pos-status").textContent = tr("statusErr") + (err && err.message ? err.message : err);
      });
    }
  });
})();
