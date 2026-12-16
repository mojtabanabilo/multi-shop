import { useTranslation } from "react-i18next";
import { useState } from "react";
import { KeyRound, MessageSquareText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PanelEntry } from "@/shared/PanelEntry";
import PasswordUserLogin from "./PasswordUserLogin";
import OtpLogin from "./OtpLogin";

const modes = [
  { id: "password", title: "Password", icon: KeyRound },
  { id: "otp", title: "SMS code", icon: MessageSquareText },
];

export function LoginPanel() {
  const { t } = useTranslation();
  const [mode, setMode] = useState("password");
  return (
    <PanelEntry title={t("Welcome")} description={t("Choose how to sign in to your dashboard.")}>
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1" role="group" aria-label={t("Sign-in method")}>
        {modes.map(({ id, title, icon: Icon }) => (
          <Button key={id} type="button" variant="ghost" aria-pressed={mode === id}
            className="h-auto min-h-10 whitespace-normal px-1 aria-pressed:bg-card aria-pressed:text-primary-700 aria-pressed:shadow-sm"
            onClick={() => setMode(id)}>
            <Icon aria-hidden className="hidden sm:block" />{t(title)}
          </Button>
        ))}
      </div>
      {mode === "password" ? <PasswordUserLogin /> : <OtpLogin />}
    </PanelEntry>
  );
}
