import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { UserPlus, CheckCircle2 } from 'lucide-react';
import * as authService from '../services/auth.service';

export default function Signup() {
  const [services, setServices] = useState([]);
  const [form, setForm] = useState({
    matricule: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    serviceId: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    authService.listPublicServices().then(setServices).catch(() => {});
  }, []);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authService.signup({ ...form, serviceId: form.serviceId || undefined });
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.message || "Échec de l'inscription.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="text-center py-4">
        <CheckCircle2 size={40} className="mx-auto text-emerald-500 mb-3" />
        <p className="font-medium text-slate-800 mb-1">Demande envoyée</p>
        <p className="text-sm text-slate-500 mb-6">
          Votre compte a été créé et est en attente de validation par un administrateur. Vous recevrez un accès dès
          qu'il aura été approuvé.
        </p>
        <Link to="/login" className="text-sm text-brand-700 font-medium hover:underline">
          Retour à la connexion
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input required placeholder="Prénom" value={form.firstName} onChange={set('firstName')} className="input" />
        <input required placeholder="Nom" value={form.lastName} onChange={set('lastName')} className="input" />
      </div>
      <input required placeholder="Matricule" value={form.matricule} onChange={set('matricule')} className="input" />
      <input required type="email" placeholder="Email professionnel" value={form.email} onChange={set('email')} className="input" />
      <input placeholder="Téléphone (optionnel)" value={form.phone} onChange={set('phone')} className="input" />
      <select value={form.serviceId} onChange={set('serviceId')} className="input">
        <option value="">Service (optionnel)</option>
        {services.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>
      <input
        required
        type="password"
        placeholder="Mot de passe (6 caractères minimum)"
        value={form.password}
        onChange={set('password')}
        minLength={6}
        className="input"
      />

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 bg-brand-700 hover:bg-brand-800 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-60"
      >
        <UserPlus size={18} />
        {loading ? 'Envoi...' : 'Créer mon compte'}
      </button>

      <p className="text-xs text-slate-400 text-center pt-1">
        Votre compte devra être validé par un administrateur avant de pouvoir vous connecter.
      </p>
      <p className="text-sm text-center pt-2">
        <Link to="/login" className="text-brand-700 hover:underline">
          Vous avez déjà un compte ? Se connecter
        </Link>
      </p>
    </form>
  );
}
