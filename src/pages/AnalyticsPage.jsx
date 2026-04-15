import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function AnalyticsPage() {
  // Sample analytics data
  const dailyTrends = [
    { time: '00:00', heart_rate: 65, spo2: 98, temp: 36.5 },
    { time: '04:00', heart_rate: 62, spo2: 97, temp: 36.2 },
    { time: '08:00', heart_rate: 72, spo2: 98, temp: 36.8 },
    { time: '12:00', heart_rate: 85, spo2: 97, temp: 37.1 },
    { time: '16:00', heart_rate: 78, spo2: 98, temp: 37.0 },
    { time: '20:00', heart_rate: 68, spo2: 98, temp: 36.5 },
    { time: '24:00', heart_rate: 64, spo2: 97, temp: 36.3 },
  ];

  const weeklyStats = [
    { day: 'Mon', normal: 85, warning: 12, critical: 3 },
    { day: 'Tue', normal: 88, warning: 10, critical: 2 },
    { day: 'Wed', normal: 82, warning: 15, critical: 3 },
    { day: 'Thu', normal: 90, warning: 8, critical: 2 },
    { day: 'Fri', normal: 87, warning: 11, critical: 2 },
    { day: 'Sat', normal: 84, warning: 13, critical: 3 },
    { day: 'Sun', normal: 86, warning: 12, critical: 2 },
  ];

  const modelPerformance = [
    { metric: 'Accuracy', value: 97.6 },
    { metric: 'Precision', value: 97.62 },
    { metric: 'Recall', value: 97.6 },
    { metric: 'F1-Score', value: 97.61 },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Analytics & Reports</h1>
        <p className="text-slate-400">Historical trends and performance metrics</p>
      </div>

      {/* Daily Trends */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-4">24-Hour Vital Trends</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={dailyTrends}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="time" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" />
            <Tooltip
              contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #475569' }}
              labelStyle={{ color: '#e2e8f0' }}
            />
            <Legend />
            <Line type="monotone" dataKey="heart_rate" stroke="#06b6d4" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="spo2" stroke="#10b981" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="temp" stroke="#f59e0b" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Weekly Statistics */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-4">Weekly Health Status Distribution</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={weeklyStats}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="day" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" />
            <Tooltip
              contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #475569' }}
              labelStyle={{ color: '#e2e8f0' }}
            />
            <Legend />
            <Bar dataKey="normal" stackId="a" fill="#10b981" />
            <Bar dataKey="warning" stackId="a" fill="#f59e0b" />
            <Bar dataKey="critical" stackId="a" fill="#ef4444" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Readings', value: '25,480', icon: '📊' },
          { label: 'Avg Heart Rate', value: '72 bpm', icon: '❤️' },
          { label: 'Normal Days', value: '95%', icon: '✅' },
          { label: 'Alerts Generated', value: '127', icon: '⚠️' },
        ].map((stat, idx) => (
          <div key={idx} className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-slate-400 text-sm">{stat.label}</p>
              <span className="text-2xl">{stat.icon}</span>
            </div>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Model Performance */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-4">XGBoost Model Performance</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={modelPerformance} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis type="number" stroke="#94a3b8" />
            <YAxis dataKey="metric" type="category" stroke="#94a3b8" />
            <Tooltip
              contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #475569' }}
              labelStyle={{ color: '#e2e8f0' }}
            />
            <Bar dataKey="value" fill="#06b6d4" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Health Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
          <h3 className="text-lg font-bold text-white mb-4">Overall Health Status</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Excellent</span>
              <div className="w-32 h-2 bg-slate-700 rounded-full overflow-hidden">
                <div className="h-full bg-green-500" style={{ width: '78%' }}></div>
              </div>
              <span className="text-slate-300">78%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Good</span>
              <div className="w-32 h-2 bg-slate-700 rounded-full overflow-hidden">
                <div className="h-full bg-yellow-500" style={{ width: '18%' }}></div>
              </div>
              <span className="text-slate-300">18%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Warning</span>
              <div className="w-32 h-2 bg-slate-700 rounded-full overflow-hidden">
                <div className="h-full bg-red-500" style={{ width: '4%' }}></div>
              </div>
              <span className="text-slate-300">4%</span>
            </div>
          </div>
        </div>

        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
          <h3 className="text-lg font-bold text-white mb-4">Feature Importance</h3>
          <div className="space-y-3">
            {[
              { name: 'Heart Rate', importance: 50.79 },
              { name: 'Movement Score', importance: 47.36 },
              { name: 'Body Temp', importance: 0.94 },
              { name: 'SpO2', importance: 0.90 },
            ].map((feature, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <span className="text-slate-300">{feature.name}</span>
                <div className="w-32 h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-cyan-500"
                    style={{ width: `${Math.min(feature.importance, 100)}%` }}
                  ></div>
                </div>
                <span className="text-slate-300 text-sm">{feature.importance}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
