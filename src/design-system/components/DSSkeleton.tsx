import React from 'react';

export interface DSSkeletonProps {
  className?: string;
  variant?: 'rect' | 'circle' | 'pill' | 'text';
  dark?: boolean;
}

export const DSSkeleton: React.FC<DSSkeletonProps> = ({
  className = '',
  variant = 'rect',
  dark = false,
}) => {
  const radiusClass =
    variant === 'circle' || variant === 'pill'
      ? 'rounded-full'
      : variant === 'text'
      ? 'rounded-lg'
      : 'rounded-2xl';

  const shimmerClass = dark ? 'skeleton-shimmer-dark' : 'skeleton-shimmer';

  return (
    <div
      aria-hidden="true"
      className={`${shimmerClass} ${radiusClass} ${className}`}
    />
  );
};
