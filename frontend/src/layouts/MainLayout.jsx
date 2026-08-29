import { Outlet } from 'react-router-dom';
import SideNav from '../components/layout/SideNav';
import { SocketProvider } from '../contexts/SocketContext';
import { NotificationsProvider } from '../contexts/NotificationsContext';

export default function MainLayout() {
  return (
    <SocketProvider>
      <NotificationsProvider>
        <div className="flex h-screen w-screen overflow-hidden bg-slate-100">
          <SideNav />
          <div className="flex-1 min-w-0 h-screen overflow-hidden">
            <Outlet />
          </div>
        </div>
      </NotificationsProvider>
    </SocketProvider>
  );
}
