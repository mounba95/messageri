import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import Avatar from './Avatar';

describe('Avatar', () => {
  it('affiche les initiales quand il n\'y a pas de photo', () => {
    render(<Avatar user={{ firstName: 'Moussa', lastName: 'Traoré' }} />);
    expect(screen.getByText('MT')).toBeInTheDocument();
  });

  it('affiche une image quand une photo est définie', () => {
    render(<Avatar user={{ firstName: 'Moussa', lastName: 'Traoré', avatar: 'http://localhost/photo.jpg' }} />);
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('src', 'http://localhost/photo.jpg');
  });

  it('affiche un point d\'interrogation si aucun utilisateur', () => {
    render(<Avatar user={null} />);
    expect(screen.getByText('?')).toBeInTheDocument();
  });
});
