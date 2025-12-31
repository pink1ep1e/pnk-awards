import { Auth } from "@/components/shared/auth";
import { SnowAnimation } from "@/components/shared/snow-animation";

export default function Home() {
  return (
    <div className="flex flex-col justify-between items-center h-screen py-20">
      <SnowAnimation />
      <Auth />
    </div>
  );
}
