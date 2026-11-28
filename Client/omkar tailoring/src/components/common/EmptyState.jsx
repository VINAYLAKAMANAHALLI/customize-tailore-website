import React from "react";

const EmptyState = ({ message }) => {
  return (
    <div className="text-center py-16 bg-white rounded-3xl border border-border-theme max-w-xl mx-auto p-8">
      <p className="text-muted text-base sm:text-lg">{message}</p>
    </div>
  );
};

export default EmptyState;
