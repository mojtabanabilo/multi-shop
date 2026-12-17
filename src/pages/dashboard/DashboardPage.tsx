import { MerchantPanel } from "@/features/merchant";
import { sellSections, reports, sellSetup } from "@/features/sell";

export default function DashboardPage() {
  return <MerchantPanel setup={sellSetup} groups={{ Sales: sellSections, Reports: reports }} />;
}
