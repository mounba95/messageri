export default function StatusDot({ online, className = '' }) {
  return (
    <span
      className={`inline-block h-2.5 w-2.5 rounded-full border-2 border-white ${
        online ? 'bg-emerald-500' : 'bg-slate-300'
      } ${className}`}
      title={online ? 'En ligne' : 'Hors ligne'}
    />
  );
}
