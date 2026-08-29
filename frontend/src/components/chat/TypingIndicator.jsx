export default function TypingIndicator({ label }) {
  if (!label) return null;
  return (
    <div className="px-4 py-1 text-xs text-slate-400 italic flex items-center gap-2">
      <span className="flex gap-0.5">
        <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:-0.3s]" />
        <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:-0.15s]" />
        <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce" />
      </span>
      {label}
    </div>
  );
}
