import { Link } from "react-router-dom";
import { APP_PATHS } from "@/app/routes/constants";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-4 text-center">
      <h2 className="text-9xl font-semibold">
        ۴۰۴
      </h2>
      <h1 className="text-2xl text-base-800">صفحه مورد نظر پیدا نشد</h1>
      <p className="text-base text-base-500">
        آدرسی که وارد کردی وجود نداره یا جابجا شده.
      </p>
      <Link
        to={APP_PATHS.dashboard}
        className="rounded-lg bg-primary-500 px-5 py-2 text-base font-medium text-white hover:bg-primary-600"
      >
        بازگشت به داشبورد
      </Link>
    </div>
  );
}
