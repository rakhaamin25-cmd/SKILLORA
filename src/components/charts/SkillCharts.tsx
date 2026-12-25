"use client";

import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const PALETTE = ["#7E6AE0", "#EC89B0", "#2FA884", "#E5A13B", "#A799EB", "#321652"];

export function SkillRadarChart({
  data,
  height = 290,
}: {
  data: { skill: string; score: number }[];
  height?: number;
}) {
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer>
        <RadarChart data={data}>
          <PolarGrid stroke="#E4DCF4" />
          <PolarAngleAxis dataKey="skill" tick={{ fill: "#4B4266", fontSize: 11, fontWeight: 600 }} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: "#958BB0", fontSize: 10 }} />
          <Radar
            name="Score"
            dataKey="score"
            stroke="#7E6AE0"
            strokeWidth={2.5}
            fill="#EC89B0"
            fillOpacity={0.34}
          />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: "1px solid #E2DAF4",
              boxShadow: "0 8px 24px rgba(68,34,127,0.1)",
              fontSize: 12,
            }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ProgressLineChart({
  data,
  lines,
  height = 260,
}: {
  data: Record<string, string | number>[];
  lines: { key: string; name: string; color: string }[];
  height?: number;
}) {
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#EFEAF9" />
          <XAxis dataKey="date" tick={{ fill: "#6C5D85", fontSize: 11 }} />
          <YAxis domain={[0, 100]} tick={{ fill: "#6C5D85", fontSize: 11 }} />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: "1px solid #E2DAF4",
              fontSize: 12,
            }}
          />
          {lines.map((l) => (
            <Line
              key={l.key}
              type="monotone"
              dataKey={l.key}
              name={l.name}
              stroke={l.color}
              strokeWidth={2.5}
              dot={{ r: 3.5 }}
              activeDot={{ r: 5 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SimpleBarChart({
  data,
  dataKey = "value",
  nameKey = "name",
  color = "#7E6AE0",
  height = 250,
}: {
  data: Record<string, string | number>[];
  dataKey?: string;
  nameKey?: string;
  color?: string;
  height?: number;
}) {
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#EFEAF9" vertical={false} />
          <XAxis dataKey={nameKey} tick={{ fill: "#6C5D85", fontSize: 11 }} />
          <YAxis tick={{ fill: "#6C5D85", fontSize: 11 }} />
          <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E2DAF4", fontSize: 12 }} />
          <Bar dataKey={dataKey} fill={color} radius={[8, 8, 0, 0]} maxBarSize={46} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DistributionPieChart({
  data,
  height = 240,
}: {
  data: { name: string; value: number }[];
  height?: number;
}) {
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={52}
            outerRadius={82}
            paddingAngle={4}
            dataKey="value"
          >
            {data.map((_, i) => (
              <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
            ))}
          </Pie>
          <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E2DAF4", fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
