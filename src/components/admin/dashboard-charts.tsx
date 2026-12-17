"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function VolunteerBarChart({ data }: { data: { month: string; total: number }[] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e4ded5" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#6b6560" }} tickLine={false} axisLine={{ stroke: "#e4ded5" }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#6b6560" }} tickLine={false} axisLine={false} />
          <Tooltip
            cursor={{ fill: "rgba(23,23,23,0.04)" }}
            contentStyle={{ border: "1px solid #e4ded5", borderRadius: 0, fontSize: 12 }}
            labelStyle={{ fontWeight: 700, color: "#171717" }}
            formatter={(value) => [`${value} relawan`, "Pendaftar"]}
          />
          <Bar dataKey="total" fill="#d92332" radius={[0, 0, 0, 0]} maxBarSize={38} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
