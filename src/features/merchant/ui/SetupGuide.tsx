import { CsvImport, PreviewLink, PublicLink } from "./StoreTools";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import type { Section } from "@/shared/cms/types";
import { merchantQuery } from "../api/queries";
import { launchPaths } from "../api/endpoints";
import { useSave } from "../api/hooks";
import { readiness, taskCounts } from "../model/schemas";

export type SetupStep = {
  section: Section;
  key: "product" | "shipping" | "offline_payment" | "unfulfilled" | "processing" | "low_stock";
  hint: string;
};

type Props = {
  steps: readonly SetupStep[];
  slug: string;
  role: string;
  go: (path: string) => void;
};

export function SetupGuide({ steps, slug, role, go }: Props) {
  const { t, i18n } = useTranslation();
  const owner = role === "OWNER";
  const setup = useQuery({ ...merchantQuery(slug, launchPaths.setup), enabled: owner,
    select: data => readiness.parse(data) });
  const tasks = useQuery({ ...merchantQuery(slug, launchPaths.tasks), enabled: owner || role === "MANAGER",
    select: data => taskCounts.parse(data) });
  const save = useSave(slug);
  const state = setup.data;
  if (!owner && role !== "MANAGER") return null;

  function changePublication() {
    if (!state) return;
    const path = state.published ? launchPaths.unpublish : launchPaths.publish;
    if (!window.confirm(t(state.published ? "Hide the storefront?" : "Make your store public?"))) return;
    save.mutate({ method: "POST", path, data: { revision: state.revision } },
      { onError: () => void setup.refetch() });
  }

  return <section className="mb-6 space-y-4 rounded-2xl border bg-card p-4 sm:p-6">
    {owner && <>
      <h2 className="text-xl font-bold">{t("Set up your store")}</h2>
      {setup.isPending ? <p role="status">{t("Checking your store…")}</p> :
        setup.isError ? <Button variant="outline" onClick={() => void setup.refetch()}>{t("Try again")}</Button> :
        state && <>
          <p role="status">{t(state.published ? "Published. Saved changes are public immediately." :
            state.ready ? "Ready to publish" : "Complete the required steps to publish.")}</p>
          <ul className="space-y-2 text-sm">
            <li>{t("Store details")} · {t(state.contact ? "Recorded" : "Add a phone number or email in the form below.")}</li>
            {steps.map(({ section, hint, key }) => {
              if (key !== "product" && key !== "shipping" && key !== "offline_payment") return null;
              return <li key={key}>
                <Button variant="link" className="px-0" onClick={() => go(section.path)}>{t(section.title)}</Button>
                {" · "}{!state[key] && key !== "product" && t("Optional") + " · "}
                {t(state[key] ? "Recorded" : hint)}
              </li>;
            })}
          </ul>
          <div className="flex flex-wrap items-center gap-3">
            <Button disabled={save.isPending || setup.isFetching || (!state.published && !state.ready)}
              variant={state.published ? "outline" : "default"} onClick={changePublication}>
              {t(state.published ? "Hide storefront" : "Publish store")}
            </Button>
            {state.public_url && <PublicLink key={state.public_url} url={state.public_url} />}
            {state.published && !state.public_url && <p>{t("No public address is configured yet.")}</p>}
          </div>
          {save.isError && <p role="alert">{t("Check the updated store details and try again.")}</p>}
        </>}
      <PreviewLink slug={slug} />
      <CsvImport slug={slug} />
    </>}
    <h3 className="border-t pt-3 font-semibold">{t("Today's tasks")}</h3>
    {tasks.isPending ? <p role="status">{t("Checking…")}</p> :
      tasks.isError ? <Button variant="outline" onClick={() => void tasks.refetch()}>{t("Try again")}</Button> :
      <div className="flex flex-wrap gap-2">
        {steps.map(({ section, hint, key }) => {
          if (key !== "processing" && key !== "unfulfilled" && key !== "low_stock") return null;
          return <Button key={key} variant="outline" onClick={() => go(section.path)}>
            {t(hint)} · {tasks.data[key].toLocaleString(i18n.language)}
          </Button>;
        })}
      </div>}
  </section>;
}
