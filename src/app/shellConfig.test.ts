import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import pagesWorkflow from '../../.github/workflows/pages.yml?raw';

const globalStyles = readFileSync(
  resolve(process.cwd(), 'src/styles/global.css'),
  'utf8',
);

describe('shell configuration', () => {
  it('scopes GitHub Pages permissions to the job that needs them', () => {
    expect(pagesWorkflow).not.toMatch(/^permissions:/m);
    expect(pagesWorkflow).toContain(
      ['  build:', '    permissions:', '      contents: read'].join('\n'),
    );
    expect(pagesWorkflow).toContain(
      [
        '  deploy:',
        '    needs: build',
        '    permissions:',
        '      pages: write',
        '      id-token: write',
      ].join('\n'),
    );
  });

  it('defines a compact two-column layout for short landscape screens', () => {
    expect(globalStyles).toContain(
      '@media (orientation: landscape) and (max-height: 820px)',
    );
    expect(globalStyles).toMatch(
      /grid-template-columns:\s*minmax\(0, 0\.9fr\) minmax\(22rem, 1\.1fr\)/,
    );
  });

  it('keeps participant controls touch-sized and save errors high contrast', () => {
    expect(globalStyles).toMatch(/\.action-button[\s\S]*?min-height:\s*56px/);
    expect(globalStyles).toMatch(/\.choice-card[\s\S]*?min-height:\s*56px/);
    expect(globalStyles).toMatch(/\.save-dialog[\s\S]*?background:\s*var\(--color-cream\)/);
  });
});
