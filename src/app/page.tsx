import { LandingPage } from "@/components/landing-page";
import { getSession } from "@/lib/session";
import { getOutletSettings } from "@/services/outlet-settings.service";
import { listServices } from "@/services/services.service";

export const runtime = "nodejs";

export default async function Home() {
  const [session, outlet, servicesRes] = await Promise.all([
    getSession(),
    getOutletSettings(),
    listServices({ isActive: true, limit: 12, offset: 0 }),
  ]);

  return (
    <LandingPage
      signedIn={Boolean(session)}
      outlet={{
        name: outlet.name,
        address: outlet.address,
        phone: outlet.phone,
        invoiceFooter: outlet.invoiceFooter,
      }}
      services={servicesRes.data.map((s) => ({
        id: s.id,
        name: s.name,
        unit: s.unit as "kg" | "pcs",
        price: s.price,
        estimatedDays: s.estimatedDays,
      }))}
    />
  );
}
