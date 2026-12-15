import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { imageQuery } from "../api/queries";

type Props = { slug: string; path: string; close: () => void };

export function Picture({ slug, path, close }: Props) {
  const { data, isPending, isError, refetch } = useQuery(imageQuery(slug, path));
  const image = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (!data || !image.current) return;
    const url = URL.createObjectURL(data);
    image.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [data]);

  return <section className="space-y-4">
    <Button variant="outline" onClick={close}>بازگشت</Button>
    {isPending ? <p role="status">در حال دریافت تصویر…</p> :
      isError || !data.size ? <Button onClick={() => void refetch()}>دریافت دوباره تصویر</Button> :
      <img ref={image} alt="تصویر ثبت‌شده فروشگاه" width="640" height="640" className="max-h-[70dvh] object-contain" />}
  </section>;
}
