'use client';

import React from "react";
import { cn } from "@/lib/utils";
import Image from "next/image";

interface Props {
  className?: string;
}

export const Header: React.FC<Props> = ({ className }) => {
  return (
    <div className={cn("pt-[18px] px-[15px] flex justify-between items-center", className)}>
		<Image src="/logo.svg" alt="" width={167} height={58} />
        <div className="flex justify-center items-center text-right">
            <div className="leading-none">
                <p className="font-ultra-bold text-[22px]">365</p>
                <p className="text-[22px]">дней</p>
            </div>
            <Image src="/icons/Fire.svg" alt="" width={55} height={55} />
        </div>
	</div>
  );
};