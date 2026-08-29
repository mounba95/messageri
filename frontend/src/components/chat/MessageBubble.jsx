import { useState } from 'react';
import { Reply, Forward, SmilePlus, Pencil, Trash2, Check, CheckCheck, MoreHorizontal, Info } from 'lucide-react';
import AttachmentPreview from './AttachmentPreview';
import ReactionPicker from './ReactionPicker';
import { formatMessageTime, fullName } from '../../utils/format';
import { isWithinEditWindow } from '../../utils/constants';

function groupReactions(reactions = []) {
  const map = {};
  reactions.forEach((r) => {
    if (!map[r.emoji]) map[r.emoji] = [];
    map[r.emoji].push(r.user);
  });
  return map;
}

export default function MessageBubble({
  message,
  isOwn,
  isGroup,
  onReply,
  onEdit,
  onDelete,
  onForward,
  onReact,
  onRemoveReaction,
  onShowInfo,
  currentUserId,
}) {
  const [showPicker, setShowPicker] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(message.content || '');

  if (message.isDeletedForEveryone) {
    return (
      <div className={`flex mb-2 ${isOwn ? 'justify-end' : 'justify-start'}`}>
        <div className="italic text-sm text-slate-400 bg-slate-100 rounded-lg px-3 py-2">Message supprimé</div>
      </div>
    );
  }

  const reactionGroups = groupReactions(message.reactions);
  const isRead = message.reads?.some((r) => r.userId !== message.senderId);
  const isDelivered = isRead || message.deliveries?.some((d) => d.userId !== message.senderId);
  const withinEditWindow = isWithinEditWindow(message.createdAt);

  const submitEdit = () => {
    if (draft.trim() && draft !== message.content) onEdit(message.id, draft.trim());
    setEditing(false);
  };

  return (
    <div className={`group flex mb-3 ${isOwn ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[70%] relative ${isOwn ? 'items-end' : 'items-start'} flex flex-col`}>
        {isGroup && !isOwn && (
          <span className="text-xs font-medium text-brand-700 mb-0.5 px-1">{fullName(message.sender)}</span>
        )}

        <div
          onClick={() => setShowActions((v) => !v)}
          className={`rounded-xl px-3 py-2 shadow-sm relative cursor-pointer sm:cursor-auto ${
            isOwn ? 'bg-brand-700 text-white rounded-br-sm' : 'bg-white text-slate-800 rounded-bl-sm'
          }`}
        >
          {message.forwardedFrom && (
            <p className={`text-xs italic mb-1 ${isOwn ? 'text-brand-200' : 'text-slate-400'}`}>Message transféré</p>
          )}

          {message.replyTo && (
            <div
              className={`border-l-2 pl-2 mb-1.5 text-xs rounded ${
                isOwn ? 'border-brand-300 text-brand-100' : 'border-brand-400 text-slate-500'
              }`}
            >
              <p className="font-medium">{fullName(message.replyTo.sender)}</p>
              <p className="truncate">{message.replyTo.content || 'Pièce jointe'}</p>
            </div>
          )}

          {editing ? (
            <div className="flex flex-col gap-2">
              <textarea
                autoFocus
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                className="text-sm rounded p-1.5 text-slate-800 min-w-[200px]"
                rows={2}
              />
              <div className="flex gap-2 justify-end text-xs">
                <button onClick={() => setEditing(false)} className={isOwn ? 'text-brand-200' : 'text-slate-500'}>
                  Annuler
                </button>
                <button onClick={submitEdit} className="font-medium">
                  Enregistrer
                </button>
              </div>
            </div>
          ) : (
            <>
              {message.attachments?.map((a) => (
                <div key={a.id} className="mb-1.5">
                  <AttachmentPreview attachment={a} />
                </div>
              ))}
              {message.content && <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>}
            </>
          )}

          <div className={`flex items-center gap-1 justify-end mt-1 ${isOwn ? 'text-brand-200' : 'text-slate-400'}`}>
            {message.isEdited && <span className="text-[10px] italic">modifié</span>}
            <span className="text-[10px]">{formatMessageTime(message.createdAt)}</span>
            {isOwn &&
              (isRead ? (
                <CheckCheck size={14} className="text-sky-300" title="Lu" />
              ) : isDelivered ? (
                <CheckCheck size={14} title="Livré" />
              ) : (
                <Check size={14} title="Envoyé" />
              ))}
          </div>

          {Object.keys(reactionGroups).length > 0 && (
            <div className="flex gap-1 flex-wrap mt-1 -mb-1">
              {Object.entries(reactionGroups).map(([emoji, reactors]) => {
                const reactedByMe = reactors.some((u) => u.id === currentUserId);
                return (
                  <button
                    key={emoji}
                    onClick={() => (reactedByMe ? onRemoveReaction(message.id, emoji) : onReact(message.id, emoji))}
                    title={reactors.map(fullName).join(', ')}
                    className={`text-xs rounded-full px-1.5 py-0.5 border ${
                      reactedByMe ? 'bg-brand-100 border-brand-300' : 'bg-white border-slate-200'
                    }`}
                  >
                    {emoji} {reactors.length}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div
          className={`absolute -top-9 z-10 ${isOwn ? 'right-0' : 'left-0'} flex items-center gap-0.5 bg-white shadow border border-slate-200 rounded-full px-1 py-0.5 transition-opacity ${
            showActions ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          } sm:opacity-0 sm:pointer-events-none sm:group-hover:opacity-100 sm:group-hover:pointer-events-auto`}
        >
          <div className="relative">
            <button onClick={() => setShowPicker((v) => !v)} className="p-2 hover:bg-slate-100 rounded-full" title="Réagir">
              <SmilePlus size={14} />
            </button>
            {showPicker && (
              <ReactionPicker
                onPick={(emoji) => {
                  onReact(message.id, emoji);
                  setShowPicker(false);
                  setShowActions(false);
                }}
                onClose={() => setShowPicker(false)}
              />
            )}
          </div>
          <button
            onClick={() => {
              onReply(message);
              setShowActions(false);
            }}
            className="p-2 hover:bg-slate-100 rounded-full"
            title="Répondre"
          >
            <Reply size={14} />
          </button>
          <button
            onClick={() => {
              onForward(message);
              setShowActions(false);
            }}
            className="p-2 hover:bg-slate-100 rounded-full"
            title="Transférer"
          >
            <Forward size={14} />
          </button>
          {isOwn && !editing && (
            <div className="relative">
              <button onClick={() => setShowMenu((v) => !v)} className="p-2 hover:bg-slate-100 rounded-full" title="Plus">
                <MoreHorizontal size={14} />
              </button>
              {showMenu && (
                <div className="absolute z-20 top-full mt-1 right-0 bg-white shadow-lg border border-slate-200 rounded-lg py-1 w-48 text-sm">
                  <button
                    onClick={() => {
                      onShowInfo(message);
                      setShowMenu(false);
                      setShowActions(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 hover:bg-slate-50 text-left"
                  >
                    <Info size={14} /> Infos du message
                  </button>
                  {message.type === 'TEXT' && withinEditWindow && (
                    <button
                      onClick={() => {
                        setEditing(true);
                        setShowMenu(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 hover:bg-slate-50 text-left"
                    >
                      <Pencil size={14} /> Modifier
                    </button>
                  )}
                  <button
                    onClick={() => {
                      onDelete(message.id, 'me');
                      setShowMenu(false);
                      setShowActions(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 hover:bg-slate-50 text-left"
                  >
                    <Trash2 size={14} /> Supprimer pour moi
                  </button>
                  {withinEditWindow && (
                    <button
                      onClick={() => {
                        onDelete(message.id, 'everyone');
                        setShowMenu(false);
                        setShowActions(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 hover:bg-slate-50 text-left text-red-600"
                    >
                      <Trash2 size={14} /> Supprimer pour tous
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
