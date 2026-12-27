import React, { useEffect, useRef } from 'react';

// Native <dialog>: focus trapping, Escape and the inert background come from the browser.
const Modal = ({ title, onClose, children }) => {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      aria-label={title}
      className="bg-white rounded-lg shadow-xl w-[calc(100%-2rem)] max-w-2xl max-h-[90vh] p-6 backdrop:bg-black/50"
    >
      <h2 className="text-xl font-bold text-gray-900 mb-5">{title}</h2>
      {children}
    </dialog>
  );
};

export default Modal;
