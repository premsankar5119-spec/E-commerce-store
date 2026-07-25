/**
 * AuraMart Progress Dashboard Component
 * Animated KPI rings, goal tracker bars, Chart.js analytics, activity feed, milestones
 */

window.AuraProgress = {
  chartRevenue: null,
  chartCategory: null,

  // ── Mock / derived data ─────────────────────────────────────────────────────
  getData(adminStats) {
    const totalRevenue  = adminStats?.totalRevenue  || 47820;
    const totalOrders   = adminStats?.totalOrders   || 312;
    const totalProducts = adminStats?.totalProducts || 48;
    const totalCustomers= adminStats?.totalCustomers|| 1283;

    return {
      kpis: [
        {
          label   : 'Revenue Goal',
          icon    : 'fa-sack-dollar',
          value   : Math.min(totalRevenue, 60000),
          goal    : 60000,
          unit    : '$',
          color   : '#6366f1',
          suffix  : ''
        },
        {
          label   : 'Orders Fulfilled',
          icon    : 'fa-box-open',
          value   : Math.round((totalOrders / Math.max(totalOrders + 28, 1)) * 100),
          goal    : 100,
          unit    : '',
          color   : '#10b981',
          suffix  : '%'
        },
        {
          label   : 'Customer Satisfaction',
          icon    : 'fa-face-smile-beam',
          value   : 94,
          goal    : 100,
          unit    : '',
          color   : '#ec4899',
          suffix  : '%'
        },
        {
          label   : 'Inventory Health',
          icon    : 'fa-warehouse',
          value   : Math.round((totalProducts / 60) * 100),
          goal    : 100,
          unit    : '',
          color   : '#f59e0b',
          suffix  : '%'
        }
      ],

      goals: [
        { label: 'Weekly Sales Target',        current: 8420,  target: 12000, unit: '$'  },
        { label: 'Flash Sale Conversion Rate', current: 68,    target: 85,    unit: '%'  },
        { label: 'New Customer Acquisition',   current: totalCustomers, target: 1500, unit: '' },
        { label: 'Cart Abandonment Reduction', current: 27,    target: 20,    unit: '%', invert: true  }
      ],

      revenueChart: {
        labels  : ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
        actual  : [3200, 4100, 5800, 4900, 7200, 6400, 8100, 7600, 9200, 8800, 10400, 11800],
        target  : [5000, 5000, 6000, 6000, 7000, 7000, 8000, 8000, 9000, 9000, 10000, 12000]
      },

      categoryChart: {
        labels: ['Audio & Acoustics', 'Electronics', 'Smart Home', 'Fashion & Wearables', 'Gaming'],
        data  : [34, 28, 17, 13, 8]
      },

      activity: [
        { icon: 'fa-bag-shopping',    color: '#6366f1', time: '2 min ago',  text: 'New order #AMT-1089 placed — <b>$349.99</b>'                          },
        { icon: 'fa-star',            color: '#f59e0b', time: '14 min ago', text: 'Product "Aura NC Headphones" received a <b>5★ review</b>'              },
        { icon: 'fa-rotate-left',     color: '#ef4444', time: '38 min ago', text: 'Return request #RT-204 submitted by customer'                           },
        { icon: 'fa-boxes-stacked',   color: '#10b981', time: '1 hr ago',   text: 'Inventory restocked: <b>Lumina Smartwatch S3</b> (+50 units)'           },
        { icon: 'fa-tag',             color: '#ec4899', time: '2 hr ago',   text: 'Coupon <b>WELCOME10</b> redeemed 18 times today'                        },
        { icon: 'fa-user-plus',       color: '#6366f1', time: '3 hr ago',   text: '<b>7 new customers</b> registered in the last hour'                     },
        { icon: 'fa-truck-fast',      color: '#10b981', time: '4 hr ago',   text: 'Orders #AMT-1081 to #AMT-1085 marked <b>Shipped</b>'                    },
        { icon: 'fa-circle-exclamation', color: '#f59e0b', time: '5 hr ago', text: 'Low stock alert: <b>Quantum Earbuds Pro</b> — 4 units remaining'      },
      ],

      milestones: [
        { icon: 'fa-trophy',          label: '1,000 Orders',      achieved: totalOrders >= 1000, desc: `${totalOrders} / 1,000`            },
        { icon: 'fa-star',            label: '$50K Revenue',       achieved: totalRevenue >= 50000, desc: `$${totalRevenue.toLocaleString()} / $50K` },
        { icon: 'fa-users',           label: '1K Customers',       achieved: totalCustomers >= 1000, desc: `${totalCustomers} / 1,000`     },
        { icon: 'fa-box',             label: '50 Products Listed', achieved: totalProducts >= 50,  desc: `${totalProducts} / 50`           },
        { icon: 'fa-bolt',            label: 'Flash Sale Master',  achieved: true,               desc: '10+ flash sales run'                },
        { icon: 'fa-shield-halved',   label: 'Zero Fraud Month',   achieved: false,              desc: 'No chargebacks in 30 days'          }
      ]
    };
  },

  // ── Main Render ─────────────────────────────────────────────────────────────
  async render() {
    const body = document.getElementById('progressModalBody');
    if (!body) return;

    body.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;height:300px;">
      <div style="text-align:center; color:var(--text-muted);">
        <i class="fa-solid fa-spinner fa-spin" style="font-size:2rem;"></i>
        <p style="margin-top:12px;">Loading analytics…</p>
      </div>
    </div>`;

    // Fetch admin stats (works without auth — server returns public aggregates)
    let adminStats = {};
    try {
      const res = await window.AuraAPI.getAdminStats();
      if (res.success) adminStats = res.stats;
    } catch (_) { /* use defaults */ }

    const d = this.getData(adminStats);
    this._renderHTML(body, d);

    // Animate elements after DOM paint
    setTimeout(() => {
      this._animateRings(d.kpis);
      this._animateBars(d.goals);
      this._initCharts(d.revenueChart, d.categoryChart);
    }, 80);
  },

  // ── HTML Template ────────────────────────────────────────────────────────────
  _renderHTML(body, d) {
    body.innerHTML = `
      <!-- Header -->
      <div class="pd-header">
        <div>
          <h2 style="font-family:var(--font-heading); margin-bottom:4px;">
            <i class="fa-solid fa-gauge-high" style="color:var(--accent-primary);"></i>
            Progress Dashboard
          </h2>
          <p style="color:var(--text-muted); font-size:0.88rem;">Real-time KPIs, goals &amp; store analytics</p>
        </div>
        <div style="display:flex; gap:10px; align-items:center;">
          <span class="pd-live-dot"></span>
          <span style="font-size:0.82rem; color:var(--text-secondary);">Live</span>
        </div>
      </div>

      <!-- ① KPI Rings -->
      <section class="pd-section">
        <h3 class="pd-section-title"><i class="fa-solid fa-circle-half-stroke"></i> Key Performance Indicators</h3>
        <div class="pd-kpi-grid">
          ${d.kpis.map((k, i) => this._ringCard(k, i)).join('')}
        </div>
      </section>

      <!-- ② Goal Tracker Bars -->
      <section class="pd-section">
        <h3 class="pd-section-title"><i class="fa-solid fa-bullseye-arrow"></i> Goal Tracker</h3>
        <div class="pd-goals-grid">
          ${d.goals.map((g, i) => this._goalBar(g, i)).join('')}
        </div>
      </section>

      <!-- ③ Charts Row -->
      <section class="pd-section">
        <h3 class="pd-section-title"><i class="fa-solid fa-chart-column"></i> Analytics Overview</h3>
        <div class="pd-charts-row">
          <div class="glass-panel pd-chart-card">
            <h4 class="pd-chart-title">Monthly Revenue vs Target</h4>
            <div style="height:220px; position:relative;">
              <canvas id="pdRevenueChart"></canvas>
            </div>
          </div>
          <div class="glass-panel pd-chart-card">
            <h4 class="pd-chart-title">Sales by Category</h4>
            <div style="height:220px; position:relative; display:flex; align-items:center; justify-content:center;">
              <canvas id="pdCategoryChart"></canvas>
            </div>
          </div>
        </div>
      </section>

      <!-- ④ Activity Feed + Milestones -->
      <section class="pd-section">
        <div class="pd-bottom-row">

          <!-- Activity Feed -->
          <div class="glass-panel pd-activity-card">
            <h4 class="pd-chart-title"><i class="fa-solid fa-bolt"></i> Live Activity Feed</h4>
            <ul class="pd-activity-list">
              ${d.activity.map(a => `
                <li class="pd-activity-item">
                  <span class="pd-activity-icon" style="background:${a.color}22; color:${a.color};">
                    <i class="fa-solid ${a.icon}"></i>
                  </span>
                  <div class="pd-activity-text">
                    <span>${a.text}</span>
                    <small style="color:var(--text-muted);">${a.time}</small>
                  </div>
                </li>
              `).join('')}
            </ul>
          </div>

          <!-- Milestones -->
          <div class="pd-milestones-col">
            <h4 class="pd-chart-title" style="margin-bottom:16px;"><i class="fa-solid fa-medal"></i> Store Milestones</h4>
            <div class="pd-milestones-grid">
              ${d.milestones.map(m => this._milestoneCard(m)).join('')}
            </div>
          </div>

        </div>
      </section>
    `;
  },

  // ── SVG Ring Card ────────────────────────────────────────────────────────────
  _ringCard(k, i) {
    const pct     = k.goal > 0 ? Math.min((k.value / k.goal) * 100, 100) : 0;
    const r       = 46;
    const circ    = 2 * Math.PI * r;
    const display = k.unit === '$'
      ? `$${(k.value / 1000).toFixed(1)}K`
      : `${k.value}${k.suffix}`;

    return `
      <div class="glass-panel pd-kpi-card" style="--ring-color:${k.color}; animation-delay:${i * 80}ms;">
        <div class="pd-ring-wrap">
          <svg viewBox="0 0 110 110" class="pd-ring-svg">
            <!-- Track -->
            <circle cx="55" cy="55" r="${r}" fill="none"
              stroke="rgba(255,255,255,0.06)" stroke-width="9"/>
            <!-- Fill (starts at 0, animated via JS) -->
            <circle cx="55" cy="55" r="${r}" fill="none"
              stroke="${k.color}" stroke-width="9"
              stroke-linecap="round"
              stroke-dasharray="${circ}"
              stroke-dashoffset="${circ}"
              style="transform:rotate(-90deg);transform-origin:center;"
              class="pd-ring-fill"
              data-pct="${pct}"
              data-circ="${circ}"/>
          </svg>
          <div class="pd-ring-center">
            <span class="pd-ring-value">${display}</span>
            <span class="pd-ring-pct" style="color:${k.color};">${Math.round(pct)}%</span>
          </div>
        </div>
        <i class="fa-solid ${k.icon} pd-kpi-icon" style="color:${k.color};"></i>
        <div class="pd-kpi-label">${k.label}</div>
      </div>`;
  },

  // ── Goal Bar ─────────────────────────────────────────────────────────────────
  _goalBar(g, i) {
    const raw = g.invert
      ? Math.max(0, 100 - Math.round((g.current / g.target) * 100))
      : Math.min(100, Math.round((g.current / g.target) * 100));
    const pct     = raw;
    const display = g.unit === '$' ? `$${g.current.toLocaleString()}` : `${g.current}${g.unit}`;
    const goalDisp= g.unit === '$' ? `$${g.target.toLocaleString()}` : `${g.target}${g.unit}`;
    const statusColor = pct >= 80 ? 'var(--success)' : pct >= 50 ? 'var(--warning)' : 'var(--danger)';

    return `
      <div class="glass-panel pd-goal-card" style="animation-delay:${i * 60}ms;">
        <div class="pd-goal-header">
          <span class="pd-goal-label">${g.label}</span>
          <span class="pd-goal-vals" style="color:${statusColor};">${display} <span style="color:var(--text-muted);">/ ${goalDisp}</span></span>
        </div>
        <div class="pd-goal-bar-track">
          <div class="pd-goal-bar-fill"
            data-pct="${pct}"
            style="width:0%; background: linear-gradient(90deg, ${statusColor}, var(--accent-primary));">
          </div>
        </div>
        <div class="pd-goal-footer">
          <span class="pd-goal-pct-label" style="color:${statusColor};">${pct}% complete</span>
          ${pct >= 100 ? '<span class="pd-achieved-badge"><i class="fa-solid fa-check"></i> Achieved</span>' : ''}
        </div>
      </div>`;
  },

  // ── Milestone Card ───────────────────────────────────────────────────────────
  _milestoneCard(m) {
    return `
      <div class="pd-milestone-card ${m.achieved ? 'achieved' : 'locked'}">
        <i class="fa-solid ${m.icon} pd-ms-icon"></i>
        <div>
          <div class="pd-ms-label">${m.label}</div>
          <div class="pd-ms-desc">${m.desc}</div>
        </div>
        <i class="fa-solid ${m.achieved ? 'fa-circle-check' : 'fa-lock'} pd-ms-status"></i>
      </div>`;
  },

  // ── Ring Animation ───────────────────────────────────────────────────────────
  _animateRings(kpis) {
    document.querySelectorAll('.pd-ring-fill').forEach((el, i) => {
      const pct  = parseFloat(el.dataset.pct);
      const circ = parseFloat(el.dataset.circ);
      const offset = circ - (pct / 100) * circ;

      // Staggered animation
      setTimeout(() => {
        el.style.transition = 'stroke-dashoffset 1.2s cubic-bezier(0.16, 1, 0.3, 1)';
        el.style.strokeDashoffset = offset;
      }, i * 120);
    });
  },

  // ── Bar Animation ────────────────────────────────────────────────────────────
  _animateBars(goals) {
    document.querySelectorAll('.pd-goal-bar-fill').forEach((el, i) => {
      const pct = parseFloat(el.dataset.pct);
      setTimeout(() => {
        el.style.transition = 'width 1s cubic-bezier(0.16, 1, 0.3, 1)';
        el.style.width = `${pct}%`;
      }, i * 100);
    });
  },

  // ── Chart.js Charts ──────────────────────────────────────────────────────────
  _initCharts(revenue, category) {
    if (typeof Chart === 'undefined') return;

    // Destroy old instances
    if (this.chartRevenue)  { this.chartRevenue.destroy();  this.chartRevenue  = null; }
    if (this.chartCategory) { this.chartCategory.destroy(); this.chartCategory = null; }

    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    const tickColor  = isDark ? '#94a3b8' : '#475569';
    const gridColor  = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)';
    const legendColor= isDark ? '#f8fafc' : '#0f172a';

    // Revenue bar chart
    const rCtx = document.getElementById('pdRevenueChart');
    if (rCtx) {
      this.chartRevenue = new Chart(rCtx, {
        type: 'bar',
        data: {
          labels: revenue.labels,
          datasets: [
            {
              label: 'Revenue ($)',
              data: revenue.actual,
              backgroundColor: 'rgba(99,102,241,0.75)',
              borderRadius: 6,
              order: 2
            },
            {
              label: 'Target ($)',
              data: revenue.target,
              type: 'line',
              borderColor: '#ec4899',
              backgroundColor: 'transparent',
              borderWidth: 2,
              pointRadius: 3,
              pointBackgroundColor: '#ec4899',
              tension: 0.4,
              order: 1
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { labels: { color: legendColor, font: { family: 'Inter' } } }
          },
          scales: {
            x: { ticks: { color: tickColor }, grid: { color: gridColor } },
            y: { ticks: { color: tickColor }, grid: { color: gridColor } }
          }
        }
      });
    }

    // Category doughnut chart
    const cCtx = document.getElementById('pdCategoryChart');
    if (cCtx) {
      this.chartCategory = new Chart(cCtx, {
        type: 'doughnut',
        data: {
          labels: category.labels,
          datasets: [{
            data: category.data,
            backgroundColor: [
              'rgba(99,102,241,0.85)',
              'rgba(168,85,247,0.85)',
              'rgba(236,72,153,0.85)',
              'rgba(16,185,129,0.85)',
              'rgba(245,158,11,0.85)'
            ],
            borderColor: isDark ? '#111827' : '#fff',
            borderWidth: 3,
            hoverOffset: 8
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '65%',
          plugins: {
            legend: {
              position: 'right',
              labels: {
                color: legendColor,
                font: { family: 'Inter', size: 11 },
                padding: 10,
                boxWidth: 14
              }
            }
          }
        }
      });
    }
  }
};
