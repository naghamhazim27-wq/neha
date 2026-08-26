// OW01 — Owner Overview page controller.
(function () {
  const L = window.LABELS;
  const icon = window.icon;
  const $ = (id) => document.getElementById(id);

  let lastLoadedAt = null;

  const NAV_ITEMS = [
    { label: L.nav.overview, icon: 'grid', active: true },
    { label: L.nav.businessStructure, icon: 'building' },
    { label: L.nav.ownerReportsCenter, icon: 'chart' },
    { label: L.nav.governanceApprovals, icon: 'shieldCheck', badgeFrom: 'approvalsPlusOther' },
    { label: L.nav.systemLog, icon: 'fileText' },
  ];

  const SOURCE_ICONS = { inventory: 'box', procurement: 'cart', hr: 'users', admin: 'shieldCheck' };

  function esc(text) {
    const div = document.createElement('div');
    div.textContent = text == null ? '' : String(text);
    return div.innerHTML;
  }

  function renderStaticChrome() {
    $('brand-logo').innerHTML = icon('crown', 'icon');
    $('brand-line1').textContent = L.app.brandLine1;
    $('brand-line2').textContent = L.app.brandLine2;
    $('page-title').textContent = L.header.screenCode;
    $('page-step').textContent = L.header.step;
    $('page-subtitle').textContent = L.header.subtitle;
    $('refresh-btn').innerHTML = `${icon('refresh')} ${esc(L.header.refreshData)}`;
    $('notif-btn').innerHTML = icon('bell');
    $('help-btn').innerHTML = icon('help');
    $('date-range').innerHTML = `${icon('calendar')} May 12 – May 18, 2025 ${icon('chevronDown')}`;
    $('signout-btn').innerHTML = `<span>${esc(L.nav.signOut)}</span>${icon('logout')}`;

    $('queue-title').textContent = L.attentionQueue.title;
    $('queue-subtitle').textContent = L.attentionQueue.subtitle;
    $('queue-view-all').innerHTML = `${esc(L.attentionQueue.viewAll)} ${icon('arrowRight')}`;
    $('units-title').textContent = L.units.title;
    $('units-view-all').innerHTML = `${esc(L.units.viewAllUnitOverviews)} ${icon('arrowRight')}`;
    $('crit-title').innerHTML = `${icon('alertTriangle')} ${esc(L.criticalExceptions.title)}`;
    $('crit-view-all').textContent = L.criticalExceptions.viewAll;
    $('crit-view-all-footer').innerHTML = `${esc(L.criticalExceptions.viewAllExceptions)} ${icon('arrowRight')}`;
    $('perf-title').textContent = L.businessPerformance.title;
    $('perf-subtitle').textContent = L.businessPerformance.subtitle;
    $('perf-info').innerHTML = icon('info');
    $('revcat-title').textContent = L.revenueByCategory.title;
    $('revcat-info').innerHTML = icon('info');
    $('decisions-title').textContent = L.decisions.title;
    $('decisions-view-all').textContent = L.decisions.viewAll;
    $('decisions-view-all-footer').innerHTML = `${esc(L.decisions.viewAllDecisions)} ${icon('arrowRight')}`;
    $('syslog-title').textContent = L.systemLog.title;
    $('syslog-info').innerHTML = icon('info');
    $('syslog-open').innerHTML = `${esc(L.systemLog.viewSystemLog)} ${icon('chevronRight')}`;

    $('quick-actions').innerHTML = `
      <span class="quick-actions__title">${esc(L.quickActions.title)}</span>
      <button class="btn" id="qa-refresh">${icon('refresh')} ${esc(L.quickActions.refreshData)}</button>
      <button class="btn">${icon('building')} ${esc(L.quickActions.openBusinessStructure)}</button>
      <button class="btn">${icon('fileText')} ${esc(L.quickActions.openSystemLog)}</button>
      <button class="btn">${icon('shieldCheck')} ${esc(L.quickActions.reviewApprovals)}</button>
      <button class="btn">${icon('chart')} ${esc(L.quickActions.openReports)}</button>`;

    renderNav(0);
  }

  function renderNav(approvalsBadge) {
    $('sidebar-nav').innerHTML = NAV_ITEMS.map((item) => `
      <a href="#" class="sidebar__link${item.active ? ' is-active' : ''}">
        <span>${esc(item.label)}</span>
        ${item.badgeFrom && approvalsBadge ? `<span class="sidebar__badge">${approvalsBadge}</span>` : ''}
        ${icon(item.icon)}
      </a>`).join('');
  }

  function initials(name) {
    return (name || '?').split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  }

  function renderUser(user) {
    if (!user) return;
    const avatar = `<span class="avatar">${esc(initials(user.full_name))}</span>`;
    $('user-chip').innerHTML = `${avatar}<span><strong>${esc(user.full_name)}</strong><br /><span style="color:var(--color-text-muted);font-size:var(--font-size-sm);">${esc(user.role)}</span></span> ${icon('chevronDown')}`;
    $('notif-btn').innerHTML = `${icon('bell')}${user.unread_notifications > 0 ? `<span class="notif-badge">${user.unread_notifications}</span>` : ''}`;
    $('sidebar-user').innerHTML = `${avatar}
      <div>
        <div class="sidebar__user-name">${esc(user.full_name)}</div>
        <div class="sidebar__user-role">${esc(user.role)}</div>
        <div class="sidebar__presence"><span class="sidebar__presence-dot"></span>${esc(L.header.online)}</div>
      </div>`;
  }

  function renderLocations(locations) {
    const select = $('location-filter');
    const current = select.value;
    select.innerHTML = `<option value="all">${esc(L.header.allLocations)}</option>` +
      locations.map((loc) => `<option value="${loc.id}">${esc(loc.name)}</option>`).join('');
    if (current) select.value = current;
  }

  function trendHtml(kpi, downIsGood) {
    if (!kpi || kpi.delta === null || kpi.delta === undefined) return '';
    const delta = kpi.delta;
    if (delta === 0) return `<span class="trend"><span class="trend__label">${esc(L.kpis.vsLastDays(kpi.comparison_days))}</span></span>`;
    const up = delta > 0;
    const good = downIsGood ? !up : up;
    return `<span class="trend trend--${up ? 'up' : 'down'}-${good ? 'good' : 'bad'}">
      ${icon(up ? 'arrowUp' : 'arrowDown', 'icon')} ${Math.abs(delta)}
      <span class="trend__label">${esc(L.kpis.vsLastDays(kpi.comparison_days))}</span></span>`;
  }

  function kpiCard({ iconName, accent, label, value, caption, trend, unavailable }) {
    return `<div class="card kpi-card">
      <div class="kpi-card__top">
        <span class="icon-tile" style="background:var(--color-accent-${accent}-soft);color:var(--color-accent-${accent});">${icon(iconName, 'icon icon--lg')}</span>
        <div style="min-width:0;">
          <div class="kpi-card__label">${esc(label)}</div>
          ${unavailable
            ? `<div class="kpi-card__value" style="color:var(--color-text-muted);">—</div><div class="kpi-card__unavailable">${esc(L.kpis.dataUnavailable)}</div>`
            : `<div class="kpi-card__value">${esc(value)}</div><div class="kpi-card__caption">${esc(caption)}</div>`}
        </div>
      </div>
      ${trend || ''}
      ${unavailable ? `<div class="kpi-card__caption">${esc(caption)}</div><div class="kpi-card__unavailable">${esc(L.kpis.dataUnavailable)}</div>` : ''}
    </div>`;
  }

  function renderKpis(kpis) {
    $('kpi-grid').innerHTML = [
      kpiCard({ iconName: 'users', accent: 'workforce', label: L.kpis.workforceStatus, value: kpis.workforce.value, caption: L.kpis.activeEmployees, trend: trendHtml(kpis.workforce, false) }),
      kpiCard({ iconName: 'shieldAlert', accent: 'inventory', label: L.kpis.inventoryExceptions, value: kpis.inventory_exceptions.value, caption: L.kpis.itemsNeedAttention, trend: trendHtml(kpis.inventory_exceptions, true) }),
      kpiCard({ iconName: 'cart', accent: 'procurement', label: L.kpis.pendingProcurement, value: kpis.pending_procurement.value, caption: L.kpis.requestsOrders, trend: trendHtml(kpis.pending_procurement, true) }),
      kpiCard({ iconName: 'clipboard', accent: 'approvals', label: L.kpis.ownerApprovals, value: kpis.owner_approvals.value, caption: L.kpis.awaitingYourDecision, trend: trendHtml(kpis.owner_approvals, true) }),
      kpiCard({ iconName: 'lock', accent: 'security', label: L.kpis.accessSecurityExceptions, value: kpis.security_exceptions.value, caption: L.kpis.securityIssues, trend: trendHtml(kpis.security_exceptions, true) }),
      kpiCard({ iconName: 'dollar', accent: 'revenue', label: L.kpis.revenue, caption: L.kpis.orders, unavailable: true }),
    ].join('');
  }

  function renderQueue(queue) {
    $('queue-count').textContent = queue.total_open;
    if (!queue.items.length) {
      $('queue-body').innerHTML = `<div class="state">${icon('checkFile', 'icon icon--lg')}<span>${esc(L.states.empty)}</span></div>`;
      return;
    }
    $('queue-body').innerHTML = `<table class="table">
      <thead><tr>
        <th>${esc(L.attentionQueue.priority)}</th><th>${esc(L.attentionQueue.source)}</th>
        <th>${esc(L.attentionQueue.issue)}</th><th>${esc(L.attentionQueue.age)}</th>
        <th>${esc(L.attentionQueue.businessImpact)}</th><th>${esc(L.attentionQueue.action)}</th>
      </tr></thead>
      <tbody>${queue.items.map((item) => `<tr>
        <td><span class="badge badge--${esc(item.priority)}">${esc(L.priorities[item.priority] || item.priority)}</span></td>
        <td><span class="cell-source">${icon(SOURCE_ICONS[item.source] || 'box')} ${esc(L.sources[item.source] || item.source)}</span></td>
        <td>${esc(item.issue)}</td>
        <td>${esc(item.age)}</td>
        <td><span class="impact impact--${esc(item.business_impact)}">${esc(L.impacts[item.business_impact] || item.business_impact)}</span></td>
        <td><a href="#" class="btn btn--link" data-route="${esc(item.action_route)}">${esc(item.action_label)} ${icon('chevronRight')}</a></td>
      </tr>`).join('')}</tbody></table>`;
  }

  function unitCard({ iconName, accent, label, value, caption, trend }) {
    return `<div class="unit-card">
      <div class="kpi-card__top">
        <span class="icon-tile" style="background:var(--color-accent-${accent}-soft);color:var(--color-accent-${accent});">${icon(iconName, 'icon icon--lg')}</span>
        <div><div class="kpi-card__label">${esc(label)}</div><div class="unit-card__value">${esc(value)}</div><div class="kpi-card__caption">${esc(caption)}</div></div>
      </div>
      ${trend || ''}
      <button class="btn">${esc(L.units.openUnitOverview)}</button>
    </div>`;
  }

  function renderUnits(kpis) {
    $('unit-grid').innerHTML = [
      unitCard({ iconName: 'users', accent: 'workforce', label: L.units.workforce, value: kpis.workforce.value, caption: L.kpis.activeEmployees, trend: trendHtml(kpis.workforce, false) }),
      unitCard({ iconName: 'box', accent: 'inventory', label: L.units.inventory, value: kpis.inventory_exceptions.value, caption: L.kpis.itemsNeedAttention, trend: trendHtml(kpis.inventory_exceptions, true) }),
      unitCard({ iconName: 'cart', accent: 'procurement', label: L.units.procurement, value: kpis.pending_procurement.value, caption: L.units.pendingRequestsOrders, trend: trendHtml(kpis.pending_procurement, true) }),
      unitCard({ iconName: 'shieldCheck', accent: 'security', label: L.units.accessSecurity, value: kpis.security_exceptions.value, caption: L.kpis.securityIssues, trend: trendHtml(kpis.security_exceptions, true) }),
    ].join('');
  }

  function renderCriticalExceptions(items) {
    if (!items.length) {
      $('crit-body').innerHTML = `<div class="state">${icon('checkFile', 'icon icon--lg')}<span>${esc(L.states.empty)}</span></div>`;
      return;
    }
    $('crit-body').innerHTML = items.map((item) => `<div class="exception-row">
      <span class="badge badge--${esc(item.priority)}">${esc(L.priorities[item.priority] || item.priority)}</span>
      <div class="exception-row__body">
        <div class="exception-row__issue">${esc(item.issue)}</div>
        <div class="exception-row__meta">${icon(SOURCE_ICONS[item.source] || 'box')} ${esc(L.sources[item.source] || item.source)} · ${esc(item.age)} ago</div>
      </div>
      <span class="impact impact--${esc(item.business_impact)}">${esc(L.impacts[item.business_impact] || item.business_impact)}</span>
    </div>`).join('');
  }

  function unavailableState(title, body, iconName) {
    return `<div class="state"><span class="state__icon">${icon(iconName, 'icon icon--lg')}</span><strong>${esc(title)}</strong><span>${esc(body)}</span></div>`;
  }

  function renderDecisions(decisions) {
    if (!decisions.length) {
      $('decisions-body').innerHTML = `<div class="state"><span>${esc(L.states.empty)}</span></div>`;
      return;
    }
    $('decisions-body').innerHTML = decisions.map((d) => `<div class="decision-row">
      <span class="decision-row__icon">${icon('checkFile')}</span>
      <div>
        <div class="decision-row__title">${esc(d.title)}</div>
        <div class="decision-row__meta">${esc(formatDate(d.decided_at))} · ${esc(d.category)}</div>
      </div>
    </div>`).join('');
  }

  function renderSystemLog(summary) {
    const rows = [
      [L.systemLog.today], [L.systemLog.last7Days], [L.systemLog.criticalEvents], [L.systemLog.warnings],
    ];
    $('syslog-body').innerHTML = rows.map(([label]) => `<div class="syslog-row">
      <span>${esc(label)}</span><span>–</span><span class="syslog-row__value">${esc(summary.available ? '' : L.systemLog.dataUnavailable)}</span>
    </div>`).join('');
  }

  function formatDate(value) {
    const d = new Date(String(value).replace(' ', 'T'));
    return isNaN(d) ? value : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function renderLastUpdated() {
    if (!lastLoadedAt) { $('last-updated').textContent = ''; return; }
    const mins = Math.floor((Date.now() - lastLoadedAt) / 60000);
    $('last-updated').textContent = `${L.header.lastUpdated} ${L.states.minAgo(mins)}`;
  }

  function showLoading() {
    $('kpi-grid').innerHTML = Array.from({ length: 6 }, () => '<div class="card kpi-card"><div class="skeleton" style="height:60px;"></div></div>').join('');
    $('queue-body').innerHTML = '<div class="skeleton" style="height:200px;"></div>';
    $('unit-grid').innerHTML = Array.from({ length: 4 }, () => '<div class="unit-card"><div class="skeleton" style="height:110px;"></div></div>').join('');
    $('crit-body').innerHTML = '<div class="skeleton" style="height:160px;"></div>';
    $('decisions-body').innerHTML = '<div class="skeleton" style="height:160px;"></div>';
    $('syslog-body').innerHTML = '<div class="skeleton" style="height:160px;"></div>';
  }

  function showError(message) {
    const html = `<div class="state state--error">${icon('alertTriangle', 'icon icon--lg')}<span>${esc(L.states.error)}</span><span class="card__subtitle">${esc(message)}</span><button class="btn" onclick="window.OverviewPage.load()">${esc(L.states.retry)}</button></div>`;
    $('queue-body').innerHTML = html;
    $('kpi-grid').innerHTML = '';
    $('unit-grid').innerHTML = '';
    $('crit-body').innerHTML = '';
    $('decisions-body').innerHTML = '';
    $('syslog-body').innerHTML = '';
  }

  async function load() {
    showLoading();
    const locationId = $('location-filter').value || 'all';
    try {
      const data = await window.Api.ownerOverview(locationId);
      lastLoadedAt = Date.now();
      renderUser(data.user);
      renderLocations(data.locations);
      renderNav(data.kpis.owner_approvals.value);
      renderKpis(data.kpis);
      renderQueue(data.attention_queue);
      renderUnits(data.kpis);
      renderCriticalExceptions(data.critical_exceptions);
      $('perf-body').innerHTML = unavailableState(L.businessPerformance.unavailableTitle, L.businessPerformance.unavailableBody, 'chart');
      $('revcat-body').innerHTML = unavailableState(L.revenueByCategory.unavailableTitle, L.revenueByCategory.unavailableBody, 'pieChart');
      renderDecisions(data.recent_decisions);
      renderSystemLog(data.system_log_summary);
      renderLastUpdated();
    } catch (err) {
      showError(err.message);
    }
  }

  function init() {
    renderStaticChrome();
    $('refresh-btn').addEventListener('click', load);
    $('location-filter').addEventListener('change', load);
    document.body.addEventListener('click', (e) => {
      const qa = e.target.closest('#qa-refresh');
      if (qa) load();
    });
    setInterval(renderLastUpdated, 30000);
    load();
  }

  window.OverviewPage = { load };
  document.addEventListener('DOMContentLoaded', init);
})();
