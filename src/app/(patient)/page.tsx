'use client';

import { useState, useEffect } from 'react';

interface HealthMetric {
  type: string;
  value: number;
  unit: string;
  date: string;
  trend?: 'up' | 'down' | 'stable';
}

interface Protocol {
  id: string;
  name: string;
  progress: number;
  nextMilestone: string;
}

interface SyncStatus {
  lastSync: string;
  status: 'synced' | 'syncing' | 'error';
  deviceName: string;
}

export default function PatientDashboard() {
  const [metrics, setMetrics] = useState<HealthMetric[]>([]);
  const [protocols, setProtocols] = useState<Protocol[]>([]);
  const [syncStatus, setSyncStatus] = useState<SyncStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // TODO: Replace with actual API calls
        setMetrics([
          {
            type: 'Blood Pressure',
            value: 120,
            unit: 'mmHg',
            date: '2024-02-12T10:30:00',
            trend: 'stable',
          },
          {
            type: 'Heart Rate',
            value: 72,
            unit: 'bpm',
            date: '2024-02-12T10:30:00',
            trend: 'down',
          },
          {
            type: 'Weight',
            value: 68.5,
            unit: 'kg',
            date: '2024-02-10T08:00:00',
            trend: 'down',
          },
          {
            type: 'Blood Glucose',
            value: 95,
            unit: 'mg/dL',
            date: '2024-02-09T07:00:00',
            trend: 'stable',
          },
        ]);

        setProtocols([
          {
            id: '1',
            name: 'Hypertension Management',
            progress: 65,
            nextMilestone: 'Exercise routine setup - Feb 15',
          },
          {
            id: '2',
            name: 'Weight Management Program',
            progress: 30,
            nextMilestone: 'Meal planning session - Feb 12',
          },
        ]);

        setSyncStatus({
          lastSync: '2024-02-12T10:30:00',
          status: 'synced',
          deviceName: 'Health Tracker Pro',
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const getTrendIcon = (trend?: string) => {
    if (!trend) return null;
    
    switch (trend) {
      case 'up':
        return (
          <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
          </svg>
        );
      case 'down':
        return (
          <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        );
      default:
        return (
          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14" />
          </svg>
        );
    }
  };

  const getSyncStatusColor = (status: string) => {
    switch (status) {
      case 'synced':
        return 'bg-emerald-100 text-emerald-700';
      case 'syncing':
        return 'bg-amber-100 text-amber-700';
      case 'error':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto mb-4 rounded-full border-4 border-teal-200 border-t-teal-600 animate-spin"></div>
          <p className="text-gray-500">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="card p-6 bg-gradient-to-r from-teal-500 to-emerald-600 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Welcome back!</h1>
            <p className="text-teal-100 mt-1">
              Here's your health overview for today.
            </p>
          </div>
          <div className="hidden md:block">
            <div className="text-right">
              <p className="text-sm text-teal-100">Today</p>
              <p className="text-lg font-semibold">
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Sync Status */}
      {syncStatus && (
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">{syncStatus.deviceName}</p>
                <p className="text-xs text-gray-500">
                  Last synced: {new Date(syncStatus.lastSync).toLocaleString()}
                </p>
              </div>
            </div>
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getSyncStatusColor(
                syncStatus.status
              )}`}
            >
              {syncStatus.status === 'syncing' && (
                <svg className="animate-spin -ml-1 mr-2 h-3 w-3" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
              )}
              {syncStatus.status}
            </span>
          </div>
        </div>
      )}

      {/* Health Metrics Grid */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Health Metrics</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {metrics.map((metric, index) => (
            <div key={index} className="card p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-500">{metric.type}</p>
                {getTrendIcon(metric.trend)}
              </div>
              <div className="flex items-baseline gap-1">
                <p className="text-2xl font-bold text-gray-900">{metric.value}</p>
                <span className="text-sm text-gray-500">{metric.unit}</span>
              </div>
              <p className="text-xs text-gray-400 mt-2">
                {new Date(metric.date).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Protocols Progress */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Active Protocols</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {protocols.map((protocol) => (
            <div key={protocol.id} className="card p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-gray-900">{protocol.name}</h3>
                <span className="text-sm font-medium text-teal-600">{protocol.progress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                <div
                  className="bg-teal-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${protocol.progress}%` }}
                />
              </div>
              <p className="text-sm text-gray-500">
                <span className="font-medium">Next:</span> {protocol.nextMilestone}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="card p-4 text-center hover:shadow-md transition-shadow">
            <div className="w-12 h-12 mx-auto rounded-lg bg-teal-100 flex items-center justify-center mb-3">
              <svg className="w-6 h-6 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
            </div>
            <p className="text-sm font-medium text-gray-900">Add Measurement</p>
          </button>

          <button className="card p-4 text-center hover:shadow-md transition-shadow">
            <div className="w-12 h-12 mx-auto rounded-lg bg-emerald-100 flex items-center justify-center mb-3">
              <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
            </div>
            <p className="text-sm font-medium text-gray-900">Message Doctor</p>
          </button>

          <button className="card p-4 text-center hover:shadow-md transition-shadow">
            <div className="w-12 h-12 mx-auto rounded-lg bg-blue-100 flex items-center justify-center mb-3">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
            <p className="text-sm font-medium text-gray-900">Schedule Visit</p>
          </button>

          <button className="card p-4 text-center hover:shadow-md transition-shadow">
            <div className="w-12 h-12 mx-auto rounded-lg bg-purple-100 flex items-center justify-center mb-3">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <p className="text-sm font-medium text-gray-900">View Records</p>
          </button>
        </div>
      </div>
    </div>
  );
}