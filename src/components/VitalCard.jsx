import React from 'react'

const getStatusColor = (value, type) => {
  switch(type) {
    case 'hr':
      if (value < 60 || value > 100) return { border: 'border-yellow-500', text: 'text-yellow-400', bg: 'bg-yellow-500/10' }
      if (value > 120) return { border: 'border-red-500', text: 'text-red-400', bg: 'bg-red-500/10' }
      return { border: 'border-green-500', text: 'text-green-400', bg: 'bg-green-500/10' }
    
    case 'spo2':
      if (value < 94) return { border: 'border-red-500', text: 'text-red-400', bg: 'bg-red-500/10' }
      if (value < 96) return { border: 'border-yellow-500', text: 'text-yellow-400', bg: 'bg-yellow-500/10' }
      return { border: 'border-green-500', text: 'text-green-400', bg: 'bg-green-500/10' }
    
    case 'temp':
      if (value < 36 || value > 38.5) return { border: 'border-red-500', text: 'text-red-400', bg: 'bg-red-500/10' }
      if (value > 37.5) return { border: 'border-yellow-500', text: 'text-yellow-400', bg: 'bg-yellow-500/10' }
      return { border: 'border-green-500', text: 'text-green-400', bg: 'bg-green-500/10' }
    
    case 'movement':
      if (value > 8) return { border: 'border-blue-500', text: 'text-blue-400', bg: 'bg-blue-500/10' }
      return { border: 'border-slate-500', text: 'text-slate-400', bg: 'bg-slate-500/10' }
    
    default:
      return { border: 'border-slate-700', text: 'text-slate-300', bg: 'bg-slate-800' }
  }
}

export const VitalCard = ({ label, value, unit, type }) => {
  const colors = getStatusColor(value, type)
  
  return (
    <div className={`vital-card border-2 ${colors.border} ${colors.bg}`}>
      <div className="vital-label">{label}</div>
      <div className="flex items-baseline">
        <div className={`vital-value ${colors.text}`}>
          {typeof value === 'number' ? value.toFixed(1) : value}
        </div>
        <span className="vital-unit">{unit}</span>
      </div>
      <div className={`text-xs mt-2 ${colors.text} opacity-70`}>
        {colors.text}
      </div>
    </div>
  )
}
