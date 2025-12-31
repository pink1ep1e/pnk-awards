import { Awards } from "@/components/shared/awards";
import { Header } from "@/components/shared/header";
import { SnowAnimation } from "@/components/shared/snow-animation";
import { getUserSession } from "@/lib/get-user-session";
import { redirect } from "next/navigation";

export default async function AwardsPage() {
  const session = await getUserSession();

  if (!session) redirect("/");

  return (
    <div className="">
      <SnowAnimation />
      <Header />
      <Awards />
    </div>
  );
}
