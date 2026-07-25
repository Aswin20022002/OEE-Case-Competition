import type { Metadata } from "next";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/600.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-mono/600.css";
import { SiteHeader } from "@/components/SiteHeader";
import { AppStateProvider } from "@/components/AppStateProvider";
import { RoleProvider } from "@/components/RoleProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "OEE Digital Twin · Predictive Maintenance & Value Intelligence",
  description:
    "An operational intelligence platform that turns plant floor data into OEE diagnostics, failure root-cause analysis, and a ranked, ROI-prioritized maintenance action plan.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AppStateProvider>
          <RoleProvider>
            <SiteHeader />
            <main className="mx-auto max-w-[1400px] px-6 py-8">{children}</main>
            <footer className="mx-auto max-w-[1400px] px-6 pb-10 pt-4">
              <div className="border-t border-base-hair pt-4 font-mono text-[10.5px] text-ink-faint">
                Data Acquisition → Failure Intelligence → Asset Intelligence → Decision Intelligence
              </div>
            </footer>
          </RoleProvider>
        </AppStateProvider>
      </body>
    </html>
  );
}
