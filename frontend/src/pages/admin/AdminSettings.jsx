import { useEffect, useState } from 'react';
import * as adminService from '../../services/admin.service';
import Loader from '../../components/common/Loader';

export default function AdminSettings() {
  const [settings, setSettings] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    adminService.getSettings().then(setSettings);
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    const updated = await adminService.updateSettings(settings);
    setSettings(updated);
    setMessage('Paramètres enregistrés.');
  };

  if (!settings) return <Loader />;

  return (
    <form onSubmit={handleSave} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 max-w-xl space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Taille maximale des fichiers (Mo)</label>
        <input
          type="number"
          min={1}
          value={settings.maxFileSizeMb}
          onChange={(e) => setSettings({ ...settings, maxFileSizeMb: Number(e.target.value) })}
          className="input"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Types de fichiers autorisés</label>
        <input
          value={settings.allowedFileTypes}
          onChange={(e) => setSettings({ ...settings, allowedFileTypes: e.target.value })}
          className="input"
        />
        <p className="text-xs text-slate-400 mt-1">Liste séparée par des virgules (jpg,png,pdf,...)</p>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Durée de conservation des messages (jours)</label>
        <input
          type="number"
          min={0}
          value={settings.messageRetentionDays ?? ''}
          placeholder="Illimitée"
          onChange={(e) => setSettings({ ...settings, messageRetentionDays: e.target.value ? Number(e.target.value) : null })}
          className="input"
        />
      </div>
      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={settings.notificationsEnabled}
          onChange={(e) => setSettings({ ...settings, notificationsEnabled: e.target.checked })}
          className="h-4 w-4 accent-brand-700"
        />
        Notifications activées
      </label>

      {message && <p className="text-sm text-brand-700">{message}</p>}

      <button type="submit" className="bg-brand-700 hover:bg-brand-800 text-white text-sm font-medium px-4 py-2.5 rounded-lg">
        Enregistrer
      </button>
      <p className="text-xs text-slate-400 pt-2">
        Une tâche de purge automatique s'exécute chaque jour et supprime définitivement (message + pièces jointes) tout ce qui dépasse la durée de conservation.
      </p>
    </form>
  );
}
