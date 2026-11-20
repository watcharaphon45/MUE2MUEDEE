(function () {
  function appShell(activeKey, topbarExtra, bodyHtml, modalHtml) {
    var navGroups = [
      ['ภาพรวมระบบ', [
        ['dashboard', 'Dashboard ภาพรวม']
      ]],
      ['งานบริการหน้าร้าน', [
        ['pos', 'POS ขายหน้าร้าน'],
        ['purchase', 'รับซื้อ & ตรวจสภาพ (PO)'],
        ['sales', 'ประวัติการขาย (Sales)']
      ]],
      ['คลังสินค้า & Serial', [
        ['inventory', 'คลังสินค้า (Inventory)'],
        ['trace', 'สืบค้น Serial Trace']
      ]],
      ['ข้อมูลหลัก & ทะเบียน', [
        ['customers', 'ลูกค้า & ผู้ขายสินค้า'],
        ['master-data', 'ข้อมูลมาสเตอร์']
      ]],
      ['รายงาน & ตั้งค่าระบบ', [
        ['reports', 'รายงาน & สถิติ'],
        ['settings', 'ข้อมูลร้านค้า & ผู้ใช้']
      ]]
    ];

    var navHtml = navGroups.map(function (grp) {
      var items = grp[1].map(function (it) {
        var cls = it[0] === activeKey ? 'mini-nav-item active' : 'mini-nav-item';
        return '<div class="' + cls + '">' + it[1] + '</div>';
      }).join('');
      return '<div class="mini-nav-grp">' + grp[0] + '</div>' + items;
    }).join('');

    return (
      '<div class="app-frame">' +
        '<aside class="mini-sidebar">' +
          '<div class="mini-brand">' +
            '<div class="mini-logo-badge">ม</div>' +
            '<div class="mini-store-meta"><strong>ABC Camera</strong><span>รหัสร้าน: ABC</span></div>' +
            '<span class="mini-collapse-btn" data-target="sidebar-collapse">&lsaquo;</span>' +
          '</div>' +
          navHtml +
          '<div class="mini-user-foot">' +
            '<div class="mini-avatar">ส</div>' +
            '<div><strong>สมชาย เจ้าของร้าน</strong><br><span class="mini-owner-tag">Owner</span></div>' +
          '</div>' +
        '</aside>' +
        '<div class="mini-main-col">' +
          '<header class="mini-topbar">' +
            '<div class="mini-topbar-left">' +
              '<span class="mini-btn" style="padding:2px 5px" data-target="mobile-menu">☰</span>' +
              '<span style="font-weight:700;color:#334155">ร้านปัจจุบัน: ABC Camera</span>' +
              '<span class="mini-btn mini-btn-soft" style="padding:2px 6px;font-size:8.5px">ดูหน้าร้านออนไลน์ ↗</span>' +
            '</div>' +
            '<div class="mini-topbar-right">' +
              (topbarExtra || '') +
              '<span class="mini-btn" style="color:#be123c;border-color:#fecdd3" data-target="logout-btn">ออกจากระบบ</span>' +
            '</div>' +
          '</header>' +
          '<div class="mini-canvas">' + bodyHtml + '</div>' +
        '</div>' +
        (modalHtml || '') +
      '</div>'
    );
  }

  function sampleBarcodeSvg() {
    return (
      '<svg viewBox="0 0 110 22" width="104" height="20" style="display:block;margin:2px auto 0">' +
        '<rect x="2" y="1" width="3" height="20" fill="#0f172a"/><rect x="7" y="1" width="1.5" height="20" fill="#0f172a"/>' +
        '<rect x="11" y="1" width="4" height="20" fill="#0f172a"/><rect x="18" y="1" width="2" height="20" fill="#0f172a"/>' +
        '<rect x="23" y="1" width="3" height="20" fill="#0f172a"/><rect x="29" y="1" width="1.5" height="20" fill="#0f172a"/>' +
        '<rect x="33" y="1" width="4" height="20" fill="#0f172a"/><rect x="40" y="1" width="2" height="20" fill="#0f172a"/>' +
        '<rect x="45" y="1" width="3.5" height="20" fill="#0f172a"/><rect x="52" y="1" width="1.5" height="20" fill="#0f172a"/>' +
        '<rect x="56" y="1" width="4" height="20" fill="#0f172a"/><rect x="63" y="1" width="2" height="20" fill="#0f172a"/>' +
        '<rect x="68" y="1" width="3" height="20" fill="#0f172a"/><rect x="74" y="1" width="1.5" height="20" fill="#0f172a"/>' +
        '<rect x="78" y="1" width="4" height="20" fill="#0f172a"/><rect x="85" y="1" width="2.5" height="20" fill="#0f172a"/>' +
        '<rect x="91" y="1" width="3" height="20" fill="#0f172a"/><rect x="97" y="1" width="2" height="20" fill="#0f172a"/>' +
        '<rect x="102" y="1" width="4" height="20" fill="#0f172a"/>' +
      '</svg>'
    );
  }

  function sampleQrSvg() {
    return (
      '<svg viewBox="0 0 28 28" width="26" height="26" style="flex-shrink:0">' +
        '<rect x="1" y="1" width="9" height="9" fill="none" stroke="#0f172a" stroke-width="2"/><rect x="4" y="4" width="3" height="3" fill="#0f172a"/>' +
        '<rect x="18" y="1" width="9" height="9" fill="none" stroke="#0f172a" stroke-width="2"/><rect x="21" y="4" width="3" height="3" fill="#0f172a"/>' +
        '<rect x="1" y="18" width="9" height="9" fill="none" stroke="#0f172a" stroke-width="2"/><rect x="4" y="21" width="3" height="3" fill="#0f172a"/>' +
        '<rect x="13" y="13" width="3" height="3" fill="#0f172a"/><rect x="18" y="13" width="4" height="3" fill="#0f172a"/>' +
        '<rect x="13" y="19" width="4" height="3" fill="#0f172a"/><rect x="21" y="19" width="5" height="6" fill="#0f172a"/>' +
      '</svg>'
    );
  }

  window.GUIDE_SCREENS = {
    login: function () {
      return (
        '<div class="login-frame">' +
          '<div class="login-card">' +
            '<div style="text-align:center">' +
              '<div style="width:36px;height:36px;margin:0 auto 5px;border-radius:10px;background:#0284c7;color:#fff;font-weight:800;font-size:15px;display:grid;place-items:center">ม</div>' +
              '<strong style="font-size:13px;color:#0f172a">MUE2MUEDEE</strong>' +
              '<div style="font-size:9px;color:#64748b">ระบบบริหารร้านกล้องและสินค้ามือสอง</div>' +
            '</div>' +
            '<div class="mini-field">' +
              '<span class="mini-label">อีเมลหรือชื่อผู้ใช้ *</span>' +
              '<div class="mini-input" data-target="username">owner@abccamera.com</div>' +
            '</div>' +
            '<div class="mini-field">' +
              '<span class="mini-label">รหัสผ่าน *</span>' +
              '<div class="mini-input" data-target="password">••••••••••</div>' +
            '</div>' +
            '<div class="mini-btn mini-btn-primary" style="padding:7px;font-size:10.5px;margin-top:2px" data-target="login-btn">เข้าสู่ระบบ &rarr;</div>' +
          '</div>' +
        '</div>'
      );
    },

    shell: function () {
      var switcher = '<div class="mini-select" style="min-width:128px;font-weight:600" data-target="store-switcher"><span>ABC Camera (Owner)</span><span>&#9662;</span></div>';
      var body =
        '<div class="mini-card-sky">' +
          '<div class="mini-h1">ยินดีต้อนรับ, คุณสมชาย (Owner)</div>' +
          '<div class="mini-sub">ใช้แถบเมนูซ้ายมือเพื่อสลับหน้างาน และใช้ตัวเลือกด้านบนเมื่อต้องการสลับสาขาร้าน</div>' +
        '</div>' +
        '<div class="mini-grid-3">' +
          '<div class="mini-kpi"><small>1. เมนูซ้ายมือ</small><strong>ครบทุกงาน</strong><span class="sub">กด &lsaquo; เพื่อย่อแถบได้</span></div>' +
          '<div class="mini-kpi"><small>2. ตัวเลือกร้านด้านบน</small><strong>สลับสาขา</strong><span class="sub">แสดงเมื่อมีมากกว่า 1 ร้าน</span></div>' +
          '<div class="mini-kpi"><small>3. มุมขวาบน</small><strong>ออกจากระบบ</strong><span class="sub">กดเมื่อเลิกใช้งาน</span></div>' +
        '</div>';
      return appShell('dashboard', switcher, body);
    },

    dashboard: function () {
      var body =
        '<div class="mini-card-sky">' +
          '<div class="mini-head-row">' +
            '<div>' +
              '<span class="mini-badge b-green">ระบบเปิดทำการปกติ</span>' +
              '<div class="mini-h1" style="margin-top:2px">ABC Camera · สวัสดีคุณสมชาย (Owner)</div>' +
            '</div>' +
            '<div style="display:flex;gap:4px;flex-wrap:wrap">' +
              '<span class="mini-btn" data-target="btn-refresh">↻ รีเฟรช</span>' +
              '<span class="mini-btn mini-btn-primary" data-target="quick-po">+ เปิดบิลรับซื้อ (PO)</span>' +
              '<span class="mini-btn mini-btn-emerald" data-target="quick-pos">ขายหน้าร้าน (POS)</span>' +
              '<span class="mini-btn" data-target="quick-reports">รายงาน &amp; สถิติ</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="mini-grid-4">' +
          '<div class="mini-kpi" data-target="kpi-available"><small>สินค้าพร้อมขาย</small><strong>24 ชิ้น</strong><span class="sub">รวมในคลัง 28 ชิ้น</span></div>' +
          '<div class="mini-kpi" data-target="kpi-pending"><small>รอตรวจสภาพ</small><strong style="color:#d97706">3 ชิ้น</strong><span style="font-size:8px;color:#d97706">รอประเมินราคา</span></div>' +
          '<div class="mini-kpi" data-target="kpi-aging"><small>ค้างเกิน 60 วัน</small><strong style="color:#e11d48">4 ชิ้น</strong><span style="font-size:8px;color:#e11d48">&gt;90 วัน: 2 ชิ้น</span></div>' +
          '<div class="mini-kpi" data-target="kpi-sales"><small>ยอดขายวันนี้</small><strong>฿58,900</strong><span style="font-size:8px;color:#0284c7">2 บิลวันนี้</span></div>' +
        '</div>' +
        '<div class="mini-card" style="border-color:#bae6fd" data-target="exec-panel">' +
          '<div style="font-weight:700;font-size:9.5px;color:#0369a1;margin-bottom:5px">การเงินและผลกำไรจริง (เฉพาะเจ้าของ/ผู้จัดการ)</div>' +
          '<div class="mini-grid-4">' +
            '<div><span style="font-size:8px;color:#64748b">มูลค่าคลัง (ต้นทุน)</span><br><strong>฿412,000</strong></div>' +
            '<div><span style="font-size:8px;color:#64748b">ยอดขายเดือนนี้</span><br><strong style="color:#0284c7">฿345,000</strong></div>' +
            '<div><span style="font-size:8px;color:#64748b">กำไรขั้นต้นเดือนนี้</span><br><strong style="color:#059669">+฿62,400 (~18%)</strong></div>' +
            '<div><span style="font-size:8px;color:#64748b">เงินจม &gt;90 วัน</span><br><strong style="color:#e11d48">฿38,000</strong></div>' +
          '</div>' +
        '</div>' +
        '<div class="mini-grid-2">' +
          '<div class="mini-card" data-target="recent-sales">' +
            '<div class="mini-head-row" style="margin-bottom:4px"><strong>รายการขายล่าสุด</strong><span style="color:#0284c7;font-weight:700">ดูทั้งหมด &rarr;</span></div>' +
            '<div style="display:flex;justify-content:space-between;background:#f8fafc;padding:5px;border-radius:6px">' +
              '<div><strong style="color:#0284c7">SO-2026-0042</strong> <span class="mini-badge b-green">สำเร็จ</span><br><span style="color:#64748b">คุณวีระ • 1 ชิ้น</span></div>' +
              '<div style="text-align:right"><strong>฿42,900</strong><br><span style="color:#059669">กำไร +฿6,900</span></div>' +
            '</div>' +
          '</div>' +
          '<div class="mini-card" data-target="recent-purchases">' +
            '<div class="mini-head-row" style="margin-bottom:4px"><strong>บิลรับซื้อล่าสุด</strong><span style="color:#0284c7;font-weight:700">ดูทั้งหมด &rarr;</span></div>' +
            '<div style="display:flex;justify-content:space-between;background:#f8fafc;padding:5px;border-radius:6px">' +
              '<div><strong style="color:#d97706">PO-2026-0019</strong> <span class="mini-badge b-amber">เสนอราคา</span><br><span style="color:#64748b">คุณสมปอง • 1 ชิ้น</span></div>' +
              '<div style="text-align:right"><strong>฿24,500</strong><br><span style="color:#64748b">รอตกลง</span></div>' +
            '</div>' +
          '</div>' +
        '</div>';
      return appShell('dashboard', '', body);
    },

    pos: function (state) {
      var s = state || {};
      var cartBlock = s.cart
        ? '<table class="mini-table">' +
            '<thead><tr><th>สินค้า / Serial</th><th>ราคาขาย</th><th>ส่วนลด</th><th>สุทธิ</th><th>กำไร</th></tr></thead>' +
            '<tbody><tr>' +
              '<td><strong>Sony A7 IV</strong><br><span style="color:#64748b">S/N: 4829103</span></td>' +
              '<td>฿45,000</td>' +
              '<td><span class="mini-input" style="width:52px;padding:2px 5px" data-target="cart-discount">1,000</span></td>' +
              '<td><strong>฿44,000</strong></td>' +
              '<td><span class="mini-badge b-green">+฿7,500</span></td>' +
            '</tr></tbody>' +
          '</table>'
        : '<div style="padding:7px;border:1px solid #bae6fd;border-radius:7px;background:#f0f9ff">' +
            '<div style="font-size:8.5px;color:#0369a1;font-weight:700;margin-bottom:4px">ผลค้นหาพร้อมขาย (คลิกเพื่อเพิ่มลงบิล)</div>' +
            '<div class="mini-head-row" style="background:#fff;padding:6px;border-radius:6px;border:1px solid #cbd5e1">' +
              '<div><strong>Sony A7 IV [CAM-018]</strong><br><span style="color:#64748b">S/N: 4829103 • เกรด A • 4,200 sc</span></div>' +
              '<div style="display:flex;align-items:center;gap:4px">' +
                '<strong>฿45,000</strong>' +
                '<span class="mini-btn" style="padding:2px 5px" data-target="btn-sticker-pos">🏷️</span>' +
                '<span class="mini-btn mini-btn-primary" data-target="result-item">+ เพิ่มลงบิล</span>' +
              '</div>' +
            '</div>' +
          '</div>';

      var payList = s.paymentAdded
        ? '<div style="display:flex;justify-content:space-between;background:#ecfdf5;border:1px solid #a7f3d0;padding:4px 6px;border-radius:6px;font-size:9px">' +
            '<span class="mini-badge b-green">PromptPay</span><strong>฿44,000.00 (ครบถ้วน)</strong>' +
          '</div>'
        : '';

      var modal = '';
      if (s.modal === 'camera') {
        modal =
          '<div class="mini-modal-overlay">' +
            '<div class="mini-modal">' +
              '<div class="mini-modal-head" style="background:#0f172a;color:#fff"><span>สแกนสินค้าด้วยกล้อง (Camera Scanner)</span><span>&times;</span></div>' +
              '<div class="mini-modal-body" style="background:#0f172a;color:#e2e8f0;align-items:center;text-align:center">' +
                '<div style="width:230px;height:110px;border:2px dashed #38bdf8;border-radius:10px;display:grid;place-items:center;background:#1e293b">' +
                  '<div style="width:180px;height:2px;background:#ef4444;box-shadow:0 0 8px #ef4444"></div>' +
                  '<span style="font-size:9px;color:#94a3b8">เล็งกรอบไปยังบาร์โค้ด/QR บนป้ายสินค้า</span>' +
                '</div>' +
              '</div>' +
              '<div class="mini-modal-foot" style="background:#1e293b;border-color:#334155;justify-content:space-between;color:#e2e8f0">' +
                '<label style="display:flex;align-items:center;gap:4px;font-size:9px" data-target="camera-continuous"><input type="checkbox" checked readonly> สแกนต่อเนื่อง</label>' +
                '<span class="mini-btn mini-btn-primary" data-target="camera-close">เสร็จสิ้น</span>' +
              '</div>' +
            '</div>' +
          '</div>';
      } else if (s.modal === 'success') {
        modal =
          '<div class="mini-modal-overlay">' +
            '<div class="mini-modal" style="text-align:center">' +
              '<div class="mini-modal-head"><span style="color:#059669">✓ บันทึกการขายสำเร็จ!</span><span>SO-2026-0043</span></div>' +
              '<div class="mini-modal-body">' +
                '<div style="font-size:15px;font-weight:800;color:#0f172a">SO-2026-0043</div>' +
                '<div style="font-size:9.5px;color:#64748b">ตัดสต็อกและบันทึกกำไรเรียบร้อย • ยอดสุทธิ ฿44,000</div>' +
                '<div style="display:flex;gap:6px;justify-content:center;margin-top:4px">' +
                  '<span class="mini-btn mini-btn-primary" data-target="btn-view-receipt">📄 ดูใบเสร็จ &amp; พิมพ์ใบส่งมอบ</span>' +
                  '<span class="mini-btn" data-target="btn-new-sale">+ เริ่มทำรายการขายใหม่</span>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>';
      }

      var body =
        '<div class="mini-head-row">' +
          '<h1 class="mini-h1">POS — จุดขายสินค้าหน้าร้าน</h1>' +
          '<div style="display:flex;gap:4px"><span class="mini-btn">ดูประวัติขาย</span><span class="mini-btn">Serial Trace</span></div>' +
        '</div>' +
        '<div class="mini-split-pos">' +
          '<div style="display:flex;flex-direction:column;gap:6px">' +
            '<div class="mini-card">' +
              '<div class="mini-head-row" style="margin-bottom:4px">' +
                '<span class="mini-label">ค้นหา / ยิงบาร์โค้ด (SKU / S/N / รุ่น)</span>' +
                '<span class="mini-btn mini-btn-soft" data-target="btn-camera">📷 สแกนด้วยกล้อง</span>' +
              '</div>' +
              '<div class="mini-input" data-target="search-input">4829103 หรือ Sony A7 IV</div>' +
            '</div>' +
            '<div class="mini-card" style="flex:1">' +
              '<div style="font-weight:700;margin-bottom:5px">รายการสินค้าในบิลขาย</div>' +
              cartBlock +
            '</div>' +
          '</div>' +
          '<div class="mini-card" style="display:flex;flex-direction:column;gap:6px">' +
            '<div class="mini-field"><span class="mini-label">ชื่อลูกค้า *</span><div class="mini-input" data-target="customer-name">คุณวีระ (089-123-4567)</div></div>' +
            '<div style="display:flex;justify-content:space-between;font-weight:800;font-size:11px;padding:4px 0;border-top:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0">' +
              '<span>ยอดสุทธิต้องชำระ</span><span style="color:#0284c7">฿44,000.00</span>' +
            '</div>' +
            payList +
            '<div class="mini-grid-2">' +
              '<div class="mini-field"><span class="mini-label">ช่องทางชำระ *</span><div class="mini-select" data-target="payment-method"><span>PromptPay โอน</span><span>&#9662;</span></div></div>' +
              '<div class="mini-field"><span class="mini-label">จำนวนเงิน (บาท)</span><div class="mini-input">44,000.00</div></div>' +
            '</div>' +
            '<span class="mini-btn" data-target="btn-add-payment">+ บันทึกยอดชำระนี้</span>' +
            '<span class="mini-btn mini-btn-emerald" style="margin-top:auto;padding:6px;font-size:10px" data-target="btn-checkout">✓ ยืนยันการขาย (Checkout ฿44,000)</span>' +
          '</div>' +
        '</div>';
      return appShell('pos', '', body, modal);
    },

    purchaseList: function () {
      var body =
        '<div class="mini-head-row">' +
          '<div><h1 class="mini-h1">รายการรับซื้อ &amp; ตรวจสภาพ (PO)</h1><p class="mini-sub">บันทึกรับซื้อ ตรวจสภาพ คำนวณ Max Buy Price และรับเข้าสต็อก</p></div>' +
          '<span class="mini-btn mini-btn-primary" data-target="btn-new-po">+ เปิดใบรับซื้อใหม่ (New PO Wizard)</span>' +
        '</div>' +
        '<div class="mini-card">' +
          '<div class="mini-grid-3">' +
            '<div class="mini-field"><span class="mini-label">ค้นหา PO / ผู้ขาย / Serial</span><div class="mini-input" data-target="po-search">PO-2026 หรือ 4829103</div></div>' +
            '<div class="mini-field"><span class="mini-label">สถานะใบรับซื้อ</span><div class="mini-select" data-target="po-status-filter"><span>ทุกสถานะ (รออนุมัติ / รอจ่าย)</span><span>&#9662;</span></div></div>' +
            '<div class="mini-field"><span class="mini-label">ช่วงวันที่</span><div class="mini-input">01/11/2026 - 20/11/2026</div></div>' +
          '</div>' +
        '</div>' +
        '<div class="mini-card" style="flex:1">' +
          '<table class="mini-table">' +
            '<thead><tr><th>เลขที่ PO</th><th>ผู้ขาย</th><th>สินค้า</th><th>เสนอซื้อ</th><th>สถานะ</th><th>ดู</th></tr></thead>' +
            '<tbody>' +
              '<tr>' +
                '<td><strong>PO-2026-0019</strong> <span class="mini-badge b-rose">รออนุมัติ</span></td>' +
                '<td>คุณสมปอง</td><td>Canon R6 II (9912)</td><td>฿42,000</td>' +
                '<td><span class="mini-badge b-amber">เสนอราคา</span></td>' +
                '<td><span class="mini-btn" style="padding:2px 6px" data-target="po-row-view">👁 ดูรายละเอียด</span></td>' +
              '</tr>' +
              '<tr>' +
                '<td><strong>PO-2026-0018</strong></td>' +
                '<td>คุณนภา</td><td>Sony 24-70 GM</td><td>฿36,500</td>' +
                '<td><span class="mini-badge b-green">รับเข้าคลังแล้ว</span></td>' +
                '<td><span class="mini-btn" style="padding:2px 6px">👁 ดูรายละเอียด</span></td>' +
              '</tr>' +
            '</tbody>' +
          '</table>' +
        '</div>';
      return appShell('purchase', '', body);
    },

    purchaseWizard: function (state) {
      var s = state || {};
      var step = s.step || 1;
      var stepper =
        '<div class="mini-stepper">' +
          '<div class="mini-step-pill ' + (step === 1 ? 'active' : 'done') + '">1. เลือกลูกค้าผู้ขาย</div>' +
          '<div class="mini-step-pill ' + (step === 2 ? 'active' : (step > 2 ? 'done' : '')) + '">2. ตรวจสภาพ Checklist</div>' +
          '<div class="mini-step-pill ' + (step === 3 ? 'active' : (step > 3 ? 'done' : '')) + '">3. ประเมิน &amp; เสนอราคา</div>' +
          '<div class="mini-step-pill ' + (step === 4 ? 'active' : '') + '">4. จ่ายเงิน &amp; รับเข้าคลัง</div>' +
        '</div>';

      var content = '';
      if (step === 1) {
        content =
          '<div class="mini-card" style="flex:1;display:flex;flex-direction:column;gap:8px">' +
            '<div style="font-weight:700">1. ข้อมูลลูกค้าผู้ขายกล้อง/เลนส์เข้า</div>' +
            '<div class="mini-field"><span class="mini-label">เลือกลูกค้า / ผู้ขายสินค้าเข้า *</span><div class="mini-select" data-target="customer-select"><span>คุณสมปอง กล้องสวย (081-555-9988)</span><span>&#9662;</span></div></div>' +
            '<div class="mini-field"><span class="mini-label">หมายเหตุ</span><div class="mini-input">นำกล้องมาขายเงินสดหน้าร้าน พร้อมกล่องครบ</div></div>' +
            '<div style="margin-top:auto;display:flex;justify-content:flex-end">' +
              '<span class="mini-btn mini-btn-primary" data-target="btn-step2">ถัดไป: ตรวจสภาพสินค้า &rarr;</span>' +
            '</div>' +
          '</div>';
      } else if (step === 2) {
        content =
          '<div class="mini-card" style="flex:1;display:flex;flex-direction:column;gap:6px">' +
            '<div class="mini-grid-3">' +
              '<div class="mini-field"><span class="mini-label">รุ่นสินค้ามาสเตอร์ *</span><div class="mini-select" data-target="product-select"><span>Canon EOS R6 II</span><span>&#9662;</span></div></div>' +
              '<div class="mini-field"><span class="mini-label">Serial Number *</span><div class="mini-input" data-target="serial-input">SN-9912445</div></div>' +
              '<div class="mini-field"><span class="mini-label">เกรด &amp; ชัตเตอร์</span><div class="mini-input">เกรด A • 3,500 sc</div></div>' +
            '</div>' +
            '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:7px;padding:6px;display:flex;flex-direction:column;gap:5px">' +
              '<div style="font-weight:700;font-size:9.5px">รายการตรวจเช็คสภาพ (Inspection Checklist)</div>' +
              '<div class="mini-head-row"><span>เซนเซอร์สะอาด ไม่มีรา/ฝ้า</span><div style="display:flex;gap:3px"><span class="mini-btn mini-btn-emerald" data-target="checklist-pass">✓ ผ่าน (Pass)</span><span class="mini-btn">⚠ ตำหนิ</span><span class="mini-btn">✕ ไม่ผ่าน</span></div></div>' +
              '<div class="mini-head-row"><span>ระบบโฟกัส &amp; ปุ่มกดทำงานปกติ</span><div style="display:flex;gap:3px"><span class="mini-btn mini-btn-emerald">✓ ผ่าน (Pass)</span><span class="mini-btn">⚠ ตำหนิ</span><span class="mini-btn">✕ ไม่ผ่าน</span></div></div>' +
            '</div>' +
            '<div style="margin-top:auto;display:flex;justify-content:space-between">' +
              '<span class="mini-btn">&larr; ย้อนกลับ</span>' +
              '<span class="mini-btn mini-btn-primary" data-target="btn-step3">ถัดไป: คำนวณราคา &amp; เสนอซื้อ &rarr;</span>' +
            '</div>' +
          '</div>';
      } else if (step === 3) {
        content =
          '<div class="mini-card" style="flex:1;display:flex;flex-direction:column;gap:6px">' +
            '<div class="mini-grid-2">' +
              '<div style="display:flex;flex-direction:column;gap:5px">' +
                '<div class="mini-field"><span class="mini-label">ราคาขายคาดการณ์หน้าร้าน *</span><div class="mini-input" data-target="expected-price">฿52,000.00</div></div>' +
                '<div class="mini-field"><span class="mini-label">หักค่าซ่อม/ล้าง/อุปกรณ์ขาด</span><div class="mini-input">฿1,200.00</div></div>' +
                '<div class="mini-field"><span class="mini-label">ราคาที่ร้านเสนอซื้อลูกค้า *</span><div class="mini-input" data-target="offer-price">฿42,000.00</div></div>' +
              '</div>' +
              '<div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:8px;padding:7px;display:flex;flex-direction:column;gap:4px" data-target="formula-card">' +
                '<strong style="color:#0369a1">สูตรคำนวณ Max Buy Price</strong>' +
                '<div class="mini-head-row"><span>ราคาขายคาดการณ์</span><span>฿52,000</span></div>' +
                '<div class="mini-head-row"><span>หักเป้าหมายกำไร 15%</span><span style="color:#0284c7">-฿7,800</span></div>' +
                '<div class="mini-head-row"><span>หักค่าซ่อม/ล้าง/อุปกรณ์</span><span style="color:#e11d48">-฿1,200</span></div>' +
                '<div class="mini-head-row" style="border-top:1px solid #bae6fd;padding-top:4px"><strong>รับซื้อสูงสุดแนะนำ</strong><strong style="color:#0369a1">฿43,000</strong></div>' +
              '</div>' +
            '</div>' +
            '<div style="margin-top:auto;display:flex;justify-content:flex-end">' +
              '<span class="mini-btn mini-btn-primary" data-target="btn-submit-po">ยืนยันเปิดใบรับซื้อ &amp; ยื่นข้อเสนอ &rarr;</span>' +
            '</div>' +
          '</div>';
      } else {
        var phase = s.phase || 'pay';
        if (phase === 'approve') {
          content =
            '<div class="mini-card" style="border-color:#fda4af;background:#fff1f2;display:flex;flex-direction:column;gap:8px">' +
              '<div style="font-weight:800;color:#9f1239">แจ้งเตือน: ราคาเสนอซื้อเกิน Max Buy Price</div>' +
              '<div style="font-size:9.5px;color:#475569">ราคาเสนอ ฿44,000 สูงกว่าเกณฑ์แนะนำ ฿43,000 ต้องให้เจ้าของร้านอนุมัติก่อนดำเนินการต่อ</div>' +
              '<div class="mini-head-row">' +
                '<span class="mini-btn mini-btn-amber" data-target="btn-approve-overmax">✓ อนุมัติการรับซื้อราคาพิเศษ</span>' +
                '<span class="mini-btn mini-btn-emerald" data-target="btn-accept-offer">✓ ลูกค้าตกลงขายตามราคานี้</span>' +
              '</div>' +
            '</div>';
        } else {
          content =
            '<div class="mini-card" style="display:flex;flex-direction:column;gap:6px">' +
              '<div style="font-weight:700;color:#059669">✓ ลูกค้าตกลงขาย • ขั้นตอนจ่ายเงินและรับเข้าคลัง</div>' +
              '<div class="mini-grid-3">' +
                '<div class="mini-field"><span class="mini-label">ช่องทางจ่ายเงิน *</span><div class="mini-select" data-target="pay-method"><span>โอนเข้าบัญชีผู้ขาย</span><span>&#9662;</span></div></div>' +
                '<div class="mini-field"><span class="mini-label">จำนวนที่จ่ายจริง</span><div class="mini-input">฿42,000.00</div></div>' +
                '<div class="mini-field"><span class="mini-label">เลขอ้างอิงสลิป</span><div class="mini-input">SLIP-KBANK-882</div></div>' +
              '</div>' +
              '<div style="display:flex;justify-content:flex-end">' +
                '<span class="mini-btn mini-btn-primary" data-target="btn-save-payment">บันทึกการจ่ายเงินเรียบร้อย</span>' +
              '</div>' +
            '</div>' +
            '<div class="mini-card" style="background:#ecfdf5;border-color:#6ee7b7">' +
              '<div class="mini-head-row">' +
                '<div><strong>นำสินค้าเข้าสู่คลังสินค้า (Receive to Stock)</strong><br><span class="mini-sub">สร้าง SKU อัตโนมัติและพร้อมขึ้นหน้าร้าน</span></div>' +
                '<span class="mini-btn mini-btn-emerald" data-target="btn-receive-stock">✓ นำเข้าสต็อกและเสร็จสิ้น</span>' +
              '</div>' +
            '</div>';
        }
      }

      return appShell('purchase', '', '<h1 class="mini-h1">ระบบรับซื้อกล้อง &amp; เลนส์ (Purchase Wizard)</h1>' + stepper + content);
    },

    purchaseDetail: function (state) {
      var s = state || {};
      var modal = s.modal === 'payment'
        ? '<div class="mini-modal-overlay">' +
            '<div class="mini-modal">' +
              '<div class="mini-modal-head"><span>บันทึกการจ่ายเงินให้ลูกค้า</span><span>&times;</span></div>' +
              '<div class="mini-modal-body">' +
                '<div class="mini-field"><span class="mini-label">ช่องทางการจ่ายเงิน *</span><div class="mini-select"><span>โอนเงิน (Bank Transfer)</span><span>&#9662;</span></div></div>' +
                '<div class="mini-field"><span class="mini-label">จำนวนเงิน (บาท) *</span><div class="mini-input">฿42,000.00</div></div>' +
                '<div class="mini-field"><span class="mini-label">เลขอ้างอิงสลิป</span><div class="mini-input">SLIP-20261120</div></div>' +
              '</div>' +
              '<div class="mini-modal-foot"><span class="mini-btn">ยกเลิก</span><span class="mini-btn mini-btn-primary" data-target="pay-confirm">ยืนยันการจ่ายเงิน</span></div>' +
            '</div>' +
          '</div>'
        : '';

      var body =
        '<div class="mini-head-row">' +
          '<div><h1 class="mini-h1">ใบรับซื้อ PO-2026-0019</h1><span class="mini-badge b-amber">รอจ่ายเงิน / รอนำเข้าคลัง</span></div>' +
          '<div style="display:flex;gap:4px;flex-wrap:wrap">' +
            '<span class="mini-btn" data-target="btn-print-po">🖨 พิมพ์ใบรับซื้อ / สัญญา</span>' +
            '<span class="mini-btn mini-btn-amber" data-target="btn-approve-detail">✓ อนุมัติราคาพิเศษ</span>' +
            '<span class="mini-btn mini-btn-primary" data-target="btn-record-pay">฿ จ่ายเงินให้ลูกค้า</span>' +
            '<span class="mini-btn mini-btn-emerald" data-target="btn-receive-detail">+ นำเข้าคลังสินค้า</span>' +
          '</div>' +
        '</div>' +
        '<div class="mini-grid-2">' +
          '<div class="mini-card">' +
            '<strong>รายการ: Canon EOS R6 Mark II</strong><br>' +
            '<span class="mini-sub">S/N: SN-9912445 • เกรด A • ชัตเตอร์ 3,500 sc</span><br>' +
            '<div style="margin-top:6px;display:flex;gap:4px;flex-wrap:wrap">' +
              '<span class="mini-badge b-green">เซนเซอร์: ผ่าน</span>' +
              '<span class="mini-badge b-green">ออโต้โฟกัส: ผ่าน</span>' +
              '<span class="mini-badge b-amber">อุปกรณ์: กล่องครบ</span>' +
            '</div>' +
          '</div>' +
          '<div class="mini-card">' +
            '<strong>สรุปยอดประเมิน</strong>' +
            '<div class="mini-head-row"><span>Max Buy แนะนำ</span><span>฿43,000</span></div>' +
            '<div class="mini-head-row"><span>ราคาตกลงรับซื้อ</span><strong style="color:#059669">฿42,000</strong></div>' +
          '</div>' +
        '</div>';
      return appShell('purchase', '', body, modal);
    },

    salesList: function () {
      var body =
        '<div class="mini-head-row">' +
          '<div><h1 class="mini-h1">ประวัติการขายสินค้า (Sales Orders)</h1><p class="mini-sub">ค้นหาบิลขาย พิมพ์ใบเสร็จรับประกัน หรือจัดการยกเลิกบิล</p></div>' +
          '<span class="mini-btn mini-btn-primary">+ เปิดจุดขาย POS ใหม่</span>' +
        '</div>' +
        '<div class="mini-card" style="display:flex;flex-direction:column;gap:6px">' +
          '<div class="mini-grid-2">' +
            '<div class="mini-input" data-target="sales-search">ค้นหาเลขบิล SO-, ชื่อลูกค้า, เบอร์โทร หรือ S/N...</div>' +
            '<div class="mini-input" data-target="sales-dates">📅 01/11/2026 ถึง 20/11/2026</div>' +
          '</div>' +
          '<div class="mini-tabs" data-target="sales-tabs">' +
            '<span class="mini-tab active">ทั้งหมด</span><span class="mini-tab">เสร็จสมบูรณ์</span><span class="mini-tab">ยกเลิกแล้ว</span>' +
          '</div>' +
        '</div>' +
        '<div class="mini-card" style="flex:1">' +
          '<table class="mini-table">' +
            '<thead><tr><th>เลขที่บิล</th><th>ลูกค้า</th><th>สินค้า (S/N)</th><th>ยอดสุทธิ</th><th>กำไรจริง</th><th>สถานะ</th><th>จัดการ</th></tr></thead>' +
            '<tbody>' +
              '<tr>' +
                '<td><strong style="color:#0284c7">SO-2026-0042</strong></td>' +
                '<td>คุณวีระ</td><td>Sony A7 IV (4829103)</td><td><strong>฿44,000</strong></td>' +
                '<td><span class="mini-badge b-green">+฿7,500</span></td>' +
                '<td><span class="mini-badge b-green">เสร็จสมบูรณ์</span></td>' +
                '<td><span class="mini-btn" style="padding:2px 6px" data-target="sales-view-btn">ดูรายละเอียด</span></td>' +
              '</tr>' +
            '</tbody>' +
          '</table>' +
        '</div>';
      return appShell('sales', '', body);
    },

    saleDetail: function (state) {
      var s = state || {};
      var modal = s.modal === 'void'
        ? '<div class="mini-modal-overlay">' +
            '<div class="mini-modal">' +
              '<div class="mini-modal-head"><span style="color:#be123c">ยกเลิกรายการขาย (Void Sale)</span><span>&times;</span></div>' +
              '<div class="mini-modal-body">' +
                '<div style="padding:6px;border-radius:6px;background:#fff1f2;color:#9f1239;font-size:9px">การยกเลิกบิลจะคืนสินค้าทุกชิ้นกลับเป็นสถานะ "พร้อมขาย" ทันที</div>' +
                '<div class="mini-field"><span class="mini-label">เหตุผลในการยกเลิกบิล *</span><div class="mini-input" data-target="void-reason">ลูกค้าขอเปลี่ยนรุ่นเป็น A7R V</div></div>' +
              '</div>' +
              '<div class="mini-modal-foot"><span class="mini-btn">ไม่ยกเลิก</span><span class="mini-btn mini-btn-danger" data-target="btn-confirm-void">ยืนยันยกเลิกบิล</span></div>' +
            '</div>' +
          '</div>'
        : '';

      var body =
        '<div class="mini-head-row">' +
          '<div><h1 class="mini-h1">บิลขายสินค้า SO-2026-0042</h1><span class="mini-badge b-green">เสร็จสมบูรณ์</span></div>' +
          '<div style="display:flex;gap:5px">' +
            '<span class="mini-btn" data-target="btn-print-receipt">🖨 พิมพ์ใบเสร็จ / ใบรับประกัน</span>' +
            '<span class="mini-btn mini-btn-danger" data-target="btn-void-sale">✕ ยกเลิกบิลขาย (Void)</span>' +
          '</div>' +
        '</div>' +
        '<div class="mini-grid-2">' +
          '<div class="mini-card">' +
            '<strong>สินค้า: Sony A7 IV</strong><br>' +
            '<span class="mini-sub">S/N: 4829103 • เกรด A • ประกันร้าน 30 วัน</span><br>' +
            '<span class="mini-sub">ชำระผ่าน: PromptPay ฿44,000.00</span>' +
          '</div>' +
          '<div class="mini-card">' +
            '<strong>สรุปยอด &amp; กำไร (สำหรับเจ้าของ)</strong>' +
            '<div class="mini-head-row"><span>ยอดสุทธิ</span><strong>฿44,000.00</strong></div>' +
            '<div class="mini-head-row"><span>ต้นทุนจริง</span><span>฿36,500.00</span></div>' +
            '<div class="mini-head-row"><span>กำไรขั้นต้น</span><strong style="color:#059669">+฿7,500 (17%)</strong></div>' +
          '</div>' +
        '</div>';
      return appShell('sales', '', body, modal);
    },

    inventoryList: function (state) {
      var s = state || {};
      var batchBar = s.selected
        ? '<div class="mini-card" style="background:#f0f9ff;border-color:#7dd3fc;padding:5px 8px">' +
            '<div class="mini-head-row">' +
              '<span><span class="mini-badge b-sky">เลือก 2 รายการ</span> พร้อมพิมพ์ป้ายชุด</span>' +
              '<span class="mini-btn mini-btn-primary" data-target="btn-batch-print">🏷️ พิมพ์ป้ายบาร์โค้ดที่เลือก (2 รายการ)</span>' +
            '</div>' +
          '</div>'
        : '';

      var body =
        '<div class="mini-head-row">' +
          '<div><h1 class="mini-h1">คลังสินค้ากล้อง &amp; เลนส์ (Inventory)</h1><p class="mini-sub">ตรวจสต็อก Serial Number ต้นทุนจริง ราคาขาย และพิมพ์ป้ายบาร์โค้ด</p></div>' +
          '<span class="mini-btn mini-btn-primary" data-target="btn-new-intake">+ รับสินค้าเข้าสต็อก (New Intake)</span>' +
        '</div>' +
        '<div class="mini-card" style="display:flex;flex-direction:column;gap:5px">' +
          '<div class="mini-grid-2">' +
            '<div class="mini-input" data-target="inv-search">ค้นหา SKU, Serial Number, ชื่อรุ่น, ตำหนิ...</div>' +
            '<div class="mini-grid-3" data-target="inv-filters">' +
              '<div class="mini-select"><span>แบรนด์</span><span>&#9662;</span></div>' +
              '<div class="mini-select"><span>หมวดหมู่</span><span>&#9662;</span></div>' +
              '<div class="mini-select"><span>พร้อมขาย</span><span>&#9662;</span></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        batchBar +
        '<div class="mini-card" style="flex:1">' +
          '<table class="mini-table">' +
            '<thead><tr><th><input type="checkbox" ' + (s.selected ? 'checked' : '') + ' data-target="inv-check-all" readonly></th><th>SKU / รุ่นสินค้า</th><th>Serial</th><th>ต้นทุน</th><th>ราคาขาย</th><th>อายุ</th><th>จัดการ</th></tr></thead>' +
            '<tbody>' +
              '<tr>' +
                '<td><input type="checkbox" ' + (s.selected ? 'checked' : '') + ' readonly></td>' +
                '<td><strong>Sony A7 IV</strong><br><span style="color:#64748b">CAM-018</span></td>' +
                '<td>4829103</td><td>฿36,500</td><td><strong>฿45,000</strong></td>' +
                '<td><span class="mini-badge b-green">14 วัน</span></td>' +
                '<td><div style="display:flex;gap:3px"><span class="mini-btn" style="padding:2px 5px" data-target="inv-row-sticker">🏷️</span><span class="mini-btn" style="padding:2px 5px" data-target="inv-row-view">👁</span></div></td>' +
              '</tr>' +
              '<tr>' +
                '<td><input type="checkbox" ' + (s.selected ? 'checked' : '') + ' readonly></td>' +
                '<td><strong>Canon RF 24-70</strong><br><span style="color:#64748b">LNS-009</span></td>' +
                '<td>7720192</td><td>฿42,000</td><td><strong>฿49,900</strong></td>' +
                '<td><span class="mini-badge b-rose">96 วัน</span></td>' +
                '<td><div style="display:flex;gap:3px"><span class="mini-btn" style="padding:2px 5px">🏷️</span><span class="mini-btn" style="padding:2px 5px">👁</span></div></td>' +
              '</tr>' +
            '</tbody>' +
          '</table>' +
        '</div>';
      return appShell('inventory', '', body);
    },

    inventoryForm: function () {
      var body =
        '<div class="mini-head-row"><h1 class="mini-h1">รับสินค้ามือสองเข้าสต็อกโดยตรง (Intake Gear)</h1></div>' +
        '<div class="mini-split-pos">' +
          '<div class="mini-card" style="display:flex;flex-direction:column;gap:6px">' +
            '<div class="mini-field"><span class="mini-label">เลือกรุ่นสินค้ามาสเตอร์ *</span><div class="mini-select" data-target="intake-product"><span>Fujifilm X-T5 (Body)</span><span>&#9662;</span></div></div>' +
            '<div class="mini-grid-2" data-target="intake-serial">' +
              '<div class="mini-field"><span class="mini-label">Serial Number *</span><div class="mini-input">FJ-551902</div></div>' +
              '<div class="mini-field"><span class="mini-label">เกรด &amp; ชัตเตอร์</span><div class="mini-input">เกรด A • 1,800 sc</div></div>' +
            '</div>' +
            '<div style="padding:6px;border:1px dashed #94a3b8;border-radius:7px;background:#f8fafc" data-target="intake-images">' +
              '<strong>แกลเลอรีรูปภาพสินค้า:</strong> คลิกอัปโหลดภาพถ่ายจริง (รูปแรกคือรูปปกหน้าร้าน)' +
            '</div>' +
            '<div class="mini-grid-2" data-target="intake-prices">' +
              '<div class="mini-field"><span class="mini-label">ราคารับซื้อเข้า *</span><div class="mini-input">฿38,000.00</div></div>' +
              '<div class="mini-field"><span class="mini-label">ราคาตั้งขายหน้าร้าน *</span><div class="mini-input">฿46,900.00</div></div>' +
            '</div>' +
          '</div>' +
          '<div class="mini-card" style="display:flex;flex-direction:column;gap:6px">' +
            '<strong>สรุปกำไรคาดการณ์ (Live Preview)</strong>' +
            '<div class="mini-head-row"><span>ต้นทุนสินค้า</span><span>฿38,000</span></div>' +
            '<div class="mini-head-row"><span>ราคาตั้งขาย</span><span>฿46,900</span></div>' +
            '<div class="mini-head-row" style="border-top:1px solid #e2e8f0;padding-top:4px"><span>กำไรคาดการณ์</span><strong style="color:#059669">+฿8,900 (19%)</strong></div>' +
            '<span class="mini-btn mini-btn-primary" style="margin-top:auto;padding:6px" data-target="btn-save-intake">บันทึกรับสินค้าเข้าสต็อก</span>' +
          '</div>' +
        '</div>';
      return appShell('inventory', '', body);
    },

    inventoryDetail: function (state) {
      var s = state || {};
      var tab = s.tab || 'overview';
      var tabContent = '';
      if (tab === 'overview') {
        tabContent =
          '<div class="mini-card" style="display:flex;flex-direction:column;gap:6px">' +
            '<div class="mini-head-row"><strong>อัลบั้มรูปภาพสินค้า (4 รูป)</strong><span class="mini-btn mini-btn-primary" data-target="btn-manage-images">+ จัดการ / เพิ่มรูปภาพ</span></div>' +
            '<div style="display:flex;gap:6px">' +
              '<div style="width:52px;height:44px;border-radius:7px;background:#e0f2fe;border:1px solid #7dd3fc;display:grid;place-items:center;font-weight:700;color:#0369a1">รูปปก</div>' +
              '<div style="width:52px;height:44px;border-radius:7px;background:#f1f5f9;border:1px solid #cbd5e1;display:grid;place-items:center">มุม 2</div>' +
              '<div style="width:52px;height:44px;border-radius:7px;background:#f1f5f9;border:1px solid #cbd5e1;display:grid;place-items:center">มุม 3</div>' +
            '</div>' +
          '</div>';
      } else if (tab === 'costs') {
        tabContent =
          '<div class="mini-card">' +
            '<div class="mini-head-row" style="margin-bottom:6px"><strong>โครงสร้างต้นทุนจริง (Actual Cost)</strong><span>รวม: ฿36,500</span></div>' +
            '<div class="mini-grid-3">' +
              '<div class="mini-kpi"><small>รับซื้อเข้า</small><strong>฿35,000</strong></div>' +
              '<div class="mini-kpi"><small>ซ่อม/อะไหล่</small><strong style="color:#d97706">฿1,000</strong></div>' +
              '<div class="mini-kpi"><small>ล้างเซนเซอร์</small><strong style="color:#0284c7">฿500</strong></div>' +
            '</div>' +
          '</div>';
      } else if (tab === 'pricing') {
        tabContent =
          '<div class="mini-card" style="display:flex;flex-direction:column;gap:6px">' +
            '<div class="mini-head-row"><strong>คำนวณราคาขาย (Target Margin: 18%)</strong><input type="range" min="5" max="40" value="18" style="width:120px" data-target="margin-slider" readonly></div>' +
            '<div class="mini-grid-3">' +
              '<div class="mini-kpi"><small>จุดคุ้มทุน</small><strong>฿36,500</strong></div>' +
              '<div class="mini-kpi" style="border-color:#0284c7;background:#f0f9ff"><small>⭐ ราคาแนะนำ</small><strong>฿44,500</strong></div>' +
              '<div style="display:flex;align-items:center"><span class="mini-btn mini-btn-emerald" style="width:100%" data-target="btn-apply-rec">✓ ปรับใช้ราคานี้ (Apply)</span></div>' +
            '</div>' +
          '</div>';
      } else {
        tabContent =
          '<div class="mini-card" data-target="timeline-list">' +
            '<strong>ประวัติการเคลื่อนไหวสต็อก (Stock Timeline)</strong>' +
            '<div style="margin-top:5px;display:flex;flex-direction:column;gap:4px;font-size:9px">' +
              '<div>• <strong>ปรับราคาขาย:</strong> 45,000 &rarr; 44,500 บาท (โดย คุณสมชาย)</div>' +
              '<div>• <strong>เพิ่มต้นทุน:</strong> +500 บาท ค่าล้างเซนเซอร์</div>' +
              '<div>• <strong>รับเข้าสต็อก:</strong> จากใบรับซื้อ PO-2026-0018</div>' +
            '</div>' +
          '</div>';
      }

      var modal = '';
      if (s.modal === 'images') {
        modal =
          '<div class="mini-modal-overlay"><div class="mini-modal">' +
            '<div class="mini-modal-head"><span>จัดการรูปภาพสินค้า</span><span>&times;</span></div>' +
            '<div class="mini-modal-body"><div style="padding:14px;border:1px dashed #38bdf8;border-radius:8px;text-align:center;background:#f0f9ff">ลากวางรูปภาพ หรือกดเลือกไฟล์ (รูปแรกเป็นรูปปก)</div></div>' +
            '<div class="mini-modal-foot"><span class="mini-btn">ยกเลิก</span><span class="mini-btn mini-btn-primary" data-target="btn-save-images">บันทึกรูปภาพ</span></div>' +
          '</div></div>';
      } else if (s.modal === 'status') {
        modal =
          '<div class="mini-modal-overlay"><div class="mini-modal">' +
            '<div class="mini-modal-head"><span>เปลี่ยนสถานะสินค้า</span><span>&times;</span></div>' +
            '<div class="mini-modal-body">' +
              '<div class="mini-field"><span class="mini-label">สถานะใหม่ *</span><div class="mini-select" data-target="status-select"><span>จองแล้ว (Reserved)</span><span>&#9662;</span></div></div>' +
              '<div class="mini-field"><span class="mini-label">เหตุผล / เลขใบจอง</span><div class="mini-input">ลูกค้ามัดจำ 2,000 บาท</div></div>' +
            '</div>' +
            '<div class="mini-modal-foot"><span class="mini-btn">ยกเลิก</span><span class="mini-btn mini-btn-primary" data-target="btn-confirm-status">ยืนยันเปลี่ยนสถานะ</span></div>' +
          '</div></div>';
      } else if (s.modal === 'cost') {
        modal =
          '<div class="mini-modal-overlay"><div class="mini-modal">' +
            '<div class="mini-modal-head"><span>บันทึกต้นทุนเพิ่มเติม</span><span>&times;</span></div>' +
            '<div class="mini-modal-body">' +
              '<div class="mini-field"><span class="mini-label">ประเภทค่าใช้จ่าย *</span><div class="mini-select" data-target="cost-type"><span>ค่าล้างทำความสะอาด / เซนเซอร์</span><span>&#9662;</span></div></div>' +
              '<div class="mini-field"><span class="mini-label">จำนวนเงิน (บาท) *</span><div class="mini-input">฿500.00</div></div>' +
              '<div style="display:flex;gap:4px;flex-wrap:wrap"><span class="mini-badge b-sky" data-target="cost-quick-chip">ค่าล้างเซนเซอร์</span><span class="mini-badge b-slate">เปลี่ยนยางกริป</span></div>' +
            '</div>' +
            '<div class="mini-modal-foot"><span class="mini-btn">ยกเลิก</span><span class="mini-btn mini-btn-primary" data-target="btn-save-cost">บันทึกต้นทุน</span></div>' +
          '</div></div>';
      } else if (s.modal === 'price') {
        modal =
          '<div class="mini-modal-overlay"><div class="mini-modal">' +
            '<div class="mini-modal-head"><span>ปรับราคาขายสินค้า</span><span>&times;</span></div>' +
            '<div class="mini-modal-body">' +
              '<div class="mini-field"><span class="mini-label">ราคาขายใหม่ (บาท) *</span><div class="mini-input" data-target="price-input">฿44,500.00</div></div>' +
              '<div class="mini-field"><span class="mini-label">เหตุผล *</span><div class="mini-input">ปรับตามราคาแนะนำมาร์จิ้น 18%</div></div>' +
            '</div>' +
            '<div class="mini-modal-foot"><span class="mini-btn">ยกเลิก</span><span class="mini-btn mini-btn-primary" data-target="btn-confirm-price">ยืนยันปรับราคา</span></div>' +
          '</div></div>';
      }

      var body =
        '<div class="mini-head-row">' +
          '<div><h1 class="mini-h1">Sony A7 IV [CAM-018]</h1><span class="mini-sub">S/N: 4829103 • เกรด A • ต้นทุนจริง ฿36,500 • ขาย ฿45,000</span></div>' +
          '<div style="display:flex;gap:4px;flex-wrap:wrap">' +
            '<span class="mini-btn" data-target="btn-print-sticker">🏷️ พิมพ์ป้าย</span>' +
            '<span class="mini-btn" data-target="btn-change-status">เปลี่ยนสถานะ</span>' +
            '<span class="mini-btn" data-target="btn-add-cost">+ ต้นทุนเพิ่ม</span>' +
            '<span class="mini-btn mini-btn-primary" data-target="btn-update-price">฿ ปรับราคาขาย</span>' +
          '</div>' +
        '</div>' +
        '<div class="mini-tabs">' +
          '<span class="mini-tab ' + (tab === 'overview' ? 'active' : '') + '" data-target="tab-overview">📋 ข้อมูลสินค้า &amp; รูปภาพ</span>' +
          '<span class="mini-tab ' + (tab === 'costs' ? 'active' : '') + '" data-target="tab-costs">💰 แจกแจงต้นทุนจริง</span>' +
          '<span class="mini-tab ' + (tab === 'pricing' ? 'active' : '') + '" data-target="tab-pricing">💡 คำนวณราคาขาย</span>' +
          '<span class="mini-tab ' + (tab === 'timeline' ? 'active' : '') + '" data-target="tab-timeline">⏱️ ประวัติสต็อก</span>' +
        '</div>' +
        tabContent;
      return appShell('inventory', '', body, modal);
    },

    stickerModal: function (state) {
      var s = state || {};
      var tab = s.tab || 'layout';
      var modal =
        '<div class="mini-modal-overlay">' +
          '<div class="mini-modal mini-modal-lg">' +
            '<div class="mini-modal-head"><span>ออกแบบและพิมพ์ป้ายบาร์โค้ด</span><span>&times;</span></div>' +
            '<div class="mini-modal-body">' +
              '<div class="mini-tabs">' +
                '<span class="mini-tab ' + (tab === 'layout' ? 'active' : '') + '">ขนาด &amp; คอลัมน์</span>' +
                '<span class="mini-tab ' + (tab === 'content' ? 'active' : '') + '" data-target="tab-content">ข้อมูลบนป้าย</span>' +
                '<span class="mini-tab ' + (tab === 'codes' ? 'active' : '') + '" data-target="tab-codes">บาร์โค้ด &amp; QR</span>' +
              '</div>' +
              '<div class="mini-grid-2">' +
                '<div style="display:flex;flex-direction:column;gap:5px">' +
                  '<div class="mini-grid-2">' +
                    '<span class="mini-btn">1 คอลัมน์ (ม้วน)</span>' +
                    '<span class="mini-btn mini-btn-soft" data-target="preset-2col">2 คอลัมน์ (คู่ 35x25)</span>' +
                  '</div>' +
                  '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:7px;padding:6px;font-size:8.8px">' +
                    '✓ แสดงชื่อรุ่น &amp; เกรด &amp; ราคา<br>✓ บาร์โค้ด + QR Code (Serial Number)' +
                  '</div>' +
                  '<div class="mini-head-row"><span>จำนวนพิมพ์/รายการ:</span><span class="mini-input" style="width:48px;justify-content:center" data-target="copies-input">1</span></div>' +
                '</div>' +
                '<div style="background:#e2e8f0;border-radius:8px;padding:8px;display:flex;justify-content:center;align-items:center">' +
                  '<div style="width:170px;background:#fff;border:1px solid #94a3b8;border-radius:5px;padding:6px;box-shadow:0 2px 6px rgba(0,0,0,0.08)" data-target="preview-canvas">' +
                    '<div style="display:flex;justify-content:space-between;font-size:7.5px;font-weight:700"><span>ABC Camera</span><span class="mini-badge b-sky">เกรด A</span></div>' +
                    '<div style="font-size:8.5px;font-weight:800;margin-top:2px">Sony A7 IV · ฿45,000</div>' +
                    '<div style="display:flex;align-items:center;gap:4px;margin-top:3px">' +
                      '<div style="flex:1">' + sampleBarcodeSvg() + '<div style="text-align:center;font-size:7px">4829103</div></div>' +
                      sampleQrSvg() +
                    '</div>' +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="mini-modal-foot">' +
              '<span class="mini-btn">ยกเลิก</span>' +
              '<span class="mini-btn mini-btn-primary" data-target="btn-print-now">🖨 สั่งพิมพ์ (2 ดวง)</span>' +
            '</div>' +
          '</div>' +
        '</div>';
      return appShell('inventory', '', '<h1 class="mini-h1">คลังสินค้า</h1>', modal);
    },

    serialTrace: function (state) {
      var s = state || {};
      var result = s.searched
        ? '<div class="mini-grid-3" data-target="trace-journey">' +
            '<div class="mini-card"><span class="mini-badge b-amber">1. รับซื้อเข้า</span><br><strong>จาก: คุณสมปอง</strong><br><span class="mini-sub">PO-2026-0018 • ฿35,000</span></div>' +
            '<div class="mini-card"><span class="mini-badge b-sky">2. ต้นทุนจริง</span><br><strong>รวม ฿36,500</strong><br><span class="mini-sub">ล้างเซนเซอร์ +฿500</span></div>' +
            '<div class="mini-card"><span class="mini-badge b-green">3. ขาย &amp; กำไร</span><br><strong>ขายให้: คุณวีระ</strong><br><span class="mini-sub">กำไรสุทธิ +฿7,500</span></div>' +
          '</div>' +
          '<div class="mini-card" data-target="trace-timeline">' +
            '<strong>ประวัติการเคลื่อนไหวสต็อกของเครื่องนี้</strong>' +
            '<div style="font-size:9px;color:#475569;margin-top:3px">รับเข้าจาก PO-2026-0018 &rarr; เพิ่มต้นทุนค่าล้าง &rarr; ขายออกบิล SO-2026-0042</div>' +
          '</div>'
        : '';

      var body =
        '<div><h1 class="mini-h1">ตรวจสอบประวัติสินค้า (Serial Trace)</h1><p class="mini-sub">สืบย้อนที่มาตั้งแต่รับซื้อ ต้นทุน จนถึงลูกค้าที่ซื้อและกำไรสุทธิ</p></div>' +
        '<div class="mini-card">' +
          '<div class="mini-head-row">' +
            '<div class="mini-input" style="flex:1" data-target="trace-input">4829103</div>' +
            '<span class="mini-btn mini-btn-primary" data-target="btn-trace-search">🔍 สืบค้นประวัติสินค้า</span>' +
          '</div>' +
        '</div>' +
        result;
      return appShell('trace', '', body);
    },

    customers: function (state) {
      var s = state || {};
      var modal = s.modal === 'create'
        ? '<div class="mini-modal-overlay"><div class="mini-modal">' +
            '<div class="mini-modal-head"><span>เพิ่มข้อมูลลูกค้า / ผู้ขายสินค้าเข้า</span><span>&times;</span></div>' +
            '<div class="mini-modal-body">' +
              '<div class="mini-grid-2" data-target="cust-name-phone">' +
                '<div class="mini-field"><span class="mini-label">ชื่อ - นามสกุล *</span><div class="mini-input">คุณสมชาย กล้องดี</div></div>' +
                '<div class="mini-field"><span class="mini-label">เบอร์โทร &amp; ประเภท *</span><div class="mini-input">081-234-5678 (บุคคล)</div></div>' +
              '</div>' +
              '<div class="mini-grid-2" data-target="cust-id-bank">' +
                '<div class="mini-field"><span class="mini-label">เลขบัตรประชาชน</span><div class="mini-input">1100200300400</div></div>' +
                '<div class="mini-field"><span class="mini-label">บัญชีรับเงินโอน</span><div class="mini-input">กสิกรไทย 123-4-56789-0</div></div>' +
              '</div>' +
            '</div>' +
            '<div class="mini-modal-foot"><span class="mini-btn">ยกเลิก</span><span class="mini-btn mini-btn-primary" data-target="btn-save-customer">บันทึกข้อมูลลูกค้า</span></div>' +
          '</div></div>'
        : '';

      var body =
        '<div class="mini-head-row">' +
          '<div><h1 class="mini-h1">สมุดรายชื่อลูกค้า &amp; ผู้ขายสินค้า</h1><p class="mini-sub">เก็บบัตรประชาชนสำหรับสัญญาซื้อขายและบัญชีโอนค่ารับซื้อ</p></div>' +
          '<span class="mini-btn mini-btn-primary" data-target="btn-add-customer">+ เพิ่มรายชื่อลูกค้าใหม่</span>' +
        '</div>' +
        '<div class="mini-card"><div class="mini-input" data-target="cust-search">🔍 ค้นหาชื่อ, เบอร์โทร, เลขบัตรประชาชน...</div></div>' +
        '<div class="mini-card" style="flex:1">' +
          '<table class="mini-table">' +
            '<thead><tr><th>ชื่อ - สกุล</th><th>เบอร์โทร</th><th>บัญชีโอนเงิน</th><th>เคยขายเข้า</th></tr></thead>' +
            '<tbody>' +
              '<tr><td><strong>คุณสมปอง กล้องสวย</strong></td><td>081-555-9988</td><td>กสิกรไทย 123-4-56789-0</td><td><span class="mini-badge b-sky">3 ชิ้น</span></td></tr>' +
              '<tr><td><strong>คุณวีระ ถ่ายภาพ</strong></td><td>089-123-4567</td><td>-</td><td><span class="mini-badge b-slate">ลูกค้าซื้อ</span></td></tr>' +
            '</tbody>' +
          '</table>' +
        '</div>';
      return appShell('customers', '', body, modal);
    },

    masterData: function (state) {
      var s = state || {};
      var tab = s.tab || 'products';
      var addLabels = {
        brands: '+ เพิ่มแบรนด์สินค้า',
        categories: '+ เพิ่มหมวดหมู่สินค้า',
        products: '+ เพิ่มรุ่นสินค้ามาสเตอร์',
        grades: '+ เพิ่มเกรดสภาพ',
        customers: '+ เพิ่มข้อมูลลูกค้า'
      };
      var modal = '';
      if (s.modal === 'form') {
        modal =
          '<div class="mini-modal-overlay"><div class="mini-modal">' +
            '<div class="mini-modal-head"><span>กรอกข้อมูลมาสเตอร์</span><span>&times;</span></div>' +
            '<div class="mini-modal-body" data-target="md-form-fields">' +
              '<div class="mini-grid-2">' +
                '<div class="mini-field"><span class="mini-label">ชื่อ / รหัสสินค้า *</span><div class="mini-input">Sony A7 IV (SONY-A7M4)</div></div>' +
                '<div class="mini-field"><span class="mini-label">ราคาขายตั้งต้น / ลำดับ</span><div class="mini-input">฿45,000.00</div></div>' +
              '</div>' +
              '<div class="mini-field"><span class="mini-label">สถานะ</span><div class="mini-input">☑ เปิดใช้งานรุ่นสินค้านี้ในระบบ</div></div>' +
            '</div>' +
            '<div class="mini-modal-foot"><span class="mini-btn">ยกเลิก</span><span class="mini-btn mini-btn-primary" data-target="md-btn-save">บันทึกข้อมูล</span></div>' +
          '</div></div>';
      } else if (s.modal === 'delete') {
        modal =
          '<div class="mini-modal-overlay"><div class="mini-modal">' +
            '<div class="mini-modal-head"><span style="color:#be123c">ยืนยันการลบข้อมูล</span><span>&times;</span></div>' +
            '<div class="mini-modal-body">ต้องการลบรายการที่เลือกออกจากระบบใช่หรือไม่?</div>' +
            '<div class="mini-modal-foot"><span class="mini-btn">ยกเลิก</span><span class="mini-btn mini-btn-danger" data-target="md-btn-confirm-del">ยืนยันลบ</span></div>' +
          '</div></div>';
      }

      var body =
        '<div class="mini-head-row">' +
          '<div><h1 class="mini-h1">จัดการข้อมูลมาสเตอร์ (Master Data)</h1><p class="mini-sub">ตั้งค่าแบรนด์ หมวดหมู่ รุ่นสินค้า เกรดสภาพ และทะเบียนลูกค้า</p></div>' +
          '<span class="mini-btn mini-btn-primary" data-target="md-btn-add">' + (addLabels[tab] || addLabels.products) + '</span>' +
        '</div>' +
        '<div class="mini-tabs">' +
          '<span class="mini-tab ' + (tab === 'products' ? 'active' : '') + '" data-target="md-tab-products">รุ่นสินค้า</span>' +
          '<span class="mini-tab ' + (tab === 'brands' ? 'active' : '') + '" data-target="md-tab-brands">แบรนด์สินค้า</span>' +
          '<span class="mini-tab ' + (tab === 'categories' ? 'active' : '') + '" data-target="md-tab-categories">หมวดหมู่</span>' +
          '<span class="mini-tab ' + (tab === 'grades' ? 'active' : '') + '" data-target="md-tab-grades">เกรดสภาพ</span>' +
          '<span class="mini-tab ' + (tab === 'customers' ? 'active' : '') + '" data-target="md-tab-customers">ลูกค้า &amp; ผู้ขาย</span>' +
        '</div>' +
        '<div class="mini-card"><div class="mini-input" data-target="md-search">🔍 พิมพ์ค้นหาตามชื่อ หรือรหัส...</div></div>' +
        '<div class="mini-card" style="flex:1">' +
          '<table class="mini-table">' +
            '<thead><tr><th>รายการ</th><th>หมวด / รหัส</th><th>สถานะ</th><th>จัดการ</th></tr></thead>' +
            '<tbody>' +
              '<tr>' +
                '<td><strong>Sony A7 IV (Body)</strong></td><td>SONY-A7M4 • ฿45,000</td>' +
                '<td><span class="mini-badge b-sky">เปิดใช้งาน</span></td>' +
                '<td><div style="display:flex;gap:4px"><span class="mini-btn" style="padding:2px 6px" data-target="md-btn-edit">✎ แก้ไข</span><span class="mini-btn" style="padding:2px 6px;color:#e11d48" data-target="md-btn-delete">🗑 ลบ</span></div></td>' +
              '</tr>' +
            '</tbody>' +
          '</table>' +
        '</div>';
      return appShell('master-data', '', body, modal);
    },

    reports: function (state) {
      var s = state || {};
      var tab = s.tab || 'sales';
      var tabContent = '';
      if (tab === 'sales') {
        tabContent =
          '<div class="mini-card">' +
            '<div class="mini-head-row" style="flex-wrap:wrap">' +
              '<div style="display:flex;gap:4px"><span class="mini-btn">วันนี้</span><span class="mini-btn">7 วัน</span><span class="mini-btn mini-btn-primary" data-target="rep-period-month">เดือนนี้</span></div>' +
              '<div style="display:flex;gap:4px;align-items:center">' +
                '<span class="mini-input" data-target="rep-dates">01/11/2026 - 20/11/2026</span>' +
                '<span class="mini-btn mini-btn-emerald" data-target="rep-export-csv">⬇ ส่งออก CSV</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="mini-grid-4" data-target="rep-kpis">' +
            '<div class="mini-kpi"><small>ยอดขายสุทธิรวม</small><strong>฿345,000</strong></div>' +
            '<div class="mini-kpi"><small>กำไรขั้นต้น</small><strong style="color:#059669">฿62,400</strong></div>' +
            '<div class="mini-kpi"><small>ต้นทุนจริงรวม</small><strong>฿282,600</strong></div>' +
            '<div class="mini-kpi"><small>จำนวนบิลขาย</small><strong style="color:#0284c7">14 บิล</strong></div>' +
          '</div>';
      } else {
        tabContent =
          '<div class="mini-card" style="background:#fff1f2;border-color:#fda4af" data-target="rep-dead-alert">' +
            '<div class="mini-head-row">' +
              '<div><strong style="color:#be1239">แจ้งเตือนเงินจมค้างสต็อก (&gt; 90 วัน): ฿38,000</strong><br><span class="mini-sub">ควรพิจารณาปรับลดราคาตามคำแนะนำ</span></div>' +
              '<span class="mini-btn mini-btn-danger" data-target="rep-export-aging">⬇ ส่งออก Aging CSV</span>' +
            '</div>' +
          '</div>' +
          '<div class="mini-card" style="flex:1">' +
            '<div class="mini-head-row" style="margin-bottom:5px">' +
              '<strong>ตารางอายุสต็อก</strong>' +
              '<div style="display:flex;gap:4px"><span class="mini-tab">ทั้งหมด</span><span class="mini-tab">ค้าง &gt;60 วัน</span><span class="mini-tab active" data-target="rep-filter-over90">เงินจม &gt;90 วัน</span></div>' +
            '</div>' +
            '<table class="mini-table">' +
              '<thead><tr><th>สินค้า</th><th>อายุ</th><th>ราคาปัจจุบัน</th><th>ราคาแนะนำ</th><th>จัดการ</th></tr></thead>' +
              '<tbody><tr><td>Canon RF 24-70</td><td><span class="mini-badge b-rose">96 วัน</span></td><td>฿49,900</td><td><strong style="color:#d97706">฿44,900</strong></td><td><span class="mini-btn mini-btn-soft" data-target="rep-btn-reprice">ปรับราคา</span></td></tr></tbody>' +
            '</table>' +
          '</div>';
      }

      var body =
        '<div class="mini-head-row">' +
          '<h1 class="mini-h1">รายงานวิเคราะห์ยอดขาย &amp; อายุสต็อก</h1>' +
          '<div class="mini-tabs" style="border:0;padding:0">' +
            '<span class="mini-tab ' + (tab === 'sales' ? 'active' : '') + '" data-target="rep-tab-sales">ยอดขาย &amp; ผลกำไร</span>' +
            '<span class="mini-tab ' + (tab === 'aging' ? 'active' : '') + '" data-target="rep-tab-aging">อายุสต็อก &amp; เงินจม (Aging)</span>' +
          '</div>' +
        '</div>' +
        tabContent;
      return appShell('reports', '', body);
    },

    settings: function (state) {
      var s = state || {};
      var tab = s.tab || 'profile';
      var tabContent = '';
      if (tab === 'profile') {
        tabContent =
          '<div class="mini-card-sky">' +
            '<div class="mini-head-row">' +
              '<div><strong>หน้าร้านออนไลน์สำหรับลูกค้า</strong><br><span class="mini-sub">https://mue2muedee.com/shop/ABC</span></div>' +
              '<div style="display:flex;gap:4px">' +
                '<span class="mini-btn" data-target="set-copy-link">📋 คัดลอกลิงก์</span>' +
                '<span class="mini-btn mini-btn-primary" data-target="set-open-shop">↗ เปิดดูหน้าร้าน</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="mini-card" style="display:flex;flex-direction:column;gap:6px">' +
            '<div class="mini-grid-2" data-target="set-social-fields">' +
              '<div class="mini-field"><span class="mini-label">LINE ID ร้านค้า</span><div class="mini-input">@abccamera</div></div>' +
              '<div class="mini-field"><span class="mini-label">Facebook เพจ &amp; เลขผู้เสียภาษี</span><div class="mini-input">fb.com/abccamera • 010556...</div></div>' +
            '</div>' +
            '<div style="display:flex;justify-content:flex-end">' +
              '<span class="mini-btn mini-btn-primary" data-target="set-btn-save">💾 บันทึกการเปลี่ยนแปลง</span>' +
            '</div>' +
          '</div>';
      } else {
        tabContent =
          '<div class="mini-card">' +
            '<div class="mini-head-row" style="margin-bottom:5px">' +
              '<strong>รายชื่อทีมงานในร้าน</strong>' +
              '<span class="mini-btn mini-btn-primary" data-target="set-btn-add-user">+ เพิ่มพนักงาน</span>' +
            '</div>' +
            '<table class="mini-table">' +
              '<thead><tr><th>ชื่อผู้ใช้</th><th>ระดับสิทธิ์</th><th>สถานะ</th><th>จัดการ</th></tr></thead>' +
              '<tbody>' +
                '<tr><td>สมชาย เจ้าของร้าน</td><td><span class="mini-badge b-amber">Owner</span></td><td><span class="mini-badge b-green">ACTIVE</span></td><td>-</td></tr>' +
                '<tr><td>นุช พนักงานหน้าร้าน</td><td><span class="mini-badge b-slate">Staff</span></td><td><span class="mini-badge b-green">ACTIVE</span></td><td><span class="mini-btn" data-target="set-btn-edit-role">⚙ จัดการสิทธิ์</span></td></tr>' +
              '</tbody>' +
            '</table>' +
          '</div>' +
          '<div class="mini-grid-3" data-target="role-matrix">' +
            '<div class="mini-card"><strong style="color:#b45309">Owner (เจ้าของ)</strong><br><span class="mini-sub">สิทธิ์เต็ม 100% เห็นต้นทุนและจัดการทีม</span></div>' +
            '<div class="mini-card"><strong style="color:#0369a1">Admin (ผู้จัดการ)</strong><br><span class="mini-sub">ดูแลคลัง รับซื้อ-ขาย ดูรายงาน</span></div>' +
            '<div class="mini-card"><strong>Staff (พนักงาน)</strong><br><span class="mini-sub">ขาย POS &amp; รับซื้อ (ซ่อนต้นทุน/กำไร)</span></div>' +
          '</div>';
      }

      var modal = '';
      if (s.modal === 'addUser') {
        modal =
          '<div class="mini-modal-overlay"><div class="mini-modal">' +
            '<div class="mini-modal-head"><span>เพิ่มผู้ใช้งานเข้าร้านค้า</span><span>&times;</span></div>' +
            '<div class="mini-modal-body" data-target="add-user-fields">' +
              '<div class="mini-field"><span class="mini-label">อีเมล &amp; ชื่อ-นามสกุล *</span><div class="mini-input">staff2@abccamera.com • น้องมิน</div></div>' +
              '<div class="mini-grid-2"><div class="mini-field"><span class="mini-label">รหัสผ่านชั่วคราว *</span><div class="mini-input">••••••</div></div><div class="mini-field"><span class="mini-label">ระดับสิทธิ์ *</span><div class="mini-select"><span>Staff (ซ่อนต้นทุน)</span><span>&#9662;</span></div></div></div>' +
            '</div>' +
            '<div class="mini-modal-foot"><span class="mini-btn">ยกเลิก</span><span class="mini-btn mini-btn-primary" data-target="add-user-save">บันทึก</span></div>' +
          '</div></div>';
      } else if (s.modal === 'editRole') {
        modal =
          '<div class="mini-modal-overlay"><div class="mini-modal">' +
            '<div class="mini-modal-head"><span>จัดการสิทธิ์และสถานะทีมงาน</span><span>&times;</span></div>' +
            '<div class="mini-modal-body" data-target="edit-role-fields">' +
              '<div class="mini-field"><span class="mini-label">ระดับสิทธิ์ (Role)</span><div class="mini-select"><span>Admin (ผู้จัดการร้าน)</span><span>&#9662;</span></div></div>' +
              '<div class="mini-input">☑ เปิดใช้งานบัญชีผู้ใช้ในร้านนี้ (Active)</div>' +
            '</div>' +
            '<div class="mini-modal-foot"><span class="mini-btn">ยกเลิก</span><span class="mini-btn mini-btn-primary" data-target="edit-role-save">บันทึกการเปลี่ยนแปลง</span></div>' +
          '</div></div>';
      }

      var body =
        '<h1 class="mini-h1">ตั้งค่าร้านค้า &amp; จัดการผู้ใช้งาน</h1>' +
        '<div class="mini-tabs">' +
          '<span class="mini-tab ' + (tab === 'profile' ? 'active' : '') + '" data-target="set-tab-profile">ข้อมูลร้านค้า (Store Profile)</span>' +
          '<span class="mini-tab ' + (tab === 'users' ? 'active' : '') + '" data-target="set-tab-users">ทีมงาน &amp; สิทธิ์ผู้ใช้ (Team &amp; Roles)</span>' +
        '</div>' +
        tabContent;
      return appShell('settings', '', body, modal);
    },

    storefront: function (state) {
      var s = state || {};
      var modal = '';
      if (s.modal === 'detail') {
        modal =
          '<div class="mini-modal-overlay"><div class="mini-modal">' +
            '<div class="mini-modal-head"><span>เกรด A • Sony Mirrorless</span><span>&times;</span></div>' +
            '<div class="mini-modal-body">' +
              '<strong>Sony A7 IV (Body) · ฿45,000</strong>' +
              '<div class="mini-sub">ชัตเตอร์ 4,200 ครั้ง • อุปกรณ์: กล่อง, แบตแท้, สายคล้อง • ไม่แสดงต้นทุนร้าน</div>' +
              '<span class="mini-btn mini-btn-emerald" style="padding:6px" data-target="shop-btn-inquire">💬 สนใจสินค้านี้ / ทักคุยกับร้านค้า</span>' +
            '</div>' +
          '</div></div>';
      } else if (s.modal === 'inquire') {
        modal =
          '<div class="mini-modal-overlay"><div class="mini-modal">' +
            '<div class="mini-modal-head"><span>ติดต่อสอบถามร้านค้า</span><span>&times;</span></div>' +
            '<div class="mini-modal-body">' +
              '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:7px;padding:6px;font-size:9px">สนใจสินค้า: Sony A7 IV [CAM-018] ราคา ฿45,000</div>' +
              '<span class="mini-btn" data-target="shop-copy-msg">📋 คัดลอกข้อความทักสอบถาม</span>' +
              '<div class="mini-head-row" style="background:#ecfdf5;border:1px solid #a7f3d0;padding:6px;border-radius:7px">' +
                '<span>LINE ID: <strong>@abccamera</strong></span>' +
                '<span class="mini-btn mini-btn-emerald" data-target="shop-open-line">เปิด LINE</span>' +
              '</div>' +
            '</div>' +
          '</div></div>';
      }

      return (
        '<div class="storefront-frame">' +
          '<header style="background:#fff;border-bottom:1px solid #e2e8f0;padding:8px 12px;display:flex;justify-content:space-between;align-items:center">' +
            '<div><strong style="font-size:11.5px">ABC Camera</strong> <span class="mini-badge b-green">หน้าร้านออนไลน์</span></div>' +
            '<span class="mini-btn mini-btn-dark">💬 ติดต่อร้านค้า</span>' +
          '</header>' +
          '<div style="padding:10px 12px;display:flex;flex-direction:column;gap:8px;flex:1">' +
            '<div class="mini-card" style="display:flex;gap:6px;align-items:center">' +
              '<div class="mini-input" style="flex:1" data-target="shop-search">🔍 ค้นหารุ่นกล้อง เลนส์ หรือแบรนด์...</div>' +
              '<div class="mini-select" data-target="shop-filters"><span>ทุกแบรนด์ / เกรด</span><span>&#9662;</span></div>' +
            '</div>' +
            '<div class="mini-grid-3">' +
              '<div class="mini-card">' +
                '<span class="mini-badge b-sky">เกรด A</span>' +
                '<div style="height:48px;background:#e0f2fe;border-radius:6px;margin:4px 0;display:grid;place-items:center;font-weight:700;color:#0369a1">📷 Sony A7 IV</div>' +
                '<strong style="color:#0369a1;font-size:11px">฿45,000</strong>' +
                '<div style="display:flex;gap:4px;margin-top:5px">' +
                  '<span class="mini-btn" style="flex:1" data-target="shop-card-detail">👁 ดูรายละเอียด</span>' +
                  '<span class="mini-btn mini-btn-dark">ทักถาม</span>' +
                '</div>' +
              '</div>' +
              '<div class="mini-card">' +
                '<span class="mini-badge b-sky">เกรด A</span>' +
                '<div style="height:48px;background:#f1f5f9;border-radius:6px;margin:4px 0;display:grid;place-items:center;color:#475569">📷 Canon R6 II</div>' +
                '<strong style="color:#0369a1;font-size:11px">฿52,000</strong>' +
                '<div style="display:flex;gap:4px;margin-top:5px"><span class="mini-btn" style="flex:1">👁 ดูรายละเอียด</span><span class="mini-btn mini-btn-dark">ทักถาม</span></div>' +
              '</div>' +
              '<div class="mini-card">' +
                '<span class="mini-badge b-green">เกรด S</span>' +
                '<div style="height:48px;background:#f1f5f9;border-radius:6px;margin:4px 0;display:grid;place-items:center;color:#475569">🔭 24-70 GM</div>' +
                '<strong style="color:#0369a1;font-size:11px">฿49,900</strong>' +
                '<div style="display:flex;gap:4px;margin-top:5px"><span class="mini-btn" style="flex:1">👁 ดูรายละเอียด</span><span class="mini-btn mini-btn-dark">ทักถาม</span></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          modal +
        '</div>'
      );
    }
  };
})();
