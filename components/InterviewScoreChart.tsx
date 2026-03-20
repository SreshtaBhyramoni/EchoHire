"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface ChartData {
  date: string;
  score: number;
}

interface Props {
  data: ChartData[];
}

const InterviewScoreChart = ({ data }: Props) => {
  return (
    <div className="w-full h-[360px] bg-dark-200 rounded-2xl p-6 border border-gray-800">
      <h3 className="text-xl font-semibold mb-4">Performance Over Time</h3>

      <ResponsiveContainer width="100%" height="85%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#444" />
          <XAxis dataKey="date" stroke="#ccc" />
          <YAxis stroke="#ccc" domain={[0, 5]} />
          <Tooltip />
          <Line
            type="monotone"
            dataKey="score"
            stroke="#6C63FF"
            strokeWidth={3}
            dot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default InterviewScoreChart;