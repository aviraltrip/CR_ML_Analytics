import React from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from 'recharts'

export function CardPerformanceChart({ chartData, height = 380 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={chartData}
        layout="vertical"
        margin={{ top: 8, right: 20, left: 8, bottom: 8 }}
      >
        <XAxis
          type="number"
          stroke="#94a3b8"
          fontSize={11}
          tickLine={false}
          axisLine={{ stroke: 'rgba(148,163,184,0.2)' }}
          tickFormatter={(val) => `${val >= 0 ? '+' : ''}${val}%`}
        />
        <YAxis
          type="category"
          dataKey="name"
          stroke="#cbd5e1"
          fontSize={11}
          tickLine={false}
          axisLine={false}
          width={128}
          interval={0}
        />
        <Tooltip
          cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }}
          contentStyle={{
            backgroundColor: '#1a2234',
            borderColor: 'rgba(148, 163, 184, 0.28)',
            borderRadius: '8px',
            fontSize: '12px',
          }}
          itemStyle={{ color: '#f8fafc' }}
          labelStyle={{ color: '#a5b4fc', fontWeight: 600 }}
          formatter={(value) => [`${value > 0 ? '+' : ''}${value}%`, 'Win Rate Margin']}
        />
        <ReferenceLine x={0} stroke="#64748b" strokeDasharray="3 3" />
        <Bar dataKey="winRateDiff" radius={[0, 4, 4, 0]}>
          {chartData.map((entry, index) => {
            let barColor = '#64748b'
            if (entry.status === 'Underrated') barColor = '#10b981'
            else if (entry.status === 'Strong/Meta') barColor = '#6366f1'
            else if (entry.status === 'Overrated') barColor = '#f43f5e'
            return <Cell key={`cell-${entry.name || index}`} fill={barColor} />
          })}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export default CardPerformanceChart
