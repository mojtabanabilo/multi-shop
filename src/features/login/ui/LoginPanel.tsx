import { useState } from "react";
import { KeyRound, MessageSquareText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PanelEntry } from "@/shared/PanelEntry";
import PasswordUserLogin from "./PasswordUserLogin";
import OtpLogin from "./OtpLogin";

const modes = [
  { id: "password", title: "رمز عبور", icon: KeyRound },
  { id: "otp", title: "کد پیامکی", icon: MessageSquareText },
];

export function LoginPanel() {
  const [mode, setMode] = useState("password");
  return (
    <PanelEntry title="خوش آمدید" description="برای ورود به پنل، روش ورود را انتخاب کنید.">
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1" role="group" aria-label="روش ورود">
        {modes.map(({ id, title, icon: Icon }) => (
          <Button key={id} type="button" variant="ghost" aria-pressed={mode === id}
            className="h-10 aria-pressed:bg-card aria-pressed:text-primary-700 aria-pressed:shadow-sm"
            onClick={() => setMode(id)}>
            <Icon aria-hidden />{title}
          </Button>
        ))}
      </div>
      {mode === "password" ? <PasswordUserLogin /> : <OtpLogin />}
    </PanelEntry>
  );
}
