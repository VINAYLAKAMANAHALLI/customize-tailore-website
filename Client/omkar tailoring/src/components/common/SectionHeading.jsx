import React from "react";

const SectionHeading = ({ eyebrow, title, highlight, subtitle }) => {
  return (
    <div className="text-center max-w-2xl mx-auto mb-12 md:mb-14">
      {eyebrow && (
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
          {eyebrow}
        </span>
      )}
      <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-ink mt-2 mb-3">
        {title} {highlight && <span className="text-primary">{highlight}</span>}
      </h2>
      {subtitle && (
        <p className="text-muted text-sm sm:text-base">{subtitle}</p>
      )}
    </div>
  );
};

export default SectionHeading;
