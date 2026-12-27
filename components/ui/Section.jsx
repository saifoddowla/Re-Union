import Reveal from './Reveal';

// Standard page section with an optional centered heading block.
export default function Section({ id, eyebrow, title, subtitle, children, className = '', center = false, narrow = false }) {
  return (
    <section id={id} className={`py-16 sm:py-20 lg:py-24 ${className}`}>
      <div className={narrow ? 'container-narrow' : 'container-px'}>
        {(eyebrow || title || subtitle) && (
          <Reveal className={`mb-12 ${center ? 'text-center mx-auto max-w-2xl' : 'max-w-2xl'}`}>
            {eyebrow && (
              <span className="eyebrow mb-3">
                <span className="h-px w-6 bg-gold-300" />
                {eyebrow}
              </span>
            )}
            {title && <h2 className="text-3xl font-bold leading-[1.1] sm:text-4xl lg:text-[2.6rem]">{title}</h2>}
            {subtitle && <p className="mt-4 text-[17px] leading-relaxed text-ink-muted">{subtitle}</p>}
          </Reveal>
        )}
        {children}
      </div>
    </section>
  );
}
