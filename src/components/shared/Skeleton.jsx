export function SkeletonLine({ width = '100%', height = '1rem' }) {
  return (
    <span
      className="skeleton-line"
      style={{ width, height }}
      aria-hidden="true"
    />
  );
}

export function SkeletonCircle({ size = 56 }) {
  return (
    <span
      className="skeleton-circle"
      style={{ width: size, height: size }}
      aria-hidden="true"
    />
  );
}

export function CapsuleCardSkeleton() {
  return (
    <div className="capsule-card capsule-card--skeleton">
      <SkeletonCircle size={56} />
      <div className="capsule-card__body">
        <SkeletonLine width="60%" height="1rem" />
        <SkeletonLine width="40%" height="0.8rem" />
      </div>
    </div>
  );
}

export function CapsuleDetailSkeleton() {
  return (
    <div className="capsule-detail-skeleton">
      <SkeletonCircle size={120} />
      <SkeletonLine width="180px" height="2rem" />
      <SkeletonLine width="220px" height="1rem" />
    </div>
  );
}