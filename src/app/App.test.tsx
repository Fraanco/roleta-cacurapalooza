import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { App } from './App';

describe('App', () => {
  it('renders the official invitation shell', () => {
    render(<App />);

    expect(
      screen.getByRole('img', { name: /cacurapalooza/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('VEM GIRAR')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Começar' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Tudo que o Sol Toca')).not.toBeInTheDocument();
  });
});
