import React from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 border border-slate-700 rounded p-3 shadow-lg">
        <p className="text-slate-300 text-sm">
          {payload[0].name}: <span className={`font-bold ${payload[0].color === '#22c55e' ? 'text-green-400' : 'text-blue-400'}`}>
            {payload[0].value.toFixed(1)}
          </span>
        </p>
      </div>
    )
  }
  return null
}

export const HealthChart = ({ data, dataKey, color, label, yDomain }) => {
  const chartData = data.map(point => ({
    time: new Date(point.at).toLocaleTimeString(),
    [dataKey]: point[dataKey]
  }))

  return (
    <div className="chart-container h-80 w-full">
      <h3 className="text-slate-300 text-sm font-semibold mb-4 uppercase tracking-wide">{label}</h3>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis 
            dataKey="time" 
            stroke="#94a3b8"
            tick={{ fill: '#94a3b8', fontSize: 12 }}
            interval={Math.max(0, Math.floor(chartData.length / 6))}
          />
          <YAxis 
            stroke="#94a3b8"
            tick={{ fill: '#94a3b8', fontSize: 12 }}
            domain={yDomain}
          />
          <Tooltip content={<CustomTooltip />} />
          <Line 
            type="monotone" 
            dataKey={dataKey} 
            stroke={color}
            dot={false}
            strokeWidth={2}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
