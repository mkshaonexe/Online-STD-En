import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, LabelList } from 'recharts';

interface SubjectData {
  name: string;
  minutes: number;
  color: string;
}

interface SubjectPieChartProps {
  data: SubjectData[];
}

const SubjectPieChart: React.FC<SubjectPieChartProps> = ({ data }) => {
  // Calculate total minutes
  const total = data.reduce((sum, d) => sum + d.minutes, 0);
  // Custom label renderer for percentage
  const renderCustomizedLabel = (props: any) => {
    const { cx, cy, midAngle, innerRadius, outerRadius, percent, index } = props;
    const RADIAN = Math.PI / 180;
    // Increase label distance and adjust position for better spacing
    const radius = outerRadius + 44; // was 28, now further out
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    if (percent === 0) return null;
    return (
      <text
        x={x}
        y={y}
        fill={data[index].color}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={12}
        fontWeight="bold"
        style={{ pointerEvents: 'none' }}
      >
        {`${data[index].name} ${Math.round(percent * 100)}%`}
      </text>
    );
  };
  return (
    <div className="h-48 sm:h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={30}
            outerRadius={60}
            paddingAngle={2}
            dataKey="minutes"
            label={renderCustomizedLabel}
            isAnimationActive={false}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip 
            formatter={(value: number) => [`${value} minutes`, 'Study Time']}
            contentStyle={{
              backgroundColor: 'hsl(var(--background))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px',
              fontSize: '12px'
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SubjectPieChart;
