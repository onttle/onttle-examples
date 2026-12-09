import type { Metadata } from "next";
import { MenuTabs } from "@/components/menu-tabs";
import { SectionError } from "@/components/section-error";
import { getCategories, getMenuItems } from "@/lib/onttle";

export const revalidate = 60;

export const metadata: Metadata = { title: "Menu" };

export default async function MenuPage() {
  const [categories, items] = await Promise.all([getCategories(), getMenuItems()]);
  return (
    <div className="pt-8">
      <h1 className="text-2xl font-bold text-foreground tracking-tight">Menu</h1>
      <p className="mt-1 text-sm text-muted-foreground">Prices in Korean won. Sold-out items are marked and dimmed.</p>
      <div className="mt-6">
        {categories === null || items === null ? (
          <SectionError />
        ) : (
          <MenuTabs categories={categories} items={items} />
        )}
      </div>
    </div>
  );
}
