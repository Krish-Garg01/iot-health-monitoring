import React from 'react'

const StatusIndicator = ({ status, type }) => {
  let colors = { bg: 'bg-slate-700', text: 'text-slate-300', dot: 'bg-slate-500' }

  if (type === 'xgb') {
    if (status === 'Normal_Active' || status === 'Normal_Rest') {
      colors = { bg: 'bg-green-900/20', text: 'text-green-300', dot: 'bg-green-500' }
    } else if (status === 'Critical_Anomaly') {
      colors = { bg: 'bg-red-900/20', text: 'text-red-300', dot: 'bg-red-500' }
    }
  } else if (type === 'fuzzy') {
    if (status.includes('NORMAL')) {
      colors = { bg: 'bg-green-900/20', text: 'text-green-300', dot: 'bg-green-500' }
    } else if (status.includes('CRITICAL')) {
      colors = { bg: 'bg-red-900/20', text: 'text-red-300', dot: 'bg-red-500' }
    } else if (status.includes('WARNING')) {
      colors = { bg: 'bg-yellow-900/20', text: 'text-yellow-300', dot: 'bg-yellow-500' }
    }
  }

  return (
    <div className={`${colors.bg} border border-slate-700 rounded p-4`}>
      <div className="flex items-center gap-2 mb-2">
        <div className={`w-2 h-2 rounded-full ${colors.dot} animate-pulse`}></div>
        <span className="text-slate-400 text-xs uppercase tracking-wide">{type === 'xgb' ? 'XGBoost Context' : 'Fuzzy Logic'}</span>
      </div>
      <div className={`text-lg font-bold ${colors.text} break-words`}>
        {status}
      </div>
    </div>
  )
}

export const DiagnosticPanel = ({ xgbStatus, fuzzyStatus, data }) => {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <h3 className="text-slate-400 text-xs uppercase tracking-wide font-semibold mb-3">Tier 1: ML Engine</h3>
          <StatusIndicator status={xgbStatus} type="xgb" />
          <div className="text-slate-500 text-xs mt-2 leading-relaxed">
            <p className="mt-1">Correlation of Heart Rate ({data.raw_data.heart_rate.toFixed(1)} BPM) with Movement ({data.raw_data.movement_score.toFixed(2)})</p>
          </div>
        </div>
        
        <div>
          <h3 className="text-slate-400 text-xs uppercase tracking-wide font-semibold mb-3">Tier 2: Environmental Filter</h3>
          <StatusIndicator status={fuzzyStatus} type="fuzzy" />
          <div className="text-slate-500 text-xs mt-2 leading-relaxed">
            <p className="mt-1">Body Temp {data.raw_data.body_temp.toFixed(1)}°C vs Room {data.raw_data.room_temp.toFixed(1)}°C</p>
          </div>
        </div>
      </div>

      <div className="diagnostic-box">
        <h3 className="text-slate-400 text-xs uppercase tracking-wide font-semibold mb-3">Raw Sensor Data</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div>
            <div className="text-slate-500 text-xs">Heart Rate</div>
            <div className="text-green-400 text-lg font-semibold">{data.raw_data.heart_rate.toFixed(1)}</div>
            <div className="text-slate-600 text-xs">bpm</div>
          </div>
          <div>
            <div className="text-slate-500 text-xs">SpO₂</div>
            <div className="text-blue-400 text-lg font-semibold">{data.raw_data.spo2.toFixed(1)}</div>
            <div className="text-slate-600 text-xs">%</div>
          </div>
          <div>
            <div className="text-slate-500 text-xs">Body Temp</div>
            <div className="text-orange-400 text-lg font-semibold">{data.raw_data.body_temp.toFixed(1)}</div>
            <div className="text-slate-600 text-xs">°C</div>
          </div>
          <div>
            <div className="text-slate-500 text-xs">Room Temp</div>
            <div className="text-slate-300 text-lg font-semibold">{data.raw_data.room_temp.toFixed(1)}</div>
            <div className="text-slate-600 text-xs">°C</div>
          </div>
          <div>
            <div className="text-slate-500 text-xs">Movement</div>
            <div className="text-purple-400 text-lg font-semibold">{data.raw_data.movement_score.toFixed(2)}</div>
            <div className="text-slate-600 text-xs">g</div>
          </div>
          <div>
            <div className="text-slate-500 text-xs">Timestamp</div>
            <div className="text-slate-300 text-xs font-mono">{new Date(data.timestamp).toLocaleTimeString()}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
