import { useTranslation } from "react-i18next";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

/** کانفیگ سراسری، یک‌بار در main.tsx رندر می‌شود */
export function AppToastContainer() {
  const { t, i18n } = useTranslation();
  return (
    <ToastContainer
      position="top-center"
      rtl={i18n.dir() === "rtl"}
      aria-label={t("Notifications panel")}
      closeButton={({ closeToast }) => <button type="button" aria-label={t("Close")} onClick={closeToast}>×</button>}
      autoClose={4000}
      hideProgressBar={false}
      newestOnTop
      closeOnClick
      pauseOnFocusLoss
      pauseOnHover
      draggable
      limit={3}
      theme="colored"
      toastClassName="!font-sans"
    />
  );
}

