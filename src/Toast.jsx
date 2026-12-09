import { useEffect, useState } from "react";

export const notify = (text) =>
  window.dispatchEvent(new CustomEvent("toast", { detail: text }));

export default function Toaster() {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const show = (e) => setToast({ text: e.detail, id: Date.now() });
    window.addEventListener("toast", show);
    return () => window.removeEventListener("toast", show);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <div role="status">
      {toast && (
        <div key={toast.id} className="toast">
          ✓ {toast.text}
        </div>
      )}
    </div>
  );
}
