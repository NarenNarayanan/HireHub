import { useEffect } from "react";
import { toast, Toaster } from "sonner";

// Keeps the exact same prop shape as the old MUI Snackbar/Alert version
// ({ open, setOpen, severity, message }) so every existing call-site
// (setPopup({ open: true, severity: "success", message: "..." })) keeps
// working untouched, while the visual is now a themed sonner toast.
const MessagePopup = ({ open, setOpen, severity, message }) => {
  useEffect(() => {
    if (!open) return;
    const variant = severity === "error" ? toast.error : toast.success;
    variant(message, {
      onAutoClose: () => setOpen(false),
      onDismiss: () => setOpen(false),
    });
  }, [open]);

  return (
    <Toaster
      position="bottom-center"
      toastOptions={{
        style: {
          background: "#14162B",
          color: "#FAF6EE",
          border: "1px solid rgba(250,246,238,0.1)",
          fontFamily: "Inter, sans-serif",
        },
      }}
    />
  );
};

export default MessagePopup;
