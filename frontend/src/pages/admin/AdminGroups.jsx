import { useEffect, useState } from 'react';
import { Trash2, Users2 } from 'lucide-react';
import * as adminService from '../../services/admin.service';

export default function AdminGroups() {
  const [groups, setGroups] = useState([]);

  const load = () => adminService.listGroups().then(setGroups);

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id) => {
    // eslint-disable-next-line no-alert
    if (!window.confirm('Supprimer ce groupe définitivement ?')) return;
    await adminService.deleteGroup(id);
    load();
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
      <table className="w-full text-sm min-w-[480px]">
        <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
          <tr>
            <th className="text-left px-4 py-3">Groupe</th>
            <th className="text-left px-4 py-3">Membres</th>
            <th className="text-left px-4 py-3">Créé le</th>
            <th className="text-right px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {groups.map((g) => (
            <tr key={g.id}>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2 font-medium text-slate-800">
                  <Users2 size={16} className="text-accent-500" /> {g.name}
                </div>
              </td>
              <td className="px-4 py-3 text-slate-500">{g.members?.length ?? 0}</td>
              <td className="px-4 py-3 text-slate-500">{new Date(g.createdAt).toLocaleDateString('fr-FR')}</td>
              <td className="px-4 py-3 text-right">
                <button onClick={() => handleDelete(g.id)} className="text-slate-400 hover:text-red-600">
                  <Trash2 size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {groups.length === 0 && <p className="text-sm text-slate-400 text-center py-8">Aucun groupe</p>}
    </div>
  );
}
