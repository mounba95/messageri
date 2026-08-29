import { NavLink, Outlet } from 'react-router-dom';

const TABS = [
  { to: '/admin', label: 'Utilisateurs', end: true },
  { to: '/admin/services', label: 'Services' },
  { to: '/admin/groups', label: 'Groupes' },
  { to: '/admin/stats', label: 'Statistiques' },
  { to: '/admin/settings', label: 'Paramètres' },
];

export default function AdminLayout() {
  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="px-4 sm:px-8 pt-4 sm:pt-6 pb-2 border-b border-slate-200 bg-white flex-shrink-0">
        <h1 className="text-xl sm:text-2xl font-semibold text-slate-800 mb-3 sm:mb-4">Administration</h1>
        <nav className="flex gap-1 overflow-x-auto -mb-px">
          {TABS.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                `px-3 py-2 text-sm font-medium rounded-t-lg border-b-2 whitespace-nowrap flex-shrink-0 ${
                  isActive ? 'border-brand-700 text-brand-700' : 'border-transparent text-slate-500 hover:text-slate-700'
                }`
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="flex-1 overflow-y-auto p-4 sm:p-8">
        <Outlet />
      </div>
    </div>
  );
}
