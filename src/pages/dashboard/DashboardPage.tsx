import { MerchantPanel } from "@/features/merchant";
import { sellSections, reports } from "@/features/sell";

export default function DashboardPage() {
  return <MerchantPanel groups={{ Sales: sellSections, Reports: reports }} />;
}
