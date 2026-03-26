"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";

const data = [
  { month: "Oct", profit: 95000 },
  { month: "Nov", profit: 82000 },
  { month: "Dec", profit: 128000 },
  { month: "Jan", profit: 110000 },
  { month: "Feb", profit: 145000 },
  { month: "Mar", profit: 132000 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3 text-sm">
        <p className="font-semibold text-gray-900 mb-1">{label}</p>
        <p className="text-success-600">Profit: ₹{(payload[0].value / 1000).toFixed(0)}K</p>
      </div>
    );
  }
  return null;
};

export function ProfitChart() {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
        <defs>
          <linearGradient id="profitGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#22c55e" stopOpacity={0.15} />
            <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}K`} />
        <Tooltip content={<CustomTooltip />} />
        <Area type="monotone" dataKey="profit" stroke="#22c55e" strokeWidth={2.5} fill="url(#profitGradient)" dot={{ fill: "#22c55e", r: 4 }} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
