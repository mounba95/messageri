import { useState } from 'react';
import Modal from '../common/Modal';
import UserSearch from './UserSearch';
import Avatar from '../common/Avatar';
import { X } from 'lucide-react';
import * as conversationService from '../../services/conversation.service';

export default function NewGroupModal({ open, onClose, onCreated }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [members, setMembers] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const toggleMember = (user) => {
    setMembers((prev) => (prev.some((m) => m.id === user.id) ? prev.filter((m) => m.id !== user.id) : [...prev, user]));
  };

  const handleCreate = async () => {
    if (!name.trim()) {
      setError('Le nom du groupe est obligatoire');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const group = await conversationService.createGroup({
        name,
        description,
        memberIds: members.map((m) => m.id),
      });
      onCreated(group);
      reset();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de créer le groupe');
    } finally {
      setSaving(false);
    }
  };

  const reset = () => {
    setName('');
    setDescription('');
    setMembers([]);
  };

  return (
    <Modal
      open={open}
      onClose={() => {
        reset();
        onClose();
      }}
      title="Nouveau groupe"
      footer={
        <button
          onClick={handleCreate}
          disabled={saving}
          className="bg-brand-700 hover:bg-brand-800 text-white text-sm font-medium px-4 py-2 rounded-lg disabled:opacity-60"
        >
          {saving ? 'Création...' : 'Créer le groupe'}
        </button>
      }
    >
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Nom du groupe"
        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm mb-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
      />
      <input
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description (optionnel)"
        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-brand-500"
      />

      {members.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {members.map((m) => (
            <span
              key={m.id}
              className="flex items-center gap-1 bg-brand-50 text-brand-800 text-xs px-2 py-1 rounded-full"
            >
              {m.firstName}
              <button onClick={() => toggleMember(m)}>
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      )}

      {error && <p className="text-sm text-red-600 mb-2">{error}</p>}

      <UserSearch onSelect={toggleMember} selectedIds={members.map((m) => m.id)} multi />
    </Modal>
  );
}
