import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BellRing, CheckCheck } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import Loader from '../components/common/Loader';
import { useNotificationsContext } from '../contexts/NotificationsContext';

export default function Notifications() {
  const navigate = useNavigate();
  const { notifications, loading, markOneRead, markAllRead } = useNotificationsContext();
  const [showAll, setShowAll] = useState(false);

  // Par défaut, une notification cliquée (donc lue) disparaît de la liste —
  // c'est une liste d'alertes à traiter, pas un flux. L'historique complet
  // reste accessible via le bouton "Voir tout l'historique".
  const visibleNotifications = useMemo(
    () => (showAll ? notifications : notifications.filter((n) => !n.isRead)),
    [notifications, showAll]
  );

  const handleClick = async (n) => {
    if (!n.isRead) await markOneRead(n.id);
    if (n.conversationId) navigate(`/chat/${n.conversationId}`);
  };

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-8">
      <div className="flex items-center justify-between gap-3 mb-6 flex-wrap">
        <h1 className="text-xl sm:text-2xl font-semibold text-slate-800">Notifications</h1>
        <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
          <button onClick={() => setShowAll((v) => !v)} className="text-sm text-slate-500 hover:underline">
            {showAll ? 'Afficher seulement les non lues' : "Voir tout l'historique"}
          </button>
          <button onClick={markAllRead} className="flex items-center gap-1.5 text-sm text-brand-700 hover:underline">
            <CheckCheck size={16} /> Tout marquer comme lu
          </button>
        </div>
      </div>

      {loading ? (
        <Loader />
      ) : visibleNotifications.length === 0 ? (
        <p className="text-sm text-slate-400">
          {showAll ? 'Aucune notification pour le moment.' : 'Aucune alerte non lue.'}
        </p>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 divide-y divide-slate-100 max-w-2xl">
          {visibleNotifications.map((n) => (
            <button
              key={n.id}
              onClick={() => handleClick(n)}
              className={`w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-slate-50 ${!n.isRead ? 'bg-brand-50/50' : ''}`}
            >
              <BellRing size={18} className={n.isRead ? 'text-slate-300' : 'text-brand-600'} />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-800">{n.content}</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true, locale: fr })}
                </p>
              </div>
              {!n.isRead && <span className="h-2 w-2 rounded-full bg-accent-500 mt-1.5" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
