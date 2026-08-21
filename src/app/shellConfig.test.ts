import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import pagesWorkflow from '../../.github/workflows/pages.yml?raw';

const normalizedPagesWorkflow = pagesWorkflow.replace(/\r\n/g, '\n');

const globalStyles = readFileSync(
  resolve(process.cwd(), 'src/styles/global.css'),
  'utf8',
);
const collageStyles = readFileSync(
  resolve(process.cwd(), 'src/styles/collage.css'),
  'utf8',
);
const animationStyles = readFileSync(
  resolve(process.cwd(), 'src/styles/animations.css'),
  'utf8',
);
const viteConfig = readFileSync(resolve(process.cwd(), 'vite.config.ts'), 'utf8');
const rehearsal = readFileSync(resolve(process.cwd(), 'docs/event-rehearsal.md'), 'utf8');

describe('shell configuration', () => {
  it('scopes GitHub Pages permissions to the job that needs them', () => {
    expect(normalizedPagesWorkflow).not.toMatch(/^permissions:/m);
    expect(normalizedPagesWorkflow).toContain(
      ['  build:', '    permissions:', '      contents: read'].join('\n'),
    );
    expect(normalizedPagesWorkflow).toContain(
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

  it('ships the collage spectacle and reduced-motion animation system', () => {
    expect(collageStyles).toMatch(/repeating-radial-gradient/);
    expect(collageStyles).toMatch(/spectacle-frame--surprise/);
    expect(collageStyles).toMatch(/facilitator-panel/);
    expect(animationStyles).toMatch(/@keyframes wheel-spin/);
    expect(animationStyles).toMatch(/@keyframes screen-slam/);
    expect(animationStyles).toMatch(/@keyframes card-flip/);
    expect(animationStyles).toMatch(/@keyframes coin-rain/);
    expect(animationStyles).toMatch(/prefers-reduced-motion: reduce/);
    expect(animationStyles).toMatch(/data-motion=['"]reduced['"]/);
  });

  it('precaches the complete GitHub Pages artifact including image assets', () => {
    expect(viteConfig).toContain("base: '/roleta-cacurapalooza/'");
    expect(viteConfig).toContain("globPatterns: ['**/*.{css,html,js,png}']");
  });

  it('records the required rehearsal in safe execution order without claiming completion', () => {
    const orderedMarkers = [
      'Deploy e instalação',
      'Workflow, URL e service worker',
      'Modo avião',
      '10 participações simuladas',
      'Backup confirmado',
      'Restore destrutivo de ensaio',
      'Movimento reduzido',
      'Leitura em luz forte',
      'Freeze',
      'Seed real e backup fresco',
    ];
    let cursor = -1;
    for (const marker of orderedMarkers) {
      const next = rehearsal.indexOf(marker);
      expect(next).toBeGreaterThan(cursor);
      cursor = next;
    }
    expect(rehearsal).toContain('- [ ]');
    expect(rehearsal).not.toContain('- [x]');
    expect(rehearsal).toContain('categoria única');
    expect(rehearsal).toContain('Teste Surpresa');
    expect(rehearsal).toContain('cinco primeiros votos');
    expect(rehearsal).toContain('Desafio da Última Pessoa');
    expect(rehearsal).toContain('salvar e recarregar');
  });
});
