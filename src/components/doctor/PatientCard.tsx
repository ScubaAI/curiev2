import React from 'react';

// Types
interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  status: 'active' | 'inactive' | 'critical' | 'pending';
  lastMeasurement?: {
    type: string;
    value: number;
    unit: string;
    date: string;
  };
  avatarUrl?: string;
}

interface PatientCardProps {
  patient: Patient;
  onClick?: () => void;
  isActive?: boolean;
  className?: string;
}

// Status badge component
const StatusBadge: React.FC<{ status: Patient['status'] }> = ({ status }) => {
  const statusStyles = {
    active: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
    inactive: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400',
    critical: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  };

  const statusLabels = {
    active: 'Active',
    inactive: 'Inactive',
    critical: 'Critical',
    pending: 'Pending',
  };

  return (
    <span
      className={`
        inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium
        ${statusStyles[status]}
      `}
    >
      {statusLabels[status]}
    </span>
  );
};

// Avatar component
const PatientAvatar: React.FC<{ patient: Patient }> = ({ patient }) => {
  const initials = `${patient.firstName.charAt(0)}${patient.lastName.charAt(0)}`.toUpperCase();

  if (patient.avatarUrl) {
    return (
      <img
        src={patient.avatarUrl}
        alt={`${patient.firstName} ${patient.lastName}`}
        className="w-12 h-12 rounded-full object-cover"
      />
    );
  }

  return (
    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
      <span className="text-white font-medium text-sm">{initials}</span>
    </div>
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

export const PatientCard: React.FC<PatientCardProps> = ({
  patient,
  onClick,
  isActive = false,
  className = '',
}) => {
  return (
    <button
      onClick={onClick}
      className={`
        w-full text-left p-4 rounded-xl
        transition-all duration-200
        ${
          isActive
            ? 'bg-emerald-50 dark:bg-emerald-900/20 border-2 border-emerald-500 dark:border-emerald-600'
            : 'bg-white dark:bg-gray-800 border-2 border-transparent hover:bg-gray-50 dark:hover:bg-gray-700/50 hover:border-gray-200 dark:hover:border-gray-600'
        }
        ${className}
      `}
    >
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <PatientAvatar patient={patient} />

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Header row */}
          <div className="flex items-center justify-between gap-2 mb-1">
            <h3 className="font-semibold text-gray-900 dark:text-white truncate">
              {patient.firstName} {patient.lastName}
            </h3>
            <StatusBadge status={patient.status} />
          </div>

          {/* Email */}
          <p className="text-sm text-gray-500 dark:text-gray-400 truncate mb-2">
            {patient.email}
          </p>

          {/* Last measurement */}
          {patient.lastMeasurement ? (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-600 dark:text-gray-300">
                {patient.lastMeasurement.type}:
              </span>
              <span className="font-medium text-emerald-600 dark:text-emerald-400">
                {patient.lastMeasurement.value} {patient.lastMeasurement.unit}
              </span>
              <span className="text-gray-400 dark:text-gray-500">
                • {formatRelativeTime(patient.lastMeasurement.date)}
              </span>
            </div>
          ) : (
            <p className="text-sm text-gray-400 dark:text-gray-500">
              No recent measurements
            </p>
          )}
        </div>

        {/* Arrow indicator */}
        <div className="flex-shrink-0 self-center">
          <svg
            className={`w-5 h-5 ${
              isActive
                ? 'text-emerald-500 dark:text-emerald-400'
                : 'text-gray-300 dark:text-gray-600'
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </div>
      </div>
    </button>
  );
};

export default PatientCard;
