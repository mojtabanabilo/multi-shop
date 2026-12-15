import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

/** کانفیگ سراسری، یک‌بار در main.tsx رندر می‌شود */
export function AppToastContainer() {
  return (
    <ToastContainer
      position="top-center"
      rtl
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

