import { useState, useEffect, useRef } from 'react';
import {
  BarChart2,
  TrendingUp,
  DollarSign,
  Wrench,
  Users,
  CreditCard,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Download,
  AlertCircle,
} from 'lucide-react';
import { getAllRepairs } from '../../api/repairApi';
import { getAllPayments } from '../../api/paymentApi';
import { getAllCustomers } from '../../api/customerApi';

// ─── colour palette ───────────────────────────────────────────────────────────
const CHART_COLORS = [
  '#14b8a6', // teal-500
  '#06b6d4', // cyan-500
  '#8b5cf6', // violet-500
  '#f59e0b', // amber-500
  '#ef4444', // red-500
  '#22c55e', // green-500
  '#f97316', // orange-500
  '#3b82f6', // blue-500
];

const STATUS_COLORS = {
  PENDING: '#f59e0b',
  IN_PROGRESS: '#3b82f6',
  COMPLETED: '#22c55e',
  DELIVERED: '#14b8a6',
  CANCELLED: '#ef4444',
};

const PAYMENT_STATUS_COLORS = {
  PENDING: '#f59e0b',
  APPROVED: '#22c55e',
  REJECTED: '#ef4444',
  REFUND_PENDING: '#f97316',
  REFUNDED: '#8b5cf6',
  REFUND_REJECTED: '#dc2626',
};

// ─── utility helpers ──────────────────────────────────────────────────────────
function formatCurrency(n) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n ?? 0);
}

function getMonthLabel(date) {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    year: '2-digit',
  });
}

// ─── SVG Donut Chart ──────────────────────────────────────────────────────────
function DonutChart({ data, size = 200, strokeWidth = 28 }) {
  const r = (size - strokeWidth) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;
  const total = data.reduce((s, d) => s + d.value, 0);

  let offset = 0;
  const segments = data.map((d) => {
    const pct = total ? d.value / total : 0;
    const dash = pct * circumference;
    const gap = circumference - dash;
    const seg = { ...d, dash, gap, offset: circumference * (offset) };
    offset += pct;
    return seg;
  });

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {/* background ring */}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke="#1e293b"
        strokeWidth={strokeWidth}
      />
      {segments.map((seg, i) => (
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={seg.color}
          strokeWidth={strokeWidth}
          strokeDasharray={`${seg.dash} ${seg.gap}`}
          strokeDashoffset={-seg.offset}
          transform={`rotate(-90 ${cx} ${cy})`}
          strokeLinecap="butt"
          style={{ transition: 'stroke-dasharray 0.6s ease, stroke-dashoffset 0.6s ease' }}
        />
      ))}
      {/* centre text */}
      <text x={cx} y={cy - 6} textAnchor="middle" fill="#f8fafc" fontSize="24" fontWeight="700">
        {total}
      </text>
      <text x={cx} y={cy + 16} textAnchor="middle" fill="#64748b" fontSize="11">
        Total
      </text>
    </svg>
  );
}

