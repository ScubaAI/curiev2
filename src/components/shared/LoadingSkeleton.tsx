import React from 'react';

// Types
interface LoadingSkeletonProps {
  variant?: 'card' | 'text' | 'circle' | 'list';
  width?: string | number;
  height?: string | number;
  count?: number;
  className?: string;
}

// Individual skeleton item
const SkeletonItem: React.FC<{
  width?: string | number;
  height?: string | number;
  className?: string;
  rounded?: 'default' | 'full' | 'lg';
}> = ({ width, height, className = '', rounded = 'default' }) => {
  const roundedClasses = {
    default: 'rounded',
    full: 'rounded-full',
    lg: 'rounded-xl',
  };

  const widthStyle = width
    ? typeof width === 'number'
      ? `${width}px`
      : width
    : '100%';
  const heightStyle = height
    ? typeof height === 'number'
      ? `${height}px`
      : height
    : '1rem';

  return (
    <div
      className={`
        animate-pulse
        bg-gray-200 dark:bg-gray-700
        ${roundedClasses[rounded]}
        ${className}
      `}
      style={{
        width: widthStyle,
        height: heightStyle,
      }}
    />
  );
};

// Card skeleton
const CardSkeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div
    className={`
      bg-white dark:bg-gray-800
      rounded-xl shadow-sm
      border border-gray-100 dark:border-gray-700
      p-6
      ${className}
    `}
  >
    <div className="animate-pulse space-y-4">
      <div className="flex items-center justify-between">
        <SkeletonItem width="40%" height="1rem" />
        <SkeletonItem width="2rem" height="2rem" rounded="full" />
      </div>
      <SkeletonItem width="60%" height="2rem" />
      <SkeletonItem width="30%" height="0.75rem" />
    </div>
  </div>
);

// Text skeleton
const TextSkeleton: React.FC<{
  width?: string | number;
  height?: string | number;
  className?: string;
}> = ({ width, height, className }) => (
  <SkeletonItem width={width || '100%'} height={height || '1rem'} className={className} />
);

// Circle skeleton
const CircleSkeleton: React.FC<{
  size?: string | number;
  className?: string;
}> = ({ size = 48, className }) => (
  <SkeletonItem width={size} height={size} rounded="full" className={className} />
);

// List skeleton
const ListSkeleton: React.FC<{
  count?: number;
  className?: string;
}> = ({ count = 3, className }) => (
  <div className={`space-y-3 ${className}`}>
    {Array.from({ length: count }).map((_, index) => (
      <div
        key={index}
        className="flex items-center gap-3 p-3 bg-white dark:bg-gray-800 rounded-lg"
      >
        <SkeletonItem width="2.5rem" height="2.5rem" rounded="full" />
        <div className="flex-1 space-y-2">
          <SkeletonItem width="60%" height="0.875rem" />
          <SkeletonItem width="40%" height="0.75rem" />
        </div>
      </div>
    ))}
  </div>
);

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  variant = 'text',
  width,
  height,
  count = 3,
  className = '',
}) => {
  switch (variant) {
    case 'card':
      return <CardSkeleton className={className} />;
    case 'text':
      return <TextSkeleton width={width} height={height} className={className} />;
    case 'circle':
      return <CircleSkeleton size={width || 48} className={className} />;
    case 'list':
      return <ListSkeleton count={count} className={className} />;
    default:
      return <TextSkeleton width={width} height={height} className={className} />;
  }
};

// Export individual skeleton components for direct use
export { SkeletonItem, CardSkeleton, TextSkeleton, CircleSkeleton, ListSkeleton };

export default LoadingSkeleton;
