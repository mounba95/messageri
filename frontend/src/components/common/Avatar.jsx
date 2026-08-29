import { initials } from '../../utils/format';

const SIZES = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-lg',
  xl: 'h-24 w-24 text-2xl',
};

export default function Avatar({ user, size = 'md', className = '' }) {
  const sizeClass = SIZES[size] || SIZES.md;

  if (user?.avatar) {
    return (
      <img
        src={user.avatar}
        alt={`${user.firstName || ''} ${user.lastName || ''}`}
        className={`${sizeClass} rounded-full object-cover flex-shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-full bg-brand-700 text-white flex items-center justify-center font-semibold flex-shrink-0 ${className}`}
    >
      {user ? initials(user.firstName, user.lastName) : '?'}
    </div>
  );
}
