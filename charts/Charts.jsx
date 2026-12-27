'use client';

import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, PieChart, Pie,
  Legend, CartesianGrid, AreaChart, Area, LineChart, Line,
} from 'recharts';
import { toBn, bnNumber } from '@/lib/format';

const GREEN = '#1B5E20';
const GREEN_LT = '#2E7D32';
const GOLD = '#F9A825';
const RED = '#c0392b';
const BLUE = '#297aa3';
const PIE_COLORS = [GREEN, GOLD, BLUE, '#C0A030', GREEN_LT];

const axisTick = { fill: '#616161', fontSize: 12, fontFamily: 'var(--font-hind)' };

function TooltipBox({ active, payload, label, money }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-hairline bg-white/95 px-3 py-2 text-sm shadow-lift backdrop-blur">
      {label && <div className="mb-1 font-semibold text-ink">{label}</div>}
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 text-ink-soft">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color || p.fill }} />
          {p.name}: <strong>{money ? `৳${bnNumber(p.value)}` : toBn(p.value)}</strong>
        </div>
      ))}
    </div>
  );
}

/* Income vs Expense vs Balance — vertical bars */
export function IncomeExpenseBar({ income, expense, balance }) {
  const data = [
    { name: 'মোট আয়', value: income, fill: GREEN },
    { name: 'মোট ব্যয়', value: expense, fill: RED },
    { name: 'ব্যালেন্স', value: balance, fill: BLUE },
  ];
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 10, right: 8, bottom: 0, left: -8 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ece9df" />
        <XAxis dataKey="name" tick={axisTick} axisLine={false} tickLine={false} />
        <YAxis tick={axisTick} axisLine={false} tickLine={false} tickFormatter={(v) => toBn(v / 1000) + 'K'} />
        <Tooltip content={<TooltipBox money />} cursor={{ fill: 'rgba(27,94,32,0.04)' }} />
        <Bar dataKey="value" name="পরিমাণ" radius={[8, 8, 0, 0]} maxBarSize={70}>
          {data.map((d) => <Cell key={d.name} fill={d.fill} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

/* Income sources — donut (innerRadius=0 → full pie) */
export function IncomeSourcePie({ data, innerRadius = 60, outerLabels = false }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="label"
          cx="50%"
          cy="50%"
          innerRadius={innerRadius}
          outerRadius={outerLabels ? 90 : 100}
          paddingAngle={innerRadius ? 3 : 1}
          stroke="none"
          label={outerLabels ? ({ label }) => label : false}
          labelLine={outerLabels}
        >
          {data.map((d, i) => <Cell key={d.label} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
        </Pie>
        <Tooltip content={<TooltipBox money />} />
        <Legend
          formatter={(value) => <span style={{ color: '#3a3a3a', fontSize: 13 }}>{value}</span>}
          iconType="circle"
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

/* Monthly registration — line with gold dots (reference style) */
export function MonthlyRegLine({ data }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ top: 14, right: 18, bottom: 0, left: -16 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ece9df" />
        <XAxis dataKey="label" tick={axisTick} axisLine={false} tickLine={false} />
        <YAxis tick={axisTick} axisLine={false} tickLine={false} tickFormatter={(v) => toBn(v)} />
        <Tooltip content={<TooltipBox />} cursor={{ stroke: '#cdcdcd', strokeDasharray: '4 4' }} />
        <Line
          type="monotone"
          dataKey="count"
          name="রেজিস্ট্রেশন"
          stroke={GREEN}
          strokeWidth={2.5}
          dot={{ r: 5, fill: GOLD, stroke: GREEN, strokeWidth: 2 }}
          activeDot={{ r: 6, fill: GOLD, stroke: GREEN, strokeWidth: 2 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

/* Monthly registration — area */
export function MonthlyRegArea({ data }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 10, right: 10, bottom: 0, left: -16 }}>
        <defs>
          <linearGradient id="regFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={GREEN_LT} stopOpacity={0.35} />
            <stop offset="100%" stopColor={GREEN_LT} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ece9df" />
        <XAxis dataKey="label" tick={axisTick} axisLine={false} tickLine={false} />
        <YAxis tick={axisTick} axisLine={false} tickLine={false} tickFormatter={(v) => toBn(v)} />
        <Tooltip content={<TooltipBox />} />
        <Area type="monotone" dataKey="count" name="রেজিস্ট্রেশন" stroke={GREEN} strokeWidth={2.5} fill="url(#regFill)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}

/* Expense breakdown — horizontal red bars (reference style) */
export function ExpenseHBar({ data }) {
  return (
    <ResponsiveContainer width="100%" height={Math.max(200, data.length * 46)}>
      <BarChart layout="vertical" data={data} margin={{ top: 6, right: 18, bottom: 0, left: 8 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#ece9df" />
        <XAxis type="number" tick={axisTick} axisLine={false} tickLine={false} tickFormatter={(v) => toBn(v / 1000) + 'K'} />
        <YAxis type="category" dataKey="name" tick={axisTick} axisLine={false} tickLine={false} width={96} />
        <Tooltip content={<TooltipBox money />} cursor={{ fill: 'rgba(192,57,43,0.06)' }} />
        <Bar dataKey="value" name="পরিমাণ" fill={RED} radius={[0, 6, 6, 0]} maxBarSize={26} />
      </BarChart>
    </ResponsiveContainer>
  );
}

/* Income breakdown — horizontal green bars */
export function IncomeHBar({ data }) {
  return (
    <ResponsiveContainer width="100%" height={Math.max(200, data.length * 46)}>
      <BarChart layout="vertical" data={data} margin={{ top: 6, right: 18, bottom: 0, left: 8 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#ece9df" />
        <XAxis type="number" tick={axisTick} axisLine={false} tickLine={false} tickFormatter={(v) => toBn(v / 1000) + 'K'} />
        <YAxis type="category" dataKey="name" tick={axisTick} axisLine={false} tickLine={false} width={96} />
        <Tooltip content={<TooltipBox money />} cursor={{ fill: 'rgba(27,94,32,0.06)' }} />
        <Bar dataKey="value" name="পরিমাণ" fill={GREEN} radius={[0, 6, 6, 0]} maxBarSize={26} />
      </BarChart>
    </ResponsiveContainer>
  );
}

/* Batch participation — grouped bars */
export function BatchBar({ data }) {
  const formatted = data.map((d) => ({ ...d, yearBn: toBn(d.year) }));
  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart data={formatted} margin={{ top: 10, right: 8, bottom: 0, left: -10 }} barGap={2}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ece9df" />
        <XAxis dataKey="yearBn" tick={axisTick} axisLine={false} tickLine={false} />
        <YAxis tick={axisTick} axisLine={false} tickLine={false} tickFormatter={(v) => toBn(v)} />
        <Tooltip content={<TooltipBox />} cursor={{ fill: 'rgba(27,94,32,0.04)' }} />
        <Legend formatter={(v) => <span style={{ color: '#3a3a3a', fontSize: 13 }}>{v}</span>} iconType="circle" />
        <Bar dataKey="totalMembers" name="মোট সদস্য" fill="#cde3ce" radius={[6, 6, 0, 0]} maxBarSize={26} />
        <Bar dataKey="registeredMembers" name="রেজিস্ট্রেশন" fill={GREEN} radius={[6, 6, 0, 0]} maxBarSize={26} />
        <Bar dataKey="attendance" name="উপস্থিতি" fill={GOLD} radius={[6, 6, 0, 0]} maxBarSize={26} />
      </BarChart>
    </ResponsiveContainer>
  );
}
