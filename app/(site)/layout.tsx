import { ContactProvider } from "@/components/contact/ContactDialog";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import SiteChrome from "@/components/layout/SiteChrome";
import Providers from "@/components/providers/Providers";

/** The public portfolio: providers, intro, navigation, footer and the contact dialog. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <Providers>
      <ContactProvider>
        <SiteChrome />
        <Navbar />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer />
      </ContactProvider>
    </Providers>
  );
}
