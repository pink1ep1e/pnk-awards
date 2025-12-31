"use client"

import React from "react";

function vibrate(ms = 35) {
  if (typeof window !== "undefined" && window.navigator.vibrate) {
    window.navigator.vibrate(ms);
  }
}

import { cn } from "@/lib/utils";
import Image from "next/image";
import { signIn } from "next-auth/react";

interface Props {
  className?: string;
}

export const Auth: React.FC<Props> = ({ className }) => {
  return (
    <>
    <div className={cn("flex flex-col h-screen items-center justify-center", className)}>
        <div className="flex flex-col justify-center items-center">
          <Image src="/logo.svg" alt="" width={267} height={93} />
          <div className="flex flex-col justify-center items-center text-[18px]">
            <p>«Ты крип, крипочек!» </p>
            <p>Ramzes66</p>
          </div>
        </div>
      </div>
      <div className="mb-0 px-[60px] w-full">
        <button
           onClick={e => { vibrate(); signIn("google", { callbackUrl: "/awards" }); }}
            className="w-full h-[50px] cursor-pointer transition-all duration-75 pt-0.5 bg-[#FF4B4C] text-[#141F25] rounded-[12px] text-[20px] flex justify-center items-center gap-1 shadow-[0px_6px_0px_#CD3B3E] active:translate-y-[5px] active:shadow-none"
        >
            {/* <svg className="mb-[5px]" aria-label="Apple logo" width="25" height="25" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1195 1195"><path fill="141F25" d="M1006.933 812.8c-32 153.6-115.2 211.2-147.2 249.6-32 25.6-121.6 25.6-153.6 6.4-38.4-25.6-134.4-25.6-166.4 0-44.8 32-115.2 19.2-128 12.8-256-179.2-352-716.8 12.8-774.4 64-12.8 134.4 32 134.4 32 51.2 25.6 70.4 12.8 115.2-6.4 96-44.8 243.2-44.8 313.6 76.8-147.2 96-153.6 294.4 19.2 403.2zM802.133 64c12.8 70.4-64 224-204.8 230.4-12.8-38.4 32-217.6 204.8-230.4z"></path></svg> */}
            Войти через Google
        </button>

        <button className="w-full mt-4 h-[50px] cursor-pointer transition-all duration-75 box-border border-[5px] border-solid border-[#DCDCDC] pt-0.5 bg-[#ff4b4b00] text-[#ffffff] rounded-[12px] text-[20px] flex justify-center items-center gap-1 shadow-[0px_6px_0px_#DCDCDC] active:translate-y-[5px] active:shadow-none">
            Новый год
        </button>
      </div>
    </>
  );
};