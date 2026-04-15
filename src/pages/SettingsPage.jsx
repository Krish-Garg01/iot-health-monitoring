import { useState } from 'react';

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    theme: 'dark',
    updateInterval: 1000,
    chartHistory: 60,
    alertsEnabled: true,
    soundAlerts: false,
    emailNotifications: true,
    thresholds: {
      heartRateHigh: 100,
      heartRateLow: 60,
      spo2Low: 95,
      tempHigh: 38,
      tempLow: 36,
    },
  });

  const [savedMessage, setSavedMessage] = useState('');

  const handleSave = () => {
    setSavedMessage('✅ Settings saved successfully!');
    setTimeout(() => setSavedMessage(''), 3000);
  };

  const handleChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleThresholdChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      thresholds: {
        ...prev.thresholds,
        [key]: Number(value),
      },
    }));
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">System Settings</h1>
        <p className="text-slate-400">Configure dashboard and monitoring preferences</p>
      </div>

      {/* Saved Message */}
      {savedMessage && (
        <div className="p-4 bg-green-900/30 border border-green-700/50 rounded-lg text-green-400">
          {savedMessage}
        </div>
      )}

      {/* General Settings */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-8">
        <h2 className="text-2xl font-bold text-white mb-6">General Settings</h2>
        <div className="space-y-6">
          {/* Theme Selection */}
          <div>
            <label className="text-slate-300 font-semibold block mb-3">Theme</label>
            <div className="flex gap-4">
              {['dark', 'light'].map(theme => (
                <label key={theme} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="theme"
                    value={theme}
                    checked={settings.theme === theme}
                    onChange={(e) => handleChange('theme', e.target.value)}
                    className="w-4 h-4"
                  />
                  <span className="text-slate-300 capitalize">{theme} Mode</span>
                </label>
              ))}
            </div>
          </div>

          {/* Update Interval */}
          <div>
            <label className="text-slate-300 font-semibold block mb-3">
              Data Update Interval: <span className="text-cyan-400">{settings.updateInterval}ms</span>
            </label>
            <input
              type="range"
              min="500"
              max="5000"
              step="500"
              value={settings.updateInterval}
              onChange={(e) => handleChange('updateInterval', Number(e.target.value))}
              className="w-full"
            />
            <p className="text-slate-400 text-sm mt-2">Faster updates = higher CPU usage</p>
          </div>

          {/* Chart History */}
          <div>
            <label className="text-slate-300 font-semibold block mb-3">
              Chart History: <span className="text-cyan-400">{settings.chartHistory} seconds</span>
            </label>
            <input
              type="range"
              min="30"
              max="120"
              step="10"
              value={settings.chartHistory}
              onChange={(e) => handleChange('chartHistory', Number(e.target.value))}
              className="w-full"
            />
            <p className="text-slate-400 text-sm mt-2">How much historical data to display on charts</p>
          </div>
        </div>
      </div>

      {/* Notification Settings */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-8">
        <h2 className="text-2xl font-bold text-white mb-6">Notification Preferences</h2>
        <div className="space-y-4">
          {[
            { key: 'alertsEnabled', label: 'Enable Alerts', icon: '🔔' },
            { key: 'soundAlerts', label: 'Sound Alerts', icon: '🔊' },
            { key: 'emailNotifications', label: 'Email Notifications', icon: '📧' },
          ].map(item => (
            <label key={item.key} className="flex items-center gap-4 p-4 bg-slate-700/30 rounded-lg cursor-pointer hover:bg-slate-700/50 transition">
              <input
                type="checkbox"
                checked={settings[item.key]}
                onChange={(e) => handleChange(item.key, e.target.checked)}
                className="w-5 h-5 rounded"
              />
              <span className="text-2xl">{item.icon}</span>
              <span className="text-white font-semibold flex-1">{item.label}</span>
              <span className={settings[item.key] ? 'text-green-400' : 'text-slate-400'}>
                {settings[item.key] ? '✓ On' : '○ Off'}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Vital Sign Thresholds */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-8">
        <h2 className="text-2xl font-bold text-white mb-6">Alert Thresholds</h2>
        <p className="text-slate-400 mb-6">Set alert thresholds for vital sign anomalies</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Heart Rate Thresholds */}
          <div className="space-y-4">
            <div>
              <label className="text-slate-300 font-semibold block mb-2">
                Heart Rate High Threshold: <span className="text-red-400">{settings.thresholds.heartRateHigh} bpm</span>
              </label>
              <input
                type="range"
                min="80"
                max="140"
                step="5"
                value={settings.thresholds.heartRateHigh}
                onChange={(e) => handleThresholdChange('heartRateHigh', e.target.value)}
                className="w-full"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-2">
                Heart Rate Low Threshold: <span className="text-blue-400">{settings.thresholds.heartRateLow} bpm</span>
              </label>
              <input
                type="range"
                min="40"
                max="80"
                step="5"
                value={settings.thresholds.heartRateLow}
                onChange={(e) => handleThresholdChange('heartRateLow', e.target.value)}
                className="w-full"
              />
            </div>
          </div>

          {/* SpO2 & Temperature Thresholds */}
          <div className="space-y-4">
            <div>
              <label className="text-slate-300 font-semibold block mb-2">
                SpO2 Low Threshold: <span className="text-blue-400">{settings.thresholds.spo2Low}%</span>
              </label>
              <input
                type="range"
                min="88"
                max="98"
                step="1"
                value={settings.thresholds.spo2Low}
                onChange={(e) => handleThresholdChange('spo2Low', e.target.value)}
                className="w-full"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-2">
                Body Temp High Threshold: <span className="text-red-400">{settings.thresholds.tempHigh}°C</span>
              </label>
              <input
                type="range"
                min="37"
                max="40"
                step="0.5"
                value={settings.thresholds.tempHigh}
                onChange={(e) => handleThresholdChange('tempHigh', e.target.value)}
                className="w-full"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-2">
                Body Temp Low Threshold: <span className="text-blue-400">{settings.thresholds.tempLow}°C</span>
              </label>
              <input
                type="range"
                min="35"
                max="36.5"
                step="0.5"
                value={settings.thresholds.tempLow}
                onChange={(e) => handleThresholdChange('tempLow', e.target.value)}
                className="w-full"
              />
            </div>
          </div>
        </div>
      </div>

      {/* System Information */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-8">
        <h2 className="text-2xl font-bold text-white mb-6">System Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            { label: 'App Version', value: '1.0.0' },
            { label: 'Backend API', value: 'http://localhost:8000' },
            { label: 'Frontend Version', value: 'React 18.2.0' },
            { label: 'Database', value: 'Connected' },
            { label: 'Last Updated', value: '2024-04-14' },
            { label: 'License', value: 'MIT' },
          ].map((item, idx) => (
            <div key={idx} className="p-4 bg-slate-700/30 rounded-lg">
              <p className="text-slate-400 text-sm mb-1">{item.label}</p>
              <p className="text-white font-semibold">{item.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4">
        <button
          onClick={handleSave}
          className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold rounded-lg transition"
        >
          💾 Save Settings
        </button>
        <button
          onClick={() => window.location.reload()}
          className="px-8 py-3 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-lg transition"
        >
          🔄 Reset to Default
        </button>
      </div>
    </div>
  );
}
