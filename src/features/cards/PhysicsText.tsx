import { Fragment } from 'react';

/**
 * Renders particle labels such as "q q̄ γ" with a real overline for
 * antiparticles: the combining overline (U+0304) is drawn badly by many fonts.
 */
export function PhysicsText({ text }: { text: string }) {
  const parts = text.split(/(q̄)/);
  return (
    <>
      {parts.map((part, i) =>
        part === 'q̄' ? (
          <span key={i} className="tq-overline">q</span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}
