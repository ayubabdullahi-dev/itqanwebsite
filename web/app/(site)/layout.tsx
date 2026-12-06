import Header from "@/components/Header";
import SiteFooter from "@/components/contact/SiteFooter";

/**
 * Public website chrome: header and footer around every public page.
 * (The top contact bar, components/Tobbar.tsx, is switched off for now.)
 */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Header />
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </>
  );
}
