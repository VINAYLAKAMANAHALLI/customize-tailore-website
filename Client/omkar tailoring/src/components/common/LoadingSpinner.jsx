import React from "react";

const LoadingSpinner = ({ message = "Loading..." }) => {
  return (
    <div className="text-center py-20">
      <div className="inline-block w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      {message && <p className="text-muted mt-4 text-sm">{message}</p>}
    </div>
  );
};

export default LoadingSpinner;
