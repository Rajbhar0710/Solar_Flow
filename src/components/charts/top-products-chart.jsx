"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const data = [
  { name: "Solar Panel 400W", sales: 145 },
  { name: "Inverter 5kW", sales: 98 },
  { name: "Battery 100Ah", sales: 87 },
  { name: "Solar Panel 250W", sales: 76 },
  { name: "Charge Controller", sales: 62 },
];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3 text-sm">
        <p className="text-primary-600 font-semibold">{payload[0].value} units</p>
      </div>
    );
  }
  return null;
};

export function TopProductsChart() {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
        <XAxis type="number" tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
        <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: "#374151" }} axisLine={false} tickLine={false} width={120} />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="sales" fill="#6366f1" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
