import type { CSSProperties } from 'react';

import { getWheelGeometry } from '../../game/wheelGeometry';
import type { PartyCategory } from '../../model/partyState';
import type { PartyFlowScreen } from '../usePartyFlow';

const labels = { quiz: 'Quiz', mission: 'Missão', prize: 'Prêmio' } as const;
const colors: Record<PartyCategory, string> = {
  prize: 'var(--color-yellow)',
  quiz: 'var(--color-turquoise)',
  mission: 'var(--color-pink)',
};

type WheelStyle = CSSProperties & Record<`--${string}`, string>;

export function WheelScreen({ screen, onSpin, onOpen, busy }: {
  screen: Extract<PartyFlowScreen, { type: 'wheel' }>;
  onSpin: () => void; onOpen: () => void; busy: boolean;
}) {
  const selected = screen.phase === 'ready' ? undefined : screen.category;
  const geometry = getWheelGeometry(screen.enabledCategories, selected);
  const gradient = geometry.slices.map((slice, index) => {
    const start = index * geometry.sliceSizeDeg;
    return `${colors[slice.category]} ${start}deg ${start + geometry.sliceSizeDeg}deg`;
  }).join(', ');
  const discStyle: WheelStyle = {
    '--wheel-end-angle': `${geometry.fullRotationDeg}deg`,
    '--wheel-reduced-angle': `${geometry.reducedRotationDeg}deg`,
    background: `conic-gradient(from ${geometry.gradientStartDeg}deg, ${gradient})`,
  };

  return <main className="flow-shell"><section className="flow-card"><p className="eyebrow">Roleta da sorte</p>
    <h2>{screen.phase === 'ready' ? `Roda a roletaaa!`
      : screen.phase === 'spinning' ? 'SEGURA!' : labels[screen.category]}</h2>
    <div data-testid="wheel-visual" data-phase={screen.phase}
      data-category={screen.phase === 'revealed' ? screen.category : undefined}
      className={`wheel-visual wheel-visual--${screen.phase}`} aria-hidden="true">
      <span data-testid="wheel-pointer" className="wheel-pointer" />
      <div data-testid="wheel-disc" className="wheel-disc" style={discStyle}
        data-reduced-angle={geometry.reducedRotationDeg}>
        {geometry.slices.map((slice) => {
          const labelStyle: WheelStyle = {
            '--slice-angle': `${slice.centerDeg}deg`,
            '--label-start-angle': `${-slice.centerDeg}deg`,
            '--label-end-angle': `${-slice.centerDeg - geometry.fullRotationDeg}deg`,
            '--label-reduced-end-angle': `${-slice.centerDeg - geometry.reducedRotationDeg}deg`,
          };
          return <span className="wheel-label-orbit" style={labelStyle} key={slice.category}>
            <span data-testid={`wheel-label-${slice.category}`} className="wheel-label-strip">
              {labels[slice.category]}
            </span>
          </span>;
        })}
        <span className="wheel-hub"></span>
      </div>
    </div>
    {screen.phase === 'ready'
      ? <button className="action-button" disabled={busy} onClick={onSpin}>Girar roleta</button>
      : screen.phase === 'spinning'
        ? <p className="question-copy" aria-live="polite">A roleta está girando...</p>
        : <button className="action-button" disabled={busy} onClick={onOpen}>Ver {labels[screen.category]}</button>}
  </section></main>;
}
