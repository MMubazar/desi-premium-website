export default function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-lg bg-espresso/15 ${className}`}>
      <div className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-cream/55 to-transparent anim-shimmer-bar" />
    </div>
  );
}
