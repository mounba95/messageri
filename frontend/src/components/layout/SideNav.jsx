import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, MessageSquare, Bell, UserCircle, ShieldCheck, LogOut, Search } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import Avatar from '../common/Avatar';
import Badge from '../common/Badge';
import { useNotificationsContext } from '../../contexts/NotificationsContext';
import GlobalSearchModal from './GlobalSearchModal';

const APP_NAME = import.meta.env.VITE_APP_NAME || 'Messagerie Direction';

// Labels masqués sous sm (largeur du rail réduite sur mobile) pour laisser
// le plus de place possible au contenu (chat, tableaux...).
const linkClass = ({ isActive }) =>
  `relative flex flex-col items-center justify-center gap-1 w-full py-2.5 sm:py-3 rounded-lg text-[10px] sm:text-xs transition-colors ${
    isActive ? 'bg-brand-700 text-white' : 'text-brand-200 hover:bg-brand-800 hover:text-white'
  }`;

export default function SideNav() {
  const { user, logout } = useAuth();
  const { unreadCount } = useNotificationsContext();
  const isAdmin = user && ['ADMIN', 'DIRECTEUR'].includes(user.role);
  const [showSearch, setShowSearch] = useState(false);

  return (
    <aside className="w-14 sm:w-20 bg-brand-900 flex flex-col items-center py-3 sm:py-4 flex-shrink-0 h-screen">
      <div className="mb-4 sm:mb-6 h-8 w-8 sm:h-9 sm:w-9 rounded-md bg-accent-500 flex items-center justify-center text-brand-950 font-bold text-sm sm:text-base">
        D
      </div>
      <nav className="flex-1 w-full flex flex-col items-center gap-1 px-1.5 sm:px-2">
        <button
          onClick={() => setShowSearch(true)}
          className="flex flex-col items-center justify-center gap-1 w-full py-2.5 sm:py-3 rounded-lg text-[10px] sm:text-xs text-brand-200 hover:bg-brand-800 hover:text-white transition-colors"
          title="Recherche globale"
        >
          <Search size={18} className="sm:hidden" />
          <Search size={20} className="hidden sm:block" />
          <span className="hidden sm:inline">Recherche</span>
        </button>
        <NavLink to="/dashboard" className={linkClass} title="Tableau de bord">
          <LayoutDashboard size={18} className="sm:hidden" />
          <LayoutDashboard size={20} className="hidden sm:block" />
          <span className="hidden sm:inline">Accueil</span>
        </NavLink>
        <NavLink to="/chat" className={linkClass} title="Messagerie">
          <MessageSquare size={18} className="sm:hidden" />
          <MessageSquare size={20} className="hidden sm:block" />
          <span className="hidden sm:inline">Discussions</span>
        </NavLink>
        <NavLink to="/notifications" className={linkClass} title="Notifications">
          <div className="relative">
            <Bell size={18} className="sm:hidden" />
            <Bell size={20} className="hidden sm:block" />
            {unreadCount > 0 && <Badge count={unreadCount} className="absolute -top-2 -right-3" />}
          </div>
          <span className="hidden sm:inline">Alertes</span>
        </NavLink>
        {isAdmin && (
          <NavLink to="/admin" className={linkClass} title="Administration">
            <ShieldCheck size={18} className="sm:hidden" />
            <ShieldCheck size={20} className="hidden sm:block" />
            <span className="hidden sm:inline">Admin</span>
          </NavLink>
        )}
        <NavLink to="/profile" className={linkClass} title="Profil">
          <UserCircle size={18} className="sm:hidden" />
          <UserCircle size={20} className="hidden sm:block" />
          <span className="hidden sm:inline">Profil</span>
        </NavLink>
      </nav>
      <div className="flex flex-col items-center gap-2 pt-2 border-t border-brand-800 w-full px-1.5 sm:px-2">
        <Avatar user={user} size="sm" />
        <button
          onClick={logout}
          className="flex flex-col items-center gap-1 text-brand-200 hover:text-white text-[10px] sm:text-xs w-full py-2 rounded-lg hover:bg-brand-800"
          title="Déconnexion"
        >
          <LogOut size={16} className="sm:hidden" />
          <LogOut size={18} className="hidden sm:block" />
          <span className="hidden sm:inline">Quitter</span>
        </button>
      </div>
      <GlobalSearchModal open={showSearch} onClose={() => setShowSearch(false)} />
    </aside>
  );
}

export { APP_NAME };
