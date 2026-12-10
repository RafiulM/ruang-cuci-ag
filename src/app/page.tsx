import { LandingPage } from "@/components/landing-page";
import { getSession } from "@/lib/session";

export default async function Home() {
  const session = await getSession();
  return <LandingPage signedIn={Boolean(session)} />;
}
