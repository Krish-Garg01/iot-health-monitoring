import { useState } from 'react';
import { VitalCard } from '../components/VitalCard';
import { HealthChart } from '../components/HealthChart';
import { SystemAlert } from '../components/SystemAlert';
import { DiagnosticPanel } from '../components/DiagnosticPanel';
import { useMockData } from '../hooks/useMockData';

export default function DashboardPage() {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const { data: mockData } = useMockData(isMonitoring ? 1000 : null);

  if (!isMonitoring) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <div className="text-center space-y-6">
          <div className="text-6xl">🏥</div>
          <h1 className="text-3xl font-bold text-white">Start Patient Monitoring</h1>
          <p className="text-slate-400 text-lg max-w-md">
            Click below to begin real-time monitoring of patient vital signs and health metrics.
          </p>
          <button
            onClick={() => setIsMonitoring(true)}
            className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold rounded-lg transition transform hover:scale-105"
          >
            Start Monitoring
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Stop Button */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Real-Time Monitoring</h1>
          <p className="text-slate-400">Health Monitoring System</p>
        </div>
        <button
          onClick={() => setIsMonitoring(false)}
          className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition"
        >
          Stop Monitoring
        </button>
      </div>

      {/* System Alert */}
      {mockData && <SystemAlert status={mockData.final_system_alert} />}

      {/* Vital Cards Grid */}
      {mockData && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <VitalCard
            label="Heart Rate"
            value={mockData.raw_data.heart_rate}
            unit="bpm"
            type="hr"
          />
          <VitalCard
            label="Oxygen Saturation"
            value={mockData.raw_data.spo2}
            unit="%"
            type="spo2"
          />
          <VitalCard
            label="Body Temperature"
            value={mockData.raw_data.body_temp}
            unit="°C"
            type="temp"
          />
          <VitalCard
            label="Movement Score"
            value={mockData.raw_data.movement_score}
            unit="g"
            type="movement"
          />
        </div>
      )}

      {/* Charts */}
      {mockData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Heart Rate Trend</h3>
            <p className="text-slate-400 text-sm">Real-time monitoring active</p>
          </div>
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Movement Score Trend</h3>
            <p className="text-slate-400 text-sm">Real-time monitoring active</p>
          </div>
        </div>
      )}

      {/* Diagnostic Panel */}
      {mockData && (
        <DiagnosticPanel
          xgbStatus={mockData.xgb_context_status}
          fuzzyStatus={mockData.fuzzy_fever_status}
          data={mockData}
        />
      )}
    </div>
  );
}
