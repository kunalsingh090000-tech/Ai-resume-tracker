import React from 'react';

const Notice = ({ children }) =>
  children ? (
    <div role="alert" className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{children}</div>
  ) : null;

export default Notice;