// ─── SVG Bar Chart ────────────────────────────────────────────────────────────
function BarChartSVG({ data, height = 200, color = '#14b8a6' }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const barW = Math.max(6, Math.floor(300 / (data.length || 1)) - 8);

  return (
    <div style={{ overflowX: 'auto' }}>
      <svg
        width={Math.max(300, data.length * (barW + 8))}
        height={height + 40}
        style={{ display: 'block' }}
      >
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = height - t * height + 4;
          return (
            <line key={t} x1={0} y1={y} x2="100%" y2={y} stroke="#1e293b" strokeDasharray="4 4" />
          );
        })}
        {data.map((d, i) => {
          const barH = ((d.value / max) * (height - 8)) || 2;
          const x = i * (barW + 8) + 4;
          const y = height - barH + 4;
          return (
            <g key={i}>
              <rect
                x={x}
                y={y}
                width={barW}
                height={barH}
                rx={4}
                fill={color}
                opacity="0.85"
                style={{ transition: 'height 0.5s ease, y 0.5s ease' }}
              />
              <text
                x={x + barW / 2}
                y={height + 20}
                textAnchor="middle"
                fill="#64748b"
                fontSize="10"
              >
                {d.label}
              </text>
              {d.value > 0 && (
                <text
                  x={x + barW / 2}
                  y={y - 4}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="9"
                >
                  {d.value}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// ─── SVG Line / Area Chart ────────────────────────────────────────────────────
function LineAreaChart({ data, height = 180, color = '#14b8a6', width = 500 }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const pts = data.map((d, i) => {
    const x = (i / (data.length - 1 || 1)) * width;
    const y = height - (d.value / max) * (height - 20) - 10;
    return { x, y, ...d };
  });

  const polyline = pts.map((p) => `${p.x},${p.y}`).join(' ');
  const area = [
    `0,${height}`,
    ...pts.map((p) => `${p.x},${p.y}`),
    `${width},${height}`,
  ].join(' ');

  return (
    <div style={{ overflowX: 'auto' }}>
      <svg width={width} height={height + 30} style={{ display: 'block', minWidth: '100%' }}>
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.25" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = height - t * (height - 20) - 10;
          return (
            <line key={t} x1={0} y1={y} x2={width} y2={y} stroke="#1e293b" strokeDasharray="4 4" />
          );
        })}
        <polygon points={area} fill="url(#areaGrad)" />
        <polyline points={polyline} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
        {pts.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="4" fill={color} stroke="#0f172a" strokeWidth="2" />
        ))}
        {pts.map((p, i) => (
          <text key={`lbl-${i}`} x={p.x} y={height + 20} textAnchor="middle" fill="#64748b" fontSize="9">
            {p.label}
          </text>
        ))}
      </svg>
    </div>
  );
}

// ─── Horizontal Progress Bar ──────────────────────────────────────────────────
function HBarRow({ label, value, max, color, total }) {
  const pct = total ? (value / total) * 100 : 0;
  return (
    <div className="flex items-center gap-3 mb-3">
      <span className="text-xs text-slate-400 w-24 shrink-0 truncate">{label.replace(/_/g, ' ')}</span>
      <div className="flex-1 bg-slate-800 rounded-full h-2.5 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <span className="text-xs font-semibold text-slate-300 w-8 text-right">{value}</span>
    </div>
  );
}

// ─── KPI Card ─────────────────────────────────────────────────────────────────
function KpiCard({ icon: Icon, label, value, sub, color, trend }) {
  const positive = trend >= 0;
  return (
    <div
      className="rounded-2xl p-5 border flex flex-col gap-3"
      style={{
        background: 'linear-gradient(135deg,#0f172a 60%,#1e293b)',
        borderColor: '#1e293b',
      }}
    >
      <div className="flex items-center justify-between">
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: `${color}20` }}
        >
          <Icon style={{ color }} className="w-5 h-5" />
        </div>
        {trend !== undefined && (
          <span
            className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${
              positive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
            }`}
          >
            {positive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div>
        <p className="text-2xl font-bold text-white">{value}</p>
        <p className="text-sm text-slate-400 mt-0.5">{label}</p>
        {sub && <p className="text-xs text-slate-600 mt-1">{sub}</p>}
      </div>
    </div>
  );
}

// ─── Section Card wrapper ──────────────────────────────────────────────────────
function ChartCard({ title, subtitle, children, className = '' }) {
  return (
    <div
      className={`rounded-2xl border p-5 ${className}`}
      style={{ background: 'linear-gradient(135deg,#0f172a 60%,#1e293b)', borderColor: '#1e293b' }}
    >
      <div className="mb-4">
        <h3 className="font-semibold text-white text-sm">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

// ─── Main Reports Page ────────────────────────────────────────────────────────
export default function Reports() {
  const [repairs, setRepairs] = useState([]);
  const [payments, setPayments] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [rotating, setRotating] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError('');
    Promise.all([
      getAllRepairs().catch(() => ({ data: [] })),
      getAllPayments().catch(() => ({ data: [] })),
      getAllCustomers().catch(() => ({ data: [] })),
    ])
      .then(([r, p, c]) => {
        setRepairs(Array.isArray(r?.data) ? r.data : Array.isArray(r) ? r : []);
        setPayments(Array.isArray(p?.data) ? p.data : Array.isArray(p) ? p : []);
        setCustomers(Array.isArray(c?.data) ? c.data : Array.isArray(c) ? c : []);
      })
      .catch(() => setError('Failed to load report data'))
      .finally(() => setLoading(false));
  }, [refreshKey]);

  const refresh = () => {
    setRotating(true);
    setTimeout(() => setRotating(false), 700);
    setRefreshKey((k) => k + 1);
  };

  // ── derived statistics ─────────────────────────────────────────────────────
  const totalRevenue = payments
    .filter((p) => p.paymentStatus === 'APPROVED')
    .reduce((s, p) => s + Number(p.amount || 0), 0);

  const pendingRevenue = payments
    .filter((p) => p.paymentStatus === 'PENDING')
    .reduce((s, p) => s + Number(p.amount || 0), 0);

  const completedRepairs = repairs.filter((r) => r.repairStatus === 'COMPLETED' || r.repairStatus === 'DELIVERED').length;
  const activeRepairs = repairs.filter((r) => r.repairStatus === 'IN_PROGRESS').length;

  // ── repair status distribution ─────────────────────────────────────────────
  const repairStatusMap = {};
  repairs.forEach((r) => {
    repairStatusMap[r.repairStatus] = (repairStatusMap[r.repairStatus] || 0) + 1;
  });
  const repairStatusData = Object.entries(repairStatusMap).map(([k, v], i) => ({
    label: k.replace(/_/g, ' '),
    value: v,
    color: STATUS_COLORS[k] || CHART_COLORS[i % CHART_COLORS.length],
  }));

  // ── payment status distribution ────────────────────────────────────────────
  const paymentStatusMap = {};
  payments.forEach((p) => {
    paymentStatusMap[p.paymentStatus] = (paymentStatusMap[p.paymentStatus] || 0) + 1;
  });
  const paymentStatusData = Object.entries(paymentStatusMap).map(([k, v], i) => ({
    label: k.replace(/_/g, ' '),
    value: v,
    color: PAYMENT_STATUS_COLORS[k] || CHART_COLORS[i % CHART_COLORS.length],
  }));

  // ── payment method breakdown ───────────────────────────────────────────────
  const methodMap = {};
  payments.forEach((p) => {
    methodMap[p.paymentMethod] = (methodMap[p.paymentMethod] || 0) + Number(p.amount || 0);
  });
  const methodData = Object.entries(methodMap)
    .sort((a, b) => b[1] - a[1])
    .map(([k, v], i) => ({
      label: k.replace(/_/g, ' '),
      value: Math.round(v),
      color: CHART_COLORS[i % CHART_COLORS.length],
    }));

  // ── monthly revenue (last 6 months) ───────────────────────────────────────
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    return {
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      label: d.toLocaleDateString('en-US', { month: 'short' }),
      value: 0,
    };
  });

  payments
    .filter((p) => p.paymentStatus === 'APPROVED' && p.paymentDate)
    .forEach((p) => {
      const d = new Date(p.paymentDate);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const m = months.find((m) => m.key === key);
      if (m) m.value += Number(p.amount || 0);
    });
  months.forEach((m) => (m.value = Math.round(m.value)));

  // ── monthly repair count (last 6 months) ──────────────────────────────────
  const repairMonths = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    return {
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      label: d.toLocaleDateString('en-US', { month: 'short' }),
      value: 0,
    };
  });

  repairs
    .filter((r) => r.receivedDate)
    .forEach((r) => {
      const d = new Date(r.receivedDate);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const m = repairMonths.find((m) => m.key === key);
      if (m) m.value += 1;
    });

  // ── recent activity ────────────────────────────────────────────────────────
  const recentPayments = [...payments]
    .filter((p) => p.paymentDate)
    .sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate))
    .slice(0, 6);

  // ── top repair technicians ─────────────────────────────────────────────────
  const techMap = {};
  repairs.forEach((r) => {
    const name = r.technicianName || r.technicianId || 'Unassigned';
    if (!techMap[name]) techMap[name] = { count: 0, completed: 0 };
    techMap[name].count++;
    if (r.repairStatus === 'COMPLETED' || r.repairStatus === 'DELIVERED') techMap[name].completed++;
  });
  const techData = Object.entries(techMap)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 5)
    .map(([name, v], i) => ({ name, ...v, color: CHART_COLORS[i] }));

  // ── loading ────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-4">
          <div
            className="w-14 h-14 rounded-full border-4 border-teal-500/30 border-t-teal-400 animate-spin"
          />
          <p className="text-slate-400 text-sm">Loading report data…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
          <p className="text-red-400 font-medium">{error}</p>
          <button
            onClick={refresh}
            className="mt-4 px-4 py-2 rounded-xl bg-teal-500/20 text-teal-400 text-sm hover:bg-teal-500/30 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2 text-teal-400 text-sm font-medium mb-1">
            <BarChart2 className="w-4 h-4" />
            Reports & Analytics
          </div>
          <h1 className="text-2xl font-bold text-white">Business Overview</h1>
          <p className="text-slate-400 text-sm mt-1">Real-time insights from your repair shop data</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={refresh}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 text-sm hover:bg-slate-700 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${rotating ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard
          icon={DollarSign}
          label="Total Revenue"
          value={formatCurrency(totalRevenue)}
          sub="Approved payments"
          color="#14b8a6"
          trend={12}
        />
        <KpiCard
          icon={Wrench}
          label="Total Repairs"
          value={repairs.length}
          sub={`${activeRepairs} in progress`}
          color="#8b5cf6"
          trend={8}
        />
        <KpiCard
          icon={Users}
          label="Customers"
          value={customers.length}
          sub="Registered clients"
          color="#06b6d4"
          trend={5}
        />
        <KpiCard
          icon={CreditCard}
          label="Pending Revenue"
          value={formatCurrency(pendingRevenue)}
          sub="Awaiting approval"
          color="#f59e0b"
          trend={-3}
        />
      </div>

      {/* ── Row 2: Donut charts ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Repair Status Donut */}
        <ChartCard title="Repair Status Distribution" subtitle="All-time breakdown by status">
          <div className="flex items-center gap-6 flex-wrap">
            <div className="shrink-0">
              <DonutChart data={repairStatusData} size={180} strokeWidth={30} />
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              {repairStatusData.map((d, i) => (
                <HBarRow
                  key={i}
                  label={d.label}
                  value={d.value}
                  color={d.color}
                  total={repairs.length}
                />
              ))}
            </div>
          </div>
        </ChartCard>

        {/* Payment Status Donut */}
        <ChartCard title="Payment Status Distribution" subtitle="All payments breakdown">
          <div className="flex items-center gap-6 flex-wrap">
            <div className="shrink-0">
              <DonutChart data={paymentStatusData} size={180} strokeWidth={30} />
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              {paymentStatusData.map((d, i) => (
                <HBarRow
                  key={i}
                  label={d.label}
                  value={d.value}
                  color={d.color}
                  total={payments.length}
                />
              ))}
            </div>
          </div>
        </ChartCard>
      </div>

      {/* ── Row 3: Line charts ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ChartCard title="Monthly Revenue" subtitle="Approved payments — last 6 months">
          <LineAreaChart data={months} height={160} color="#14b8a6" />
          <div className="flex justify-between text-xs text-slate-500 mt-2">
            {months.map((m, i) => (
              <span key={i} className="font-medium">
                {m.value > 0 ? formatCurrency(m.value) : '–'}
              </span>
            ))}
          </div>
        </ChartCard>

        <ChartCard title="Monthly Repairs" subtitle="Repairs received — last 6 months">
          <LineAreaChart data={repairMonths} height={160} color="#8b5cf6" />
        </ChartCard>
      </div>

      {/* ── Row 4: Bars + Recent activity ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Payment Method Revenue */}
        <ChartCard title="Revenue by Payment Method" subtitle="Total collected per channel">
          {methodData.length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-8">No payment data</p>
          ) : (
            <div className="space-y-3">
              {methodData.map((d, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ background: d.color }}
                  />
                  <span className="text-xs text-slate-400 w-28 shrink-0 truncate">{d.label}</span>
                  <div className="flex-1 bg-slate-800 rounded-full h-3 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${(d.value / (methodData[0]?.value || 1)) * 100}%`,
                        background: d.color,
                      }}
                    />
                  </div>
                  <span className="text-xs font-bold text-slate-200 w-20 text-right">
                    {formatCurrency(d.value)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </ChartCard>

        {/* Recent Payments */}
        <ChartCard title="Recent Payments" subtitle="Latest 6 transactions">
          {recentPayments.length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-8">No payments found</p>
          ) : (
            <div className="space-y-2">
              {recentPayments.map((p, i) => {
                const statusColor = PAYMENT_STATUS_COLORS[p.paymentStatus] || '#64748b';
                return (
                  <div
                    key={i}
                    className="flex items-center gap-3 p-3 rounded-xl transition-colors"
                    style={{ background: '#1e293b' }}
                  >
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                      style={{ background: `${statusColor}20` }}
                    >
                      <CreditCard style={{ color: statusColor }} className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-slate-200 truncate">
                        {p.paymentMethod?.replace(/_/g, ' ')}
                      </p>
                      <p className="text-xs text-slate-500">
                        {p.paymentDate ? new Date(p.paymentDate).toLocaleDateString() : '—'}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-white">{formatCurrency(p.amount)}</p>
                      <p
                        className="text-xs font-medium"
                        style={{ color: statusColor }}
                      >
                        {p.paymentStatus?.replace(/_/g, ' ')}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ChartCard>
      </div>

      {/* ── Row 5: Bar chart repairs by month + tech table ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ChartCard title="Repairs per Month" subtitle="Volume of repairs received">
          <BarChartSVG data={repairMonths} height={160} color="#06b6d4" />
        </ChartCard>

        {/* Technician Performance */}
        <ChartCard title="Technician Performance" subtitle="Repairs assigned & completed">
          {techData.length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-8">No technician data</p>
          ) : (
            <div className="space-y-3">
              {techData.map((t, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                    style={{ background: t.color }}
                  >
                    {String(t.name).charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between mb-1">
                      <span className="text-xs font-medium text-slate-300 truncate">{t.name}</span>
                      <span className="text-xs text-slate-500">{t.completed}/{t.count}</span>
                    </div>
                    <div className="bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${t.count ? (t.completed / t.count) * 100 : 0}%`,
                          background: t.color,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ChartCard>
      </div>

      {/* ── Summary Stats Bar ── */}
      <div
        className="rounded-2xl border p-5 grid grid-cols-2 md:grid-cols-4 gap-6 text-center"
        style={{ background: 'linear-gradient(135deg,#0f172a 60%,#1e293b)', borderColor: '#1e293b' }}
      >
        {[
          {
            label: 'Completion Rate',
            value: repairs.length
              ? `${Math.round((completedRepairs / repairs.length) * 100)}%`
              : '—',
            color: '#22c55e',
          },
          {
            label: 'Avg. Payment',
            value: payments.length
              ? formatCurrency(payments.reduce((s, p) => s + Number(p.amount || 0), 0) / payments.length)
              : '—',
            color: '#14b8a6',
          },
          {
            label: 'Total Payments',
            value: payments.length,
            color: '#8b5cf6',
          },
          {
            label: 'Cancelled Repairs',
            value: repairs.filter((r) => r.repairStatus === 'CANCELLED').length,
            color: '#ef4444',
          },
        ].map((s, i) => (
          <div key={i}>
            <p className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</p>
            <p className="text-xs text-slate-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
