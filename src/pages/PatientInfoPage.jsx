import { useState, useEffect } from 'react';
import { generateRandomPatient } from '../utils/patientGenerator';

export default function PatientInfoPage({ patient: initialPatient }) {
  const [isEditing, setIsEditing] = useState(false);
  const [patient, setPatient] = useState(initialPatient || generateRandomPatient());

  useEffect(() => {
    if (initialPatient) {
      setPatient(initialPatient);
    }
  }, [initialPatient]);

  const currentPatient = patient || {
    name: 'John Doe',
    id: 'PT-0000',
    age: 0,
    gender: 'Unknown',
    bloodType: 'O+',
    status: 'Active',
    enrollment_date: new Date().toISOString().split('T')[0],
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Patient Information</h1>
          <p className="text-slate-400">Current monitoring patient</p>
        </div>
        <button
          onClick={() => {
            setPatient(generateRandomPatient());
          }}
          className="px-6 py-2 rounded-lg font-semibold transition bg-blue-600 hover:bg-blue-700 text-white"
        >
          🔄 New Patient
        </button>
      </div>

      {/* Patient Card */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-8">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full flex items-center justify-center">
              <span className="text-5xl">👤</span>
            </div>
            <div>
              <h2 className="text-3xl font-bold text-white">{currentPatient.name}</h2>
              <p className="text-slate-400 text-lg">ID: {currentPatient.id}</p>
              <div className="flex items-center gap-4 mt-3">
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  currentPatient.status === 'Active'
                    ? 'bg-green-900/30 text-green-400'
                    : 'bg-red-900/30 text-red-400'
                }`}>
                  {currentPatient.status}
                </span>
                <span className="text-slate-400 text-sm">Enrolled: {currentPatient.enrollment_date}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Basic Info Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8 pb-8 border-b border-slate-700">
          {[
            { label: 'Age', value: `${currentPatient.age} years`, icon: '📅' },
            { label: 'Gender', value: currentPatient.gender, icon: '👤' },
            { label: 'Blood Type', value: currentPatient.bloodType, icon: '🩸' },
            { label: 'Status', value: 'Monitoring', icon: '✅' },
          ].map((item, idx) => (
            <div key={idx}>
              <p className="text-slate-400 text-sm mb-2 flex items-center gap-2">
                <span>{item.icon}</span> {item.label}
              </p>
              <p className="text-white font-semibold text-lg">{item.value}</p>
            </div>
          ))}
        </div>

        {/* Generic Medical Info */}
        <div className="mb-8">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <span>📋</span> Medical Profile
          </h3>
          <div className="space-y-3">
            <div className="p-4 bg-slate-700/30 rounded-lg">
              <p className="text-slate-400 text-sm mb-1">Note</p>
              <p className="text-slate-300">This patient profile is randomly generated to demonstrate system testing with multiple patients. Upload actual patient records in production.</p>
            </div>
          </div>
        </div>

        {/* Monitoring Status */}
        <div className="pt-8 border-t border-slate-700">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <span>📡</span> Monitoring Status
          </h3>
          <div className="bg-slate-700/30 rounded-lg p-4 space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-300">Device Connection</span>
                <span className="text-green-400 font-semibold">● Connected</span>
              </div>
              <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                <div className="h-full bg-green-500" style={{ width: '100%' }}></div>
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-300">Data Sync</span>
                <span className="text-green-400 font-semibold">Real-time</span>
              </div>
              <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                <div className="h-full bg-green-500" style={{ width: '100%' }}></div>
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-300">Battery Level</span>
                <span className="text-yellow-400 font-semibold">78%</span>
              </div>
              <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                <div className="h-full bg-yellow-500" style={{ width: '78%' }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Vital Sign Ranges */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">Standard Vital Sign Ranges</h3>
        <div className="space-y-3">
          {[
            { name: 'Heart Rate', normal: '60-100 bpm', icon: '❤️' },
            { name: 'SpO2', normal: '95-100%', icon: '🫁' },
            { name: 'Body Temp', normal: '36.5-37.5°C', icon: '🌡️' },
            { name: 'Blood Pressure', normal: '<120/80 mmHg', icon: '📊' },
          ].map((metric, idx) => (
            <div key={idx} className="flex items-center justify-between p-3 bg-slate-700/20 rounded-lg">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{metric.icon}</span>
                <span className="text-slate-300">{metric.name}</span>
              </div>
              <span className="text-cyan-400 font-semibold">{metric.normal}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
