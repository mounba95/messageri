import { useEffect, useState } from 'react';
import { Plus, Trash2, Pencil, Check, X } from 'lucide-react';
import * as adminService from '../../services/admin.service';

export default function AdminServices() {
  const [services, setServices] = useState([]);
  const [form, setForm] = useState({ name: '', direction: '', description: '' });
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', direction: '', description: '' });

  const load = () => adminService.listServices().then(setServices);

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await adminService.createService(form);
      setForm({ name: '', direction: '', description: '' });
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la création');
    }
  };

  const handleDelete = async (id) => {
    // eslint-disable-next-line no-alert
    if (!window.confirm('Supprimer ce service ? Les agents rattachés perdront leur affectation.')) return;
    await adminService.deleteService(id);
    load();
  };

  const startEdit = (s) => {
    setEditingId(s.id);
    setEditForm({ name: s.name, direction: s.direction || '', description: s.description || '' });
  };

  const saveEdit = async (id) => {
    await adminService.updateService(id, editForm);
    setEditingId(null);
    load();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm min-w-[520px]">
          <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
            <tr>
              <th className="text-left px-4 py-3">Service</th>
              <th className="text-left px-4 py-3">Direction</th>
              <th className="text-left px-4 py-3">Agents</th>
              <th className="text-right px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {services.map((s) =>
              editingId === s.id ? (
                <tr key={s.id} className="bg-brand-50/40">
                  <td className="px-4 py-2">
                    <input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} className="input" />
                  </td>
                  <td className="px-4 py-2">
                    <input value={editForm.direction} onChange={(e) => setEditForm({ ...editForm, direction: e.target.value })} className="input" />
                  </td>
                  <td className="px-4 py-3 text-slate-500">{s._count?.users ?? 0}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => saveEdit(s.id)} className="text-emerald-600 hover:bg-emerald-50 p-1.5 rounded">
                        <Check size={16} />
                      </button>
                      <button onClick={() => setEditingId(null)} className="text-slate-400 hover:bg-slate-100 p-1.5 rounded">
                        <X size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                <tr key={s.id}>
                  <td className="px-4 py-3 font-medium text-slate-800">{s.name}</td>
                  <td className="px-4 py-3 text-slate-500">{s.direction || '—'}</td>
                  <td className="px-4 py-3 text-slate-500">{s._count?.users ?? 0}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => startEdit(s)} className="text-slate-400 hover:text-brand-700">
                        <Pencil size={16} />
                      </button>
                      <button onClick={() => handleDelete(s.id)} className="text-slate-400 hover:text-red-600">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            )}
          </tbody>
        </table>
        {services.length === 0 && <p className="text-sm text-slate-400 text-center py-8">Aucun service</p>}
      </div>

      <form onSubmit={handleCreate} className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 h-fit space-y-3">
        <h3 className="font-medium text-slate-800 flex items-center gap-2">
          <Plus size={16} /> Nouveau service
        </h3>
        <input required placeholder="Nom du service" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" />
        <input placeholder="Direction de rattachement" value={form.direction} onChange={(e) => setForm({ ...form, direction: e.target.value })} className="input" />
        <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input" />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button type="submit" className="w-full bg-brand-700 hover:bg-brand-800 text-white text-sm font-medium py-2 rounded-lg">
          Créer
        </button>
      </form>
    </div>
  );
}
