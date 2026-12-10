import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { LoginClient } from "@/components/ruang-cuci/login-client";

export const metadata: Metadata = {
  title: "Masuk Staff",
  description: "Masuk ke dashboard staff Ruang Cuci untuk mengelola pesanan dan invoice.",
};

export default async function LoginPage() {
  if (await getSession()) {
    redirect("/dashboard");
  }
  return <LoginClient />;
}
