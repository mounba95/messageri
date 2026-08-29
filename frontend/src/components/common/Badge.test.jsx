import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import Badge from './Badge';

describe('Badge', () => {
  it("n'affiche rien quand le compteur est 0", () => {
    const { container } = render(<Badge count={0} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('affiche le nombre exact sous 100', () => {
    render(<Badge count={42} />);
    expect(screen.getByText('42')).toBeInTheDocument();
  });

  it('plafonne l\'affichage à 99+', () => {
    render(<Badge count={150} />);
    expect(screen.getByText('99+')).toBeInTheDocument();
  });
});
