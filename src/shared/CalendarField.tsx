import { useState, type Ref } from "react";
import { useTranslation } from "react-i18next";
import { CalendarDays, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  calendarParts, formatDate, monthInfo, splitDateTime, toApiDateTime, toGregorian,
} from "@/utils/calendar";

type Props = {
  id: string;
  label: string;
  value?: string;
  withTime?: boolean;
  onChange: (value: string) => void;
  inputRef?: Ref<HTMLButtonElement>;
  errorId?: string;
  clearable?: boolean;
};

export function CalendarField({ id, label, value, withTime = false, onChange, inputRef, errorId, clearable = true }: Props) {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const placeholder = t(withTime ? "Choose date and time" : "Choose date");
  const validValue = value && Number.isFinite(Date.parse(value)) ? value : undefined;
  const caption = validValue ? formatDate(validValue, i18n.language, withTime) : placeholder;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger id={id} ref={inputRef} aria-label={label + " · " + caption}
        aria-invalid={!!errorId} aria-describedby={errorId}
        render={<Button type="button" variant="outline"
          className="w-full justify-start gap-2 bg-card text-start font-normal" />}>
        <CalendarDays aria-hidden className="text-primary" />
        <span className={cn(!value && "text-muted-foreground")}>{caption}</span>
      </DialogTrigger>
      <DialogContent showCloseButton={false}
        className="max-h-[calc(100dvh-1rem)] max-w-[min(24rem,calc(100%-1rem))] gap-3 overflow-y-auto overscroll-contain p-3 sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <DialogTitle className="leading-6">{label}</DialogTitle>
          <DialogClose aria-label={t("Close")} render={<Button type="button" variant="ghost" size="icon" />}>
            <X aria-hidden />
          </DialogClose>
        </div>
        {open && <Calendar clearable={clearable} value={validValue} withTime={withTime} onChange={next => {
          onChange(next);
          setOpen(false);
        }} />}
      </DialogContent>
    </Dialog>
  );
}

function Calendar({ value, withTime, onChange, clearable }: Pick<Props, "clearable" | "value" | "withTime" | "onChange">) {
  const { t, i18n } = useTranslation();
  const language = i18n.language;
  const today = splitDateTime().date;
  const initial = withTime && value ? splitDateTime(value) : { date: value || today, time: "00:00" };
  const [selected, setSelected] = useState(initial.date);
  const [cursor, setCursor] = useState(initial.date);
  const [time, setTime] = useState(initial.time);
  const [invalidTime, setInvalidTime] = useState(false);
  const { year, month } = calendarParts(cursor, language);
  const active = calendarParts(selected, language);
  const current = calendarParts(today, language);
  const info = monthInfo(year, month, language);
  const week = language === "fa"
    ? ["ش", "ی", "د", "س", "چ", "پ", "ج"]
    : ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  function navigate(delta: number) {
    const index = year * 12 + month - 1 + delta;
    setCursor(toGregorian({ year: Math.floor(index / 12), month: index % 12 + 1, day: 1 }, language));
  }

  function apply() {
    if (!withTime) return onChange(selected);
    if (value && initial.date === selected && initial.time === time) return onChange(value);
    let next: string;
    try {
      next = toApiDateTime(selected, time);
    } catch {
      setInvalidTime(true);
      return;
    }
    onChange(next);
  }

  return (
    <>
      <div className="flex items-center justify-between rounded-xl bg-muted p-1">
        <Button type="button" size="icon" variant="ghost" aria-label={t("Previous year")} onClick={() => navigate(-12)}>
          <ChevronsLeft className="rtl:rotate-180" />
        </Button>
        <Button type="button" size="icon" variant="ghost" aria-label={t("Previous month")} onClick={() => navigate(-1)}>
          <ChevronLeft className="rtl:rotate-180" />
        </Button>
        <strong className="text-center" aria-live="polite">
          {info.name} {year.toLocaleString(language, { useGrouping: false })}
        </strong>
        <Button type="button" size="icon" variant="ghost" aria-label={t("Next month")} onClick={() => navigate(1)}>
          <ChevronRight className="rtl:rotate-180" />
        </Button>
        <Button type="button" size="icon" variant="ghost" aria-label={t("Next year")} onClick={() => navigate(12)}>
          <ChevronsRight className="rtl:rotate-180" />
        </Button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {week.map(name => <span key={name} className="pb-1 text-xs text-muted-foreground">{name}</span>)}
        {Array.from({ length: info.offset }, (_, i) => <span key={"gap" + i} />)}
        {Array.from({ length: info.length }, (_, i) => {
          const day = i + 1;
          const isSelected = year === active.year && month === active.month && day === active.day;
          const isToday = year === current.year && month === current.month && day === current.day;
          return (
            <Button key={day} type="button" variant={isSelected ? "default" : "ghost"}
              aria-pressed={isSelected} aria-current={isToday ? "date" : undefined}
              aria-label={[day.toLocaleString(language), info.name, year.toLocaleString(language, { useGrouping: false })].join(" ")}
              className={cn("h-10 w-full min-w-0 px-0", isToday && !isSelected && "ring-1 ring-primary text-primary")}
              onClick={() => setSelected(toGregorian({ year, month, day }, language))}>
              {day.toLocaleString(language)}
            </Button>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <span className="font-medium text-primary" aria-live="polite">{formatDate(selected, language, false)}</span>
        {withTime && <label className="flex items-center gap-2 text-sm">
          {t("Local time")}
          <Input type="time" dir="ltr" className="h-10 w-auto" value={time}
            onChange={event => { setTime(event.target.value); setInvalidTime(false); }} />
        </label>}
      </div>
      {invalidTime && <p role="alert" className="text-destructive">{t("Choose a valid time")}</p>}
      <div className="flex flex-wrap items-center gap-1 [&_button]:h-10">
        <Button type="button" variant="ghost" onClick={() => { setSelected(today); setCursor(today); }}>
          {t("Today")}
        </Button>
        <Button type="button" variant="ghost" disabled={!value || !clearable} onClick={() => onChange("")}>{t("Clear")}</Button>
        <Button type="button" className="ms-auto" onClick={apply}>{t("Confirm date")}</Button>
      </div>
    </>
  );
}
