import { useCallback, useEffect, useState, type ReactNode } from 'react';

export type SpectacleVariant = 'standard' | 'wheel' | 'reveal' | 'cards' | 'surprise' | 'celebration' | 'correct';

type SpectacleFrameProps = {
  children: ReactNode;
  sequenceKey: string;
  variant?: SpectacleVariant;
  reducedMotion?: boolean;
  durationMs?: number;
  reducedDurationMs?: number;
  skippable?: boolean;
  onSequenceComplete?: () => void;
};

const FULL_SEQUENCE_MS = 1_800;
const REDUCED_SEQUENCE_MS = 200;

export function SpectacleFrame({ children, sequenceKey, variant = 'standard',
  reducedMotion = false, durationMs = FULL_SEQUENCE_MS, reducedDurationMs = REDUCED_SEQUENCE_MS,
  skippable = true, onSequenceComplete }: SpectacleFrameProps) {
  const [completedKey, setCompletedKey] = useState<string | null>(null);
  const active = completedKey !== sequenceKey;
  const finish = useCallback(() => {
    setCompletedKey(sequenceKey);
    onSequenceComplete?.();
  }, [onSequenceComplete, sequenceKey]);

  useEffect(() => {
    if (!active) return;
    const timer = globalThis.setTimeout(finish, reducedMotion ? reducedDurationMs : durationMs);
    return () => globalThis.clearTimeout(timer);
  }, [active, durationMs, finish, reducedDurationMs, reducedMotion]);

  return <div data-testid="spectacle-frame" data-variant={variant}
    data-motion={reducedMotion ? 'reduced' : 'full'}
    className={`spectacle-frame spectacle-frame--${variant} ${active ? 'is-sequencing' : 'is-settled'}`}>
    <div className="spectacle-texture" aria-hidden="true" />
    <div className="spectacle-burst spectacle-burst--left" aria-hidden="true" />
    <div className="spectacle-burst spectacle-burst--right" aria-hidden="true" />
    <header className="spectacle-brand">
      <img className="event-logo spectacle-logo"
        src={`${import.meta.env.BASE_URL}cacurapalooza-logo-runtime.png`}
        alt="Cacurapalooza" width="1200" height="900" decoding="async" />
      <span className="spectacle-ribbon" aria-hidden="true">A FESTA É AGORA</span>
    </header>
    <div className="spectacle-stage">{children}</div>
    {active && skippable && <button type="button" className="skip-animation" onClick={finish}>Pular animação</button>}
  </div>;
}
