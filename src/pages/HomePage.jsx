export default function HomePage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">Welcome to HealthAI Monitor</h1>
        <p className="text-slate-400 text-lg">Context-Aware Smart Health Monitoring System</p>
      </div>

      {/* Project Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 hover:border-cyan-500/50 transition">
          <div className="text-4xl mb-3">🏥</div>
          <h3 className="text-xl font-bold text-white mb-2">Real-Time Monitoring</h3>
          <p className="text-slate-400">
            Continuous health monitoring with vital sign tracking including heart rate, oxygen saturation, body temperature, and movement patterns.
          </p>
        </div>

        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 hover:border-cyan-500/50 transition">
          <div className="text-4xl mb-3">🤖</div>
          <h3 className="text-xl font-bold text-white mb-2">AI-Powered Analysis</h3>
          <p className="text-slate-400">
            Advanced machine learning with XGBoost classifier and fuzzy logic engine for intelligent health context detection.
          </p>
        </div>

        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 hover:border-cyan-500/50 transition">
          <div className="text-4xl mb-3">📡</div>
          <h3 className="text-xl font-bold text-white mb-2">IoT Integration</h3>
          <p className="text-slate-400">
            Seamless hardware integration with ESP32 microcontroller and multiple medical-grade sensors for accurate data collection.
          </p>
        </div>

        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 hover:border-cyan-500/50 transition">
          <div className="text-4xl mb-3">📊</div>
          <h3 className="text-xl font-bold text-white mb-2">Analytics & Insights</h3>
          <p className="text-slate-400">
            Comprehensive analytics dashboard with historical trends, pattern analysis, and predictive health insights.
          </p>
        </div>
      </div>

      {/* Key Features */}
      <div className="bg-slate-800/30 border border-slate-700 rounded-xl p-8">
        <h2 className="text-2xl font-bold text-white mb-6">Key Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            '✅ Real-time vital sign monitoring',
            '✅ AI-based health context classification',
            '✅ Automated fever detection system',
            '✅ Alert system for critical conditions',
            '✅ 60-second rolling chart history',
            '✅ Patient profile management',
            '✅ Historical data analytics',
            '✅ Multi-sensor hardware support',
          ].map((feature, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <span className="text-cyan-400 text-lg">{feature.split(' ')[0]}</span>
              <span className="text-slate-300">{feature.slice(3)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Sensors Overview */}
      <div className="bg-slate-800/30 border border-slate-700 rounded-xl p-8">
        <h2 className="text-2xl font-bold text-white mb-6">Supported Sensors</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[
            { icon: '❤️', name: 'Heart Rate', sensor: 'MAX30100' },
            { icon: '🫁', name: 'SpO2', sensor: 'MAX30100' },
            { icon: '🌡️', name: 'Body Temp', sensor: 'DS18B20' },
            { icon: '🌍', name: 'Room Temp', sensor: 'DHT11' },
            { icon: '💨', name: 'Humidity', sensor: 'DHT11' },
            { icon: '🏃', name: 'Movement', sensor: 'MPU6050' },
          ].map((sensor, idx) => (
            <div key={idx} className="bg-slate-700/50 rounded-lg p-4 text-center">
              <div className="text-3xl mb-2">{sensor.icon}</div>
              <p className="text-white font-semibold text-sm">{sensor.name}</p>
              <p className="text-slate-400 text-xs mt-1">{sensor.sensor}</p>
            </div>
          ))}
        </div>
      </div>

      {/* System Architecture */}
      <div className="bg-slate-800/30 border border-slate-700 rounded-xl p-8">
        <h2 className="text-2xl font-bold text-white mb-6">System Architecture</h2>
        <div className="space-y-3">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-lg flex items-center justify-center text-white font-bold">1</div>
            <div>
              <p className="text-white font-semibold">Hardware Layer (ESP32)</p>
              <p className="text-slate-400 text-sm">Collects sensor data every 1 second</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-lg flex items-center justify-center text-white font-bold">2</div>
            <div>
              <p className="text-white font-semibold">Backend API (FastAPI)</p>
              <p className="text-slate-400 text-sm">Processes data and runs ML models</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-lg flex items-center justify-center text-white font-bold">3</div>
            <div>
              <p className="text-white font-semibold">Frontend Dashboard (React)</p>
              <p className="text-slate-400 text-sm">Real-time visualization and user interface</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
