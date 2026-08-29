import { useRef, useState } from 'react';
import { UserMinus, UserPlus, LogOut, Camera, Trash2, ShieldCheck, Shield } from 'lucide-react';
import Modal from '../common/Modal';
import Avatar from '../common/Avatar';
import StatusDot from '../common/StatusDot';
import UserSearch from './UserSearch';
import { fullName } from '../../utils/format';
import * as conversationService from '../../services/conversation.service';
import * as uploadService from '../../services/upload.service';
import * as adminService from '../../services/admin.service';
import { useSocketContext } from '../../contexts/SocketContext';

export default function GroupInfoPanel({ open, onClose, conversation, currentUserId, onUpdated, onLeft, onDeleted }) {
  const { onlineUserIds } = useSocketContext();
  const [showAddMember, setShowAddMember] = useState(false);
  const fileInputRef = useRef(null);
  const myMembership = conversation?.members.find((m) => m.userId === currentUserId);
  const isAdmin = myMembership?.role === 'ADMIN';

  const handleRemove = async (memberId) => {
    await conversationService.removeMember(conversation.id, memberId);
    onUpdated();
  };

  const handleToggleAdmin = async (member) => {
    const nextRole = member.role === 'ADMIN' ? 'MEMBER' : 'ADMIN';
    await conversationService.updateMemberRole(conversation.id, member.userId, nextRole);
    onUpdated();
  };

  const handleAdd = async (user) => {
    await conversationService.addMembers(conversation.id, [user.id]);
    setShowAddMember(false);
    onUpdated();
  };

  const handleLeave = async () => {
    await conversationService.leaveConversation(conversation.id);
    onLeft();
  };

  const handleDeleteGroup = async () => {
    // eslint-disable-next-line no-alert
    if (!window.confirm('Supprimer définitivement ce groupe pour tous les membres ?')) return;
    await adminService.deleteGroup(conversation.id);
    onDeleted();
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const uploaded = await uploadService.uploadFile(file);
    await conversationService.updateGroup(conversation.id, { avatar: uploaded.fileUrl });
    onUpdated();
  };

  if (!conversation) return null;

  return (
    <Modal open={open} onClose={onClose} title="Informations du groupe">
      <div className="flex items-center gap-4 mb-4">
        <div className="relative">
          <Avatar user={{ firstName: conversation.name, lastName: '', avatar: conversation.avatar }} size="lg" />
          {isAdmin && (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-0 right-0 h-6 w-6 rounded-full bg-brand-700 text-white flex items-center justify-center hover:bg-brand-800"
            >
              <Camera size={12} />
            </button>
          )}
          <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handlePhotoChange} />
        </div>
        <div>
          <p className="font-semibold text-slate-800">{conversation.name}</p>
          {conversation.description && <p className="text-sm text-slate-500 mt-0.5">{conversation.description}</p>}
          <p className="text-xs text-slate-400 mt-1">{conversation.members.length} membre(s)</p>
        </div>
      </div>

      {showAddMember ? (
        <div className="mb-3">
          <UserSearch onSelect={handleAdd} />
        </div>
      ) : (
        isAdmin && (
          <button
            onClick={() => setShowAddMember(true)}
            className="w-full flex items-center gap-2 text-sm text-brand-700 font-medium py-2 hover:bg-brand-50 rounded-lg px-2 mb-2"
          >
            <UserPlus size={16} /> Ajouter des membres
          </button>
        )
      )}

      <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto">
        {conversation.members.map((m) => (
          <div key={m.id} className="flex items-center gap-3 py-2">
            <div className="relative">
              <Avatar user={m.user} size="sm" />
              <StatusDot online={onlineUserIds.has(m.userId)} className="absolute bottom-0 right-0" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-800 truncate">{fullName(m.user)}</p>
              <p className="text-xs text-slate-500 truncate">
                {m.role === 'ADMIN' ? 'Administrateur' : m.user.function || 'Membre'}
              </p>
            </div>
            {isAdmin && m.userId !== currentUserId && (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleToggleAdmin(m)}
                  className="text-slate-400 hover:text-brand-700"
                  title={m.role === 'ADMIN' ? 'Retirer les droits admin' : 'Nommer administrateur'}
                >
                  {m.role === 'ADMIN' ? <ShieldCheck size={16} /> : <Shield size={16} />}
                </button>
                <button onClick={() => handleRemove(m.userId)} className="text-slate-400 hover:text-red-600" title="Retirer">
                  <UserMinus size={16} />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      <button
        onClick={handleLeave}
        className="w-full flex items-center gap-2 text-sm text-red-600 font-medium py-2 hover:bg-red-50 rounded-lg px-2 mt-3"
      >
        <LogOut size={16} /> Quitter le groupe
      </button>

      {isAdmin && (
        <button
          onClick={handleDeleteGroup}
          className="w-full flex items-center gap-2 text-sm text-red-700 font-medium py-2 hover:bg-red-50 rounded-lg px-2"
        >
          <Trash2 size={16} /> Supprimer le groupe définitivement
        </button>
      )}
    </Modal>
  );
}
