'use client';

import React, { useEffect, useState } from "react";
import { Header } from "@/components/shared/header";
import { SnowAnimation } from "@/components/shared/snow-animation";
import { getUserSession } from "@/lib/get-user-session";
import { redirect, useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { cn } from "@/lib/utils";

// CSS для анимации снега
const snowStyles = `
  @keyframes snow-fall-1 {
    0% { transform: translateY(-10px) translateX(0px); opacity: 0; }
    10% { opacity: 1; }
    90% { opacity: 1; }
    100% { transform: translateY(50px) translateX(10px); opacity: 0; }
  }

  @keyframes snow-fall-2 {
    0% { transform: translateY(-10px) translateX(0px); opacity: 0; }
    10% { opacity: 1; }
    90% { opacity: 1; }
    100% { transform: translateY(50px) translateX(-15px); opacity: 0; }
  }

  @keyframes snow-fall-3 {
    0% { transform: translateY(-10px) translateX(0px); opacity: 0; }
    10% { opacity: 1; }
    90% { opacity: 1; }
    100% { transform: translateY(50px) translateX(5px); opacity: 0; }
  }

  .animate-snow-fall-1 {
    animation: snow-fall-1 linear infinite;
  }

  .animate-snow-fall-2 {
    animation: snow-fall-2 linear infinite;
  }

  .animate-snow-fall-3 {
    animation: snow-fall-3 linear infinite;
  }
`;

interface Candidate {
  id: number;
  name: string;
}

interface Nomination {
  id: number;
  title: string;
  desc: string;
  imgUrl: string;
  candidates: Candidate[];
}

export default function VotePage() {
  const params = useParams();
  const router = useRouter();
  const nominationId = params.nominationId as string;

  const [nomination, setNomination] = useState<Nomination | null>(null);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isButtonPressed, setIsButtonPressed] = useState(false);
  const [isVoting, setIsVoting] = useState(false);

  // Добавляем стили в head при монтировании компонента
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = snowStyles;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  useEffect(() => {
    const fetchNomination = async () => {
      try {
        const response = await fetch(`/api/nominations/${nominationId}`);
        if (!response.ok) {
          throw new Error('Failed to fetch nomination');
        }
        const data = await response.json();
        setNomination(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    if (nominationId) {
      fetchNomination();
    }
  }, [nominationId]);

  const handleVote = async () => {
    if (!selectedCandidate || !nomination) return;

    setIsVoting(true);
    try {
      const response = await fetch('/api/user/votes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nominationId: nomination.id,
          candidateId: selectedCandidate.id,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to submit vote');
      }

      // Перенаправляем обратно на страницу номинаций
      router.push('/awards');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit vote');
      setIsVoting(false);
    }
  };

  if (loading) {
    return (
      <div className="">
        <SnowAnimation />
        <Header />
        <div className="pt-[15px] px-[10px] flex items-center gap-[15px]">
          <div className="h-[5px] flex-1 bg-[#394551] rounded-[5px]" />
          <h1 className="px-2 text-center whitespace-nowrap text-[#394551] text-[18px] shrink-0">Загрузка...</h1>
          <div className="h-[5px] flex-1 bg-[#394551] rounded-[5px]"/>
        </div>
      </div>
    );
  }

  if (error || !nomination) {
    return (
      <div className="">
        <SnowAnimation />
        <Header />
        <div className="pt-[15px] px-[10px] flex items-center gap-[15px]">
          <div className="h-[5px] flex-1 bg-[#394551] rounded-[5px]" />
          <h1 className="px-2 text-center whitespace-nowrap text-[#394551] text-[18px] shrink-0">Ошибка загрузки</h1>
          <div className="h-[5px] flex-1 bg-[#394551] rounded-[5px]"/>
        </div>
      </div>
    );
  }

  return (
    <div className="">
      <SnowAnimation />
      <Header />

      {/* Заголовок номинации */}
      <div className="pt-[15px] px-[10px] flex items-center gap-[15px]">
        <div className="h-[5px] flex-1 bg-[#394551] rounded-[5px]" />
        <h1 className="px-2 text-center whitespace-nowrap text-[#394551] text-[18px] shrink-0">{nomination.title}</h1>
        <div className="h-[5px] flex-1 bg-[#394551] rounded-[5px]"/>
      </div>
      <h1 className="px-2 text-center whitespace-nowrap text-[#394551] text-[18px] shrink-0 mt-2">{nomination.desc}</h1>


      {/* Список кандидатов */}
      <div className="px-4 pt-6 pb-32">
        <div className="space-y-3">
          {nomination.candidates.map((candidate, index) => (
            <div
              key={candidate.id}
              className={`relative p-4 rounded-[12px] border-2 transition-all duration-200 cursor-pointer ${
                selectedCandidate?.id === candidate.id
                  ? 'border-[#FF4B4C] bg-[#FF4B4C]/10 shadow-lg'
                  : 'border-[#394551] bg-[#1a282f] hover:border-[#FF4B4C]/50'
              }`}
              onClick={() => setSelectedCandidate(candidate)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-bold ${
                    selectedCandidate?.id === candidate.id
                      ? 'border-[#FF4B4C] bg-[#FF4B4C] text-[#141F25]'
                      : 'border-[#394551] bg-[#394551] text-white'
                  }`}>
                    {index + 1}
                  </div>
                  <span className="text-white text-[16px] font-medium">{candidate.name}</span>
                </div>
                {selectedCandidate?.id === candidate.id && (
                  <div className="text-[#FF4B4C]">
                    <Image src="/icons/star-02.svg" alt="Выбран" width={24} height={24} />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Фиксированная кнопка голосования */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-[#0f1419] to-transparent">
        <div className={`relative overflow-hidden rounded-[12px] ${isButtonPressed ? 'translate-y-[5px]' : 'shadow-[0px_6px_0px_#CD3B3E]'} transition-all duration-75`}>
          {/* Снежинки анимации */}
          <div className="absolute inset-0 pointer-events-none z-20">
            {[...Array(15)].map((_, i) => (
              <div
                key={i}
                className={`absolute w-1 h-1 bg-white rounded-full opacity-80 animate-snow-fall-${i % 2 + 1}`}
                style={{
                  left: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 3}s`,
                  animationDuration: `${2 + Math.random() * 2}s`,
                }}
              />
            ))}
            {[...Array(8)].map((_, i) => (
              <div
                key={`large-${i}`}
                className={`absolute w-1.5 h-1.5 bg-white rounded-full opacity-60 animate-snow-fall-${(i % 2) + 1}`}
                style={{
                  left: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 4}s`,
                  animationDuration: `${3 + Math.random() * 2}s`,
                }}
              />
            ))}
          </div>

          <button
            className={`relative z-10 w-full bg-[#FF4B4C] transition-all duration-75 text-[#141F25] rounded-[12px] h-[50px] text-[18px] flex justify-center items-center gap-2 ${isButtonPressed ? 'translate-y-[5px]' : ''} px-4 py-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
            onMouseDown={() => setIsButtonPressed(true)}
            onMouseUp={() => setIsButtonPressed(false)}
            onMouseLeave={() => setIsButtonPressed(false)}
            onClick={handleVote}
            disabled={!selectedCandidate || isVoting}
          >
            <span className="pt-0.5">
              {isVoting ? 'Голосование...' : 'Проголосовать'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
