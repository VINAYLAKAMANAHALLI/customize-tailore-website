import React from "react";

const PageHeader = ({ badge, title, highlight, subtitle, children }) => {
  return (
    <section className="relative bg-gradient-to-br from-blush via-ivory to-blush-deep py-16 md:py-24 border-b border-border-theme overflow-hidden">
      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 text-center animate-fade-up">
        {badge && (
          <span className="inline-block px-4 py-1.5 rounded-full bg-white border border-border-strong text-primary text-xs font-semibold uppercase tracking-widest mb-4 shadow-sm">
            {badge}
          </span>
        )}
        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-ink mb-4">
          {title}{" "}
          {highlight && <span className="text-primary">{highlight}</span>}
        </h1>
        {subtitle && (
          <p className="text-muted max-w-2xl mx-auto text-base sm:text-lg">
            {subtitle}
          </p>
        )}
        {children && <div className="mt-7">{children}</div>}
      </div>
    </section>
  );
};

export default PageHeader;
