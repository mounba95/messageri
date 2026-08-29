export default function Badge({ count, className = '' }) {
  if (!count) return null;
  return (
    <span
      className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-accent-500 text-white text-xs font-semibold ${className}`}
    >
      {count > 99 ? '99+' : count}
    </span>
  );
}
