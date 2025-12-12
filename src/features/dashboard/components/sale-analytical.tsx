"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const chartData = [
  { year: 2015, desktop: 10, mobile: 5 },
  { year: 2016, desktop: 40, mobile: 20 },
  { year: 2017, desktop: 60, mobile: 30 },
  { year: 2018, desktop: 80, mobile: 50 },
  { year: 2019, desktop: 100, mobile: 75 },
];

export function SaleAnalytical() {
  return (
    <Card className="w-full max-w-sm border p-4 shadow-md">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Sales Analytics</CardTitle>
      </CardHeader>
      <CardContent>
        <LineChart
          width={300}
          height={200}
          data={chartData}
          margin={{ top: 10, right: 20, left: 0, bottom: 0 }}
        >
          <CartesianGrid vertical={false} />
          <XAxis dataKey="year" tickLine={false} />
          <YAxis tickLine={false} axisLine={false} />
          <Tooltip />
          <Legend verticalAlign="top" height={36} />
          <Line
            type="monotone"
            dataKey="desktop"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={{ r: 4 }}
          />
          <Line
            type="monotone"
            dataKey="mobile"
            stroke="#22c55e"
            strokeWidth={2}
            dot={{ r: 4 }}
          />
        </LineChart>
      </CardContent>
    </Card>
  );
}
