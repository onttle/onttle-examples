import type { Metadata } from "next";
import { NoticeList } from "@/components/notice-list";
import { SectionError } from "@/components/section-error";
import { getActiveNotices } from "@/lib/onttle";
import { todayInSeoul } from "@/lib/today";

export const revalidate = 60;

export const metadata: Metadata = { title: "Notices" };

export default async function NoticesPage() {
  const notices = await getActiveNotices(todayInSeoul().date);
  return (
    <div className="pt-8">
      <h1 className="text-2xl font-bold text-foreground tracking-tight">Notices</h1>
      <div className="mt-6">{notices === null ? <SectionError /> : <NoticeList notices={notices} />}</div>
    </div>
  );
}
