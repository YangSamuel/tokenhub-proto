/* ============================================================
 * 企业菜单账户态引导 · 用户端全站侧栏共享脚本
 * V2026.4.162：企业菜单灰显引导
 * V2026.4.163：新增 dept_admin（部门管理员）账户态
 * 账号态：localStorage['ysue_acct_state'] = ent | dept_admin | staff | personal | unverified
 * 开关：  localStorage['ysue_ent_menu_visible'] = '0'(隐藏) | 其他/缺省(展示)
 * 口径：ent=正常；dept_admin=企业管理分区仅保留 员工管理+用量分析（V2026.4.163）；
 *       staff=整区隐藏；personal/unverified=标题可点+5项灰显（受开关控制）
 * ============================================================ */
(function () {
  var STATE_KEY = 'ysue_acct_state';
  var SHOW_KEY = 'ysue_ent_menu_visible';

  function getState() {
    return localStorage.getItem(STATE_KEY) || 'ent';
  }
  function showToggleOn() {
    return localStorage.getItem(SHOW_KEY) !== '0';
  }
  function dispatchChanged() {
    document.dispatchEvent(new CustomEvent('ysue-acct-state-changed'));
  }

  /* ---------- 功能说明文案（逐项差异化，V2026.4.162 Q5） ---------- */
  var MENU_DESC = {
    'employees.html': {
      icon: '👥', name: '员工管理',
      desc: '企业成员、部门与加入审核统一管理，支持按成员绑定 KEY、分配额度与资源配置，是企业管理员的核心工作台。'
    },
    'audit.html': {
      icon: '🛡️', name: '审计日志',
      desc: '企业成员的操作与 API 调用行为全量留痕，支持按成员、时间、动作类型检索追溯，满足企业安全合规与事后审计要求。'
    },
    'analytics.html': {
      icon: '📊', name: '用量分析',
      desc: '按部门 / 成员 / 模型多维分析企业算力消耗与调用趋势，消费排行、预算水位一目了然，帮助管理者看清每一分投入。'
    },
    'budget.html': {
      icon: '🎯', name: '预算管理',
      desc: '为部门与项目设置预算额度与水位告警，接近上限自动提醒，超限可控可管，防止算力成本失控。'
    },
    'insights.html': {
      icon: '🔮', name: '算力管家',
      desc: '基于企业用量数据的 AI 洞察助手，自动识别沉默成员与消费突增，智能给出成本优化与资源调度建议。'
    }
  };
  var CAP_ORDER = ['employees.html', 'audit.html', 'analytics.html', 'budget.html', 'insights.html'];

  /* ---------- 样式注入 ---------- */
  function ensureStyles() {
    if (document.getElementById('emg-style')) return;
    var st = document.createElement('style');
    st.id = 'emg-style';
    st.textContent =
      '.emg-title-btn{cursor:pointer;display:flex;align-items:center;justify-content:space-between;border-radius:6px;padding:2px 8px;margin:0 -8px 6px;transition:color .15s,background .15s;}' +
      '.emg-title-btn:hover{color:#2563eb;background:rgba(37,99,235,.06);}' +
      '.emg-title-btn::after{content:"未认证 🔒";font-size:10px;opacity:.55;white-space:nowrap;}' +
      '.emg-item-locked{opacity:.48;filter:grayscale(.55);}' +
      '.emg-item-locked:hover{background:rgba(37,99,235,.06)!important;}' +
      '.emg-overlay{position:fixed;inset:0;background:rgba(15,23,42,.48);backdrop-filter:blur(2px);z-index:9999;display:none;align-items:center;justify-content:center;padding:24px;}' +
      '.emg-overlay.show{display:flex;}' +
      '.emg-card{background:#fff;border-radius:14px;max-width:540px;width:100%;max-height:84vh;overflow-y:auto;box-shadow:0 20px 60px rgba(15,23,42,.28);padding:24px 26px;font-family:inherit;}' +
      '.emg-card h3{margin:0 0 6px;font-size:16.5px;color:#111827;display:flex;align-items:center;gap:8px;}' +
      '.emg-sub{font-size:12px;color:#6b7280;line-height:1.8;margin:0 0 14px;}' +
      '.emg-desc{font-size:13px;color:#374151;line-height:1.9;background:#f8fafc;border:1px solid #f1f5f9;border-radius:10px;padding:12px 14px;margin:0 0 14px;}' +
      '.emg-cap{display:flex;gap:10px;padding:9px 0;border-bottom:1px solid #f1f5f9;align-items:flex-start;}' +
      '.emg-cap:last-of-type{border-bottom:none;}' +
      '.emg-cap-icon{font-size:16px;line-height:1.4;flex-shrink:0;}' +
      '.emg-cap-body{flex:1;min-width:0;}' +
      '.emg-cap-name{font-size:13px;font-weight:700;color:#111827;}' +
      '.emg-cap-desc{font-size:11.5px;color:#6b7280;line-height:1.7;margin-top:2px;}' +
      '.emg-shot{border:1.5px dashed #cbd5e1;border-radius:8px;background:#f8fafc;height:64px;margin-top:8px;display:flex;align-items:center;justify-content:center;color:#94a3b8;font-size:11px;letter-spacing:1px;}' +
      '.emg-btns{display:flex;gap:10px;margin-top:16px;}' +
      '.emg-btn-primary{flex:1;display:block;text-align:center;background:#2563eb;color:#fff;border:none;border-radius:9px;padding:10px 0;font-size:13.5px;font-weight:600;cursor:pointer;text-decoration:none;}' +
      '.emg-btn-primary:hover{background:#1d4ed8;}' +
      '.emg-btn-ghost{flex:1;text-align:center;background:#fff;color:#6b7280;border:1px solid #e5e7eb;border-radius:9px;padding:10px 0;font-size:13.5px;cursor:pointer;}' +
      '.emg-btn-ghost:hover{color:#374151;border-color:#d1d5db;}' +
      '.emg-note{font-size:11px;color:#9ca3af;margin-top:12px;line-height:1.7;}';
    document.head.appendChild(st);
  }

  /* ---------- 弹窗 ---------- */
  function ensureOverlay() {
    if (document.getElementById('emgOverlay')) return;
    var ov = document.createElement('div');
    ov.id = 'emgOverlay';
    ov.className = 'emg-overlay';
    ov.innerHTML = '<div class="emg-card" id="emgCard"></div>';
    ov.addEventListener('click', function (e) { if (e.target === ov) closeEmg(); });
    document.body.appendChild(ov);
  }
  function closeEmg() {
    var ov = document.getElementById('emgOverlay');
    if (ov) ov.classList.remove('show');
    document.body.style.overflow = '';
  }
  function openCard(html) {
    ensureStyles(); ensureOverlay();
    document.getElementById('emgCard').innerHTML = html;
    document.getElementById('emgOverlay').classList.add('show');
    document.body.style.overflow = 'hidden';
  }
  function btnRow() {
    return '<div class="emg-btns">' +
      '<a class="emg-btn-primary" href="certification.html">去企业认证</a>' +
      '<button class="emg-btn-ghost" onclick="YSUE_ENT_MENU.close()">暂不需要</button></div>';
  }
  function openItemModal(href) {
    var m = MENU_DESC[href] || { icon: '🏢', name: '企业能力', desc: '该能力面向已认证企业开放。' };
    openCard(
      '<h3><span>' + m.icon + '</span>' + m.name + '<span style="font-size:10.5px;font-weight:600;color:#b45309;background:#fef3c7;border-radius:999px;padding:2px 8px;">企业认证后开通</span></h3>' +
      '<p class="emg-sub">该功能面向已认证企业账号开放，完成企业认证后自动开通。</p>' +
      '<p class="emg-desc">' + m.desc + '</p>' +
      '<div class="emg-shot">功能截图 · 待补充</div>' +
      btnRow() +
      '<p class="emg-note">💡 企业认证：进入「认证信息」页提交企业主体资质，审核通过后本菜单将自动开通。</p>'
    );
  }
  function openOverviewModal() {
    var rows = CAP_ORDER.map(function (k) {
      var m = MENU_DESC[k];
      return '<div class="emg-cap"><span class="emg-cap-icon">' + m.icon + '</span>' +
        '<div class="emg-cap-body"><div class="emg-cap-name">' + m.name + '</div>' +
        '<div class="emg-cap-desc">' + m.desc + '</div>' +
        '<div class="emg-shot">功能截图 · 待补充</div></div></div>';
    }).join('');
    openCard(
      '<h3><span>🏢</span>企业能力总览<span style="font-size:10.5px;font-weight:600;color:#1d4ed8;background:#dbeafe;border-radius:999px;padding:2px 8px;">5 项企业专属能力</span></h3>' +
      '<p class="emg-sub">完成企业认证后，你的账号将升级为企业工作台：团队成员、预算、审计与算力洞察统一管理，以下 5 项能力将自动开通。</p>' +
      rows +
      btnRow()
    );
  }

  /* ---------- 侧栏应用 ---------- */
  function findEntSection() {
    var titles = document.querySelectorAll('.nav-section-title');
    for (var i = 0; i < titles.length; i++) {
      var txt = titles[i].textContent.trim();
      if (txt === '企业管理' || txt.indexOf('企业管理') === 0) {
        return { section: titles[i].closest('.nav-section'), title: titles[i] };
      }
    }
    return null;
  }
  function resetSection(sec, title) {
    sec.style.display = '';
    title.classList.remove('emg-title-btn');
    title.onclick = null;
    title.innerHTML = '企业管理'; // 还原标题（去掉「未认证 🔒」标记）
    var items = sec.querySelectorAll('a.nav-item');
    for (var i = 0; i < items.length; i++) {
      items[i].classList.remove('emg-item-locked');
      items[i].style.display = ''; // 还原 V2026.4.163 dept_admin 态可能设置的隐藏
      if (items[i].__emgBound) {
        items[i].removeEventListener('click', items[i].__emgBound, true);
        items[i].__emgBound = null;
      }
    }
  }
  /* V2026.4.163：部门管理员在企业管理分区仅保留「员工管理」「用量分析」 */
  var DEPT_ADMIN_HIDDEN_HREFS = { 'budget.html': 1, 'audit.html': 1, 'insights.html': 1 };
  function applyDeptAdminSection(sec) {
    var items = sec.querySelectorAll('a.nav-item');
    for (var i = 0; i < items.length; i++) {
      var href = (items[i].getAttribute('href') || '').split('?')[0].split('#')[0];
      items[i].style.display = DEPT_ADMIN_HIDDEN_HREFS[href] ? 'none' : '';
    }
  }
  function applySidebar() {
    var found = findEntSection();
    if (!found) return;
    var sec = found.section, title = found.title;
    var state = getState();
    var personalLike = (state === 'personal' || state === 'unverified');

    /* 账户设置开关面板联动（若存在） */
    var panel = document.getElementById('entMenuSettingPanel');
    if (panel) panel.style.display = personalLike ? '' : 'none';

    if (state === 'staff' || (personalLike && !showToggleOn())) {
      /* 员工态 / 开关关闭 → 整区隐藏 */
      sec.style.display = 'none';
      return;
    }
    sec.style.display = '';
    if (state === 'ent') { resetSection(sec, title); return; }
    if (state === 'dept_admin') { resetSection(sec, title); applyDeptAdminSection(sec); return; }

    /* personal / unverified：标题可点 + 5 项灰显（标记用 CSS ::after 呈现，不改 textContent） */
    if (!title.classList.contains('emg-title-btn')) {
      title.classList.add('emg-title-btn');
      title.onclick = function (e) { e.preventDefault(); openOverviewModal(); };
    }
    var items = sec.querySelectorAll('a.nav-item');
    for (var i = 0; i < items.length; i++) {
      var a = items[i];
      a.classList.add('emg-item-locked');
      if (!a.__emgBound) {
        var handler = function (e) {
          e.preventDefault();
          e.stopPropagation();
          var href = (this.getAttribute('href') || '').split('?')[0].split('#')[0];
          openItemModal(href);
        };
        a.addEventListener('click', handler, true);
        a.__emgBound = handler;
      }
    }
  }

  /* ---------- 对外暴露 ---------- */
  window.YSUE_ENT_MENU = {
    apply: applySidebar,
    close: closeEmg,
    openOverview: openOverviewModal,
    openItem: openItemModal,
    setState: function (s) { localStorage.setItem(STATE_KEY, s); dispatchChanged(); applySidebar(); }
  };

  /* ---------- 状态变化监听 ---------- */
  window.addEventListener('storage', function (e) {
    if (e.key === STATE_KEY || e.key === SHOW_KEY) applySidebar();
  });
  document.addEventListener('ysue-acct-state-changed', applySidebar);

  ensureStyles();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applySidebar);
  } else {
    applySidebar();
  }
})();
