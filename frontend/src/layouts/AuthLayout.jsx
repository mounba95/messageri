import { Outlet } from 'react-router-dom';

const APP_NAME = import.meta.env.VITE_APP_NAME || 'Messagerie Direction';

export default function AuthLayout() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-brand-950 px-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="h-14 w-14 rounded-xl bg-accent-500 flex items-center justify-center text-brand-950 font-bold text-2xl mb-3">
            D
          </div>
          <h1 className="text-white text-xl font-semibold">{APP_NAME}</h1>
          <p className="text-brand-300 text-sm mt-1">Plateforme de communication interne</p>
        </div>
        <div className="bg-white rounded-xl shadow-lg p-6">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
