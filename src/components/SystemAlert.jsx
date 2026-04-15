import React from 'react'

const alertStyles = {
  'NORMAL': {
    bg: 'bg-green-900/30',
    border: 'border-green-500',
    text: 'text-green-300',
    icon: '✓',
    animate: false
  },
  'WARNING': {
    bg: 'bg-yellow-900/30',
    border: 'border-yellow-500',
    text: 'text-yellow-300',
    icon: '⚠',
    animate: false
  },
  'CRITICAL MEDICAL ALERT': {
    bg: 'bg-red-900/30',
    border: 'border-red-500',
    text: 'text-red-300',
    icon: '!',
    animate: true
  }
}

export const SystemAlert = ({ status }) => {
  const style = alertStyles[status] || alertStyles['NORMAL']
  
  return (
    <div className={`
      fixed top-0 left-0 right-0 z-50
      ${style.bg} border-b-2 ${style.border}
      transition-all duration-300
      ${style.animate ? 'animate-flash' : ''}
    `}>
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-4">
        <div className={`
          text-2xl font-bold ${style.text}
          ${style.animate ? 'animate-pulse' : ''}
        `}>
          {style.icon}
        </div>
        <div>
          <div className={`text-lg font-bold ${style.text}`}>
            {status}
          </div>
          <div className="text-slate-400 text-sm">
            {status === 'CRITICAL MEDICAL ALERT' && 'Immediate medical attention required'}
            {status === 'WARNING' && 'System detected potential health concern'}
            {status === 'NORMAL' && 'All vital signs within normal parameters'}
          </div>
        </div>
      </div>
    </div>
  )
}
