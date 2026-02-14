import React from 'react';
import { MetricCard } from '../shared/MetricCard';
import { Button } from '../shared/Button';
import { LoadingSkeleton } from '../shared/LoadingSkeleton';

// Types
interface HealthMetric {
  id: string;
  type: string;
  value: number;
  unit: string;
  timestamp: string;
  trend?: 'up' | 'down' | 'neutral';
}

interface ProtocolProgress {
  id: string;
  name: string;
  progress: number;
  currentStep: number;
  totalSteps: number;
  nextAction?: string;
}

interface RecentMeasurement {
  id: string;
  type: string;
  value: number;
  unit: string;
  date: string;
  status: 'normal' | 'warning' | 'critical';
}

interface SyncStatus {
  lastSync: string;
  isSyncing: boolean;
  deviceName?: string;
}

interface PatientDashboardProps {
  healthMetrics?: HealthMetric[];
  recentMeasurements?: RecentMeasurement[];
  protocolProgress?: ProtocolProgress[];
  syncStatus?: SyncStatus;
  loading?: boolean;
  onQuickAction?: (action: string) => void;
  className?: string;
}

// Icons
const HeartIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
    />
  </svg>
);

const BloodPressureIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
    />
  </svg>
);

const GlucoseIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"
    />
  </svg>
);

const WeightIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"
    />
  </svg>
);

const SyncIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
    />
  </svg>
);

const AddMeasurementIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 4v16m8-8H4"
    />
  </svg>
);

const ViewProtocolIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
    />
  </svg>
);

const MessageDoctorIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
    />
  </svg>
);

// Get icon for metric type
const getMetricIcon = (type: string) => {
  switch (type.toLowerCase()) {
    case 'heart rate':
    case 'pulse':
      return <HeartIcon />;
    case 'blood pressure':
      return <BloodPressureIcon />;
    case 'glucose':
    case 'blood sugar':
      return <GlucoseIcon />;
    case 'weight':
      return <WeightIcon />;
    default:
      return <HeartIcon />;
  }
};

// Status badge for measurements
const StatusBadge: React.FC<{ status: 'normal' | 'warning' | 'critical' }> = ({
  status,
}) => {
  const statusStyles = {
    normal: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
    warning: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    critical: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  };

  return (
    <span
      className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusStyles[status]}`}
    >
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

// Format relative time
const formatRelativeTime = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
};

export const PatientDashboard: React.FC<PatientDashboardProps> = ({
  healthMetrics = [],
  recentMeasurements = [],
  protocolProgress = [],
  syncStatus,
  loading = false,
  onQuickAction,
  className = '',
}) => {
  if (loading) {
    return (
      <div className={`space-y-6 ${className}`}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <LoadingSkeleton key={i} variant="card" />
          ))}
        </div>
        <LoadingSkeleton variant="card" height={200} />
        <LoadingSkeleton variant="card" height={150} />
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Sync Status Banner */}
      {syncStatus && (
        <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-800 flex items-center justify-center ${
                syncStatus.isSyncing ? 'animate-spin' : ''
              }`}
            >
              <SyncIcon />
            </div>
            <div>
              <p className="text-sm font-medium text-emerald-800 dark:text-emerald-200">
                {syncStatus.isSyncing
                  ? 'Syncing data...'
                  : `Last synced ${formatRelativeTime(syncStatus.lastSync)}`}
              </p>
              {syncStatus.deviceName && (
                <p className="text-xs text-emerald-600 dark:text-emerald-400">
                  {syncStatus.deviceName}
                </p>
              )}
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onQuickAction?.('sync')}
            disabled={syncStatus.isSyncing}
          >
            Sync Now
          </Button>
        </div>
      )}

      {/* Health Metrics Overview */}
      <section>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Health Overview
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {healthMetrics.length > 0 ? (
            healthMetrics.map((metric) => (
              <MetricCard
                key={metric.id}
                title={metric.type}
                value={metric.value}
                unit={metric.unit}
                trend={metric.trend}
                icon={getMetricIcon(metric.type)}
              />
            ))
          ) : (
            <div className="col-span-full text-center py-8 text-gray-500 dark:text-gray-400">
              No health metrics available
            </div>
          )}
        </div>
      </section>

      {/* Protocol Progress */}
      <section>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Protocol Progress
        </h2>
        {protocolProgress.length > 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 space-y-4">
            {protocolProgress.map((protocol) => (
              <div key={protocol.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium text-gray-900 dark:text-white">
                    {protocol.name}
                  </h3>
                  <span className="text-sm text-emerald-600 dark:text-emerald-400">
                    {protocol.currentStep}/{protocol.totalSteps} steps
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-emerald-500 to-teal-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${protocol.progress}%` }}
                  />
                </div>
                {protocol.nextAction && (
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Next: {protocol.nextAction}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 text-center text-gray-500 dark:text-gray-400">
            No active protocols
          </div>
        )}
      </section>

      {/* Recent Measurements */}
      <section>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Recent Measurements
        </h2>
        {recentMeasurements.length > 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {recentMeasurements.map((measurement) => (
                <div
                  key={measurement.id}
                  className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                      {getMetricIcon(measurement.type)}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {measurement.type}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {formatRelativeTime(measurement.date)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {measurement.value} {measurement.unit}
                    </span>
                    <StatusBadge status={measurement.status} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 text-center text-gray-500 dark:text-gray-400">
            No recent measurements
          </div>
        )}
      </section>

      {/* Quick Actions */}
      <section>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Button
            variant="outline"
            size="lg"
            leftIcon={<AddMeasurementIcon />}
            onClick={() => onQuickAction?.('add-measurement')}
            className="justify-center"
          >
            Add Measurement
          </Button>
          <Button
            variant="outline"
            size="lg"
            leftIcon={<ViewProtocolIcon />}
            onClick={() => onQuickAction?.('view-protocol')}
            className="justify-center"
          >
            View Protocol
          </Button>
          <Button
            variant="outline"
            size="lg"
            leftIcon={<MessageDoctorIcon />}
            onClick={() => onQuickAction?.('message-doctor')}
            className="justify-center"
          >
            Message Doctor
          </Button>
        </div>
      </section>
    </div>
  );
};

export default PatientDashboard;
