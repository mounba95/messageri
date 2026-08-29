import { useEffect, useState } from 'react';
import { Check, CheckCheck } from 'lucide-react';
import Modal from '../common/Modal';
import Avatar from '../common/Avatar';
import Loader from '../common/Loader';
import { fullName } from '../../utils/format';
import * as messageService from '../../services/message.service';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function MessageInfoModal({ open, onClose, messageId }) {
  const [info, setInfo] = useState(null);

  useEffect(() => {
    if (!open || !messageId) {
      setInfo(null);
      return;
    }
    messageService.getMessageInfo(messageId).then(setInfo);
  }, [open, messageId]);

  const readCount = info?.recipients.filter((r) => r.isRead).length ?? 0;

  return (
    <Modal open={open} onClose={onClose} title="Infos du message">
      {!info ? (
        <Loader />
      ) : (
        <div className="space-y-4">
          <div className="bg-slate-50 rounded-lg p-3">
            <p className="text-sm text-slate-800 whitespace-pre-wrap break-words">
              {info.content || (info.type !== 'TEXT' ? '📎 Pièce jointe' : '')}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Envoyé le {format(new Date(info.createdAt), "d MMM yyyy 'à' HH:mm", { locale: fr })}
              {info.isEdited && ' · modifié'}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-400 uppercase mb-2 flex items-center gap-1.5">
              <CheckCheck size={14} className="text-sky-500" />
              Lu par {readCount}/{info.recipients.length}
            </p>
            <div className="divide-y divide-slate-100">
              {info.recipients.map((r) => (
                <div key={r.user.id} className="flex items-center gap-3 py-2">
                  <Avatar user={r.user} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{fullName(r.user)}</p>
                    {r.isRead ? (
                      <p className="text-xs text-slate-500">
                        Lu le {format(new Date(r.readAt), "d MMM 'à' HH:mm", { locale: fr })}
                      </p>
                    ) : r.isDelivered ? (
                      <p className="text-xs text-slate-400">
                        Livré le {format(new Date(r.deliveredAt), "d MMM 'à' HH:mm", { locale: fr })} · pas encore lu
                      </p>
                    ) : (
                      <p className="text-xs text-slate-400">Pas encore livré</p>
                    )}
                  </div>
                  {r.isRead ? (
                    <CheckCheck size={16} className="text-sky-500 flex-shrink-0" />
                  ) : r.isDelivered ? (
                    <CheckCheck size={16} className="text-slate-300 flex-shrink-0" />
                  ) : (
                    <Check size={16} className="text-slate-300 flex-shrink-0" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
