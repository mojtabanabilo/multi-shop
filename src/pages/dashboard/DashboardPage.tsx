import { MerchantPanel } from "@/features/merchant";
import { sellSections, reports } from "@/features/sell";

export default function DashboardPage() {
  return <MerchantPanel groups={{ فروش: sellSections, گزارش‌ها: reports }} />;
}
