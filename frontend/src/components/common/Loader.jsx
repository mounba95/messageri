import { Loader2 } from 'lucide-react';

export default function Loader({ label = 'Chargement...', className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-2 text-slate-500 py-8 ${className}`}>
      <Loader2 className="animate-spin" size={18} />
      <span className="text-sm">{label}</span>
    </div>
  );
}
