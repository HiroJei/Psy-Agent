'use client'

import { useState } from 'react'
import { Shield, Bell, Sliders } from 'lucide-react'

export default function SettingsPage() {
  const [paused, setPaused] = useState(false)
  const [notifications, setNotifications] = useState(true)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Settings</h1>

        <div className="space-y-6">
          <div className="bg-white border rounded-xl p-6">
            <div className="flex items-center space-x-3 mb-4">
              <Shield className="h-5 w-5 text-purple-600" />
              <h2 className="text-lg font-semibold text-gray-900">Global Controls</h2>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">Pause all agents</p>
                <p className="text-sm text-gray-600">Temporarily stop autonomous executions</p>
              </div>
              <button
                onClick={() => setPaused(!paused)}
                className={`px-4 py-2 rounded-lg text-white ${paused ? 'bg-emerald-600' : 'bg-yellow-600'}`}
              >
                {paused ? 'Resume' : 'Pause'}
              </button>
            </div>
          </div>

          <div className="bg-white border rounded-xl p-6">
            <div className="flex items-center space-x-3 mb-4">
              <Bell className="h-5 w-5 text-purple-600" />
              <h2 className="text-lg font-semibold text-gray-900">Notifications</h2>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">Email notifications</p>
                <p className="text-sm text-gray-600">Receive payment and agent activity alerts</p>
              </div>
              <button
                onClick={() => setNotifications(!notifications)}
                className={`px-4 py-2 rounded-lg text-white ${notifications ? 'bg-emerald-600' : 'bg-gray-600'}`}
              >
                {notifications ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          </div>

          <div className="bg-white border rounded-xl p-6">
            <div className="flex items-center space-x-3 mb-4">
              <Sliders className="h-5 w-5 text-purple-600" />
              <h2 className="text-lg font-semibold text-gray-900">Policy Defaults</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-600">Default daily limit</label>
                <input type="number" className="mt-1 w-full border rounded-lg px-3 py-2" defaultValue={1000} />
              </div>
              <div>
                <label className="text-sm text-gray-600">Default frequency</label>
                <select className="mt-1 w-full border rounded-lg px-3 py-2">
                  <option>weekly</option>
                  <option>daily</option>
                  <option>monthly</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

