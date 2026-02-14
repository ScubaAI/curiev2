import React from 'react';

// Types
interface MetricCardProps {
  title: string;
  value: string | number;
  unit?: string;
  trend?: 'up' | 'down' | 'neutral';
  icon?: React.ReactNode;
  loading?: boolean;
  className?: string;
}

// Trend indicator icons
const TrendUpIcon = () => (
  <svg
    className="w-4 h-4 text-emerald-500"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
    />
  </svg>
);

const TrendDownIcon = () => (
  <svg
    className="w-4 h-4 text-red-500"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M13 17h8m0 0v-8m0 8l-8-8-4 4-6-6"
    />
  </svg>
);

const TrendNeutralIcon = () => (
  <svg
    className="w-4 h-4 text-gray-400"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M5 12h14"
    />
  </svg>
);

// Loading skeleton component
const LoadingSkeleton = () => (
  <div className="animate-pulse">
    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-2"></div>
    <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-1"></div>
    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
  </div>
);

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  unit,
  trend,
  icon,
  loading = false,
  className = '',
}) => {
  const getTrendIcon = () => {
    switch (trend) {
      case 'up':
        return <TrendUpIcon />;
      case 'down':
        return <TrendDownIcon />;
      case 'neutral':
        return <TrendNeutralIcon />;
      default:
        return null;
    }
  };

  const getTrendColor = () => {
    switch (trend) {
      case 'up':
        return 'text-emerald-500';
      case 'down':
        return 'text-red-500';
      case 'neutral':
        return 'text-gray-400';
      default:
        return '';
    }
  };

  return (
    <div
      className={`
        bg-white dark:bg-gray-800
        rounded-xl shadow-sm
        border border-gray-100 dark:border-gray-700
        p-6
        transition-all duration-200
        hover:shadow-md
        hover:border-emerald-200 dark:hover:border-emerald-800
        ${className}
      `}
    >
      {loading ? (
        <LoadingSkeleton />
      ) : (
        <>
          {/* Header with title and icon */}
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
              {title}
            </h3>
            {icon && (
              <div className="text-emerald-500 dark:text-teal-400">
                {icon}
              </div>
            )}
          </div>

          {/* Value and unit */}
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-gray-900 dark:text-white">
              {value}
            </span>
            {unit && (
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {unit}
              </span>
            )}
          </div>

          {/* Trend indicator */}
          {trend && (
            <div className={`flex items-center gap-1 mt-2 ${getTrendColor()}`}>
              {getTrendIcon()}
              <span className="text-xs font-medium">
                {trend === 'up' && 'Increasing'}
                {trend === 'down' && 'Decreasing'}
                {trend === 'neutral' && 'Stable'}
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default MetricCard;
