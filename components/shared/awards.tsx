'use client';

import React, { useEffect, useState, useRef, useCallback } from "react";

function vibrate(ms = 35) {
  if (typeof window !== "undefined" && window.navigator.vibrate) {
    window.navigator.vibrate(ms);
  }
}

import { cn } from "@/lib/utils";
import Image from "next/image";
import { useSession } from "next-auth/react";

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

interface Nomination {
  id: number;
  title: string;
  imgUrl: string;
  candidates: Array<{
    id: number;
    name: string;
  }>;
  _count: {
    candidates: number;
  };
}

interface Props {
  className?: string;
}

export const Awards: React.FC<Props> = ({ className }) => {
  const { data: session } = useSession();
  const [nominations, setNominations] = useState<Nomination[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedNomination, setSelectedNomination] = useState<Nomination | null>(null);
  const [dialogPosition, setDialogPosition] = useState<{ top: number; left: number } | null>(null);
  const [isDialogVisible, setIsDialogVisible] = useState(false);
  const [isButtonPressed, setIsButtonPressed] = useState(false);
  const [votedNominations, setVotedNominations] = useState<Set<number>>(new Set());
  const [votesByNomination, setVotesByNomination] = useState<Record<number, { candidateId: number; candidateName: string; nominationId: number }>>({});
  const buttonRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Функция для расчета позиции диалога относительно кнопки
  const calculateDialogPosition = useCallback((nominationIndex: number) => {
    const button = buttonRefs.current[nominationIndex];
    if (button) {
      const rect = button.getBoundingClientRect();
      return {
        top: rect.bottom + window.scrollY + 10,
        left: rect.left + window.scrollX + rect.width / 2 - 100
      };
    }
    return null;
  }, []);

  // Добавляем стили в head при монтировании компонента
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = snowStyles;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  // Callback для установки рефа по индексу
  const setButtonRef = useCallback((index: number) => (el: HTMLDivElement | null) => {
    buttonRefs.current[index] = el;
  }, []);

  // Управление анимацией появления диалога
  useEffect(() => {
    if (dialogPosition) {
      // Небольшая задержка для плавного появления
      const timer = setTimeout(() => setIsDialogVisible(true), 10);
      return () => clearTimeout(timer);
    } else {
      setIsDialogVisible(false);
    }
  }, [dialogPosition]);

  // Обновление позиции диалога при скролле
  useEffect(() => {
    let rafId: number;

    const updateDialogPosition = () => {
      if (selectedNomination) {
        // Находим индекс выбранной номинации в массиве
        const nominationIndex = nominations.findIndex(nom => nom.id === selectedNomination.id);
        if (nominationIndex !== -1) {
          const position = calculateDialogPosition(nominationIndex);
          if (position) {
            setDialogPosition(position);
          }
        }
      }
    };

    const throttledUpdate = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        updateDialogPosition();
        rafId = 0;
      });
    };

    if (selectedNomination) {
      // Обновляем позицию при монтировании
      updateDialogPosition();

      window.addEventListener('scroll', throttledUpdate);
      window.addEventListener('resize', throttledUpdate);

      return () => {
        window.removeEventListener('scroll', throttledUpdate);
        window.removeEventListener('resize', throttledUpdate);
        if (rafId) {
          cancelAnimationFrame(rafId);
        }
      };
    }
  }, [selectedNomination, nominations, calculateDialogPosition]);

  const offsets = [
    'translate-x-0',
    '-translate-x-8',
    '-translate-x-12',
    '-translate-x-6',
    'translate-x-3',
    'translate-x-12',
    'translate-x-8',
    '-translate-x-0',
    '-translate-x-6',
    'translate-x-3',
    'translate-x-12',
    'translate-x-6'
  ];

  useEffect(() => {
    const fetchNominationsAndVotes = async () => {
      try {
        // Загружаем номинации
        const nominationsResponse = await fetch('/api/nominations');
        if (!nominationsResponse.ok) {
          const errorText = await nominationsResponse.text().catch(() => 'Неизвестная ошибка сервера');
          throw new Error(`Не удалось загрузить номинации: ${nominationsResponse.status} ${errorText}`);
        }
        const nominationsData = await nominationsResponse.json();
        setNominations(nominationsData);

        // Если пользователь авторизован, загружаем его голоса
        if (session?.user?.id) {
          try {
            const votesResponse = await fetch(`/api/user/votes?userId=${session.user.id}`);
            if (votesResponse.ok) {
              const votesData = await votesResponse.json();
              setVotedNominations(new Set(votesData.votedNominationIds || []));
              setVotesByNomination(votesData.votesByNomination || {});
            } else {
              console.warn('Не удалось загрузить голоса пользователя, продолжаем без них');
              // Не устанавливаем ошибку, так как номинации загрузились успешно
            }
          } catch (votesError) {
            console.warn('Ошибка при загрузке голосов пользователя:', votesError);
            // Не устанавливаем ошибку, так как номинации загрузились успешно
          }
        }
      } catch (err) {
        console.error('Ошибка загрузки данных:', err);
        setError(err instanceof Error ? err.message : 'Произошла неизвестная ошибка при загрузке данных');
      } finally {
        setLoading(false);
      }
    };

    fetchNominationsAndVotes();
  }, [session?.user?.id]);

  if (loading) {
    return (
      <div className={cn("pt-[15px] px-[10px] flex items-center gap-[15px]", className)}>
        <div className="h-[5px] flex-1 bg-[#394551] rounded-[5px]" />
        <h1 className="px-2 text-center whitespace-nowrap text-[#394551] text-[18px] shrink-0">Загрузка номинаций...</h1>
        <div className="h-[5px] flex-1 bg-[#394551] rounded-[5px]"/>
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn("pt-[15px] px-[10px] flex items-center gap-[15px]", className)}>
        <div className="h-[5px] flex-1 bg-[#394551] rounded-[5px]" />
        <h1 className="px-2 text-center whitespace-nowrap text-[#394551] text-[18px] shrink-0">Ошибка загрузки</h1>
        <div className="h-[5px] flex-1 bg-[#394551] rounded-[5px]"/>
      </div>
    );
  }

  return (
    <div>
      <div className={cn("pt-[15px] px-[10px] flex items-center gap-[15px]", className)}>
        <div className="h-[5px] flex-1 bg-[#394551] rounded-[5px]" />
        <h1 className="px-2 text-center whitespace-nowrap text-[#394551] text-[18px] shrink-0">Новогодние номинации</h1>
        <div className="h-[5px] flex-1 bg-[#394551] rounded-[5px]"/>
      </div>
      <div className="flex flex-col items-center gap-2">
        {nominations.map((nomination, i) => {
          const imgIdx = Math.floor(i / 3) % 3;
          let extraImg = null;
          if ((i + 1) % 3 === 0) {
            if (imgIdx === 0) {
              extraImg = (
                <span className="absolute right-[-180px] top-1/5 -translate-y-1/2 z-10 pointer-events-none">
                  <Image src="/present.png" alt="Подарок" width={226} height={241} className="w-[200px] h-auto" />
                </span>
              );
            } else if (imgIdx === 1) {
              extraImg = (
                <span className="absolute left-[-190px] top-1/3 -translate-y-1/2 z-10 pointer-events-none">
                  <Image src="/santa.png" alt="Санта" width={120} height={120} className="w-[190px] h-auto" />
                </span>
              );
            } else {
              extraImg = (
                <span className="absolute right-[-180px] top-1/5 -translate-y-1/2 z-10 pointer-events-none">
                  <Image src="/present.png" alt="Подарок" width={226} height={241} className="w-[200px] h-auto" />
                </span>
              );
            }
          }

          return (
            <div
              key={nomination.id}
              className={`relative flex items-center gap-4 mt-4 transition-transform duration-300 ${offsets[i % offsets.length]}`}
            >
              <div
                ref={setButtonRef(i)}
                className={`w-[70px] h-[63px] flex justify-center items-center rounded-full box-border border-[5px] border-solid mb-1 transition-all duration-75 cursor-pointer active:translate-y-[5px] active:shadow-none ${
                  votedNominations.has(nomination.id)
                    ? 'shadow-[0px_6px_0px_#CD3B3E] bg-[#F94D50] border-[#DF4044]'
                    : 'shadow-[0px_6px_0px_#2D383E] bg-[#394551] border-[#404E5B]'
                }`}
                onClick={e => { vibrate();
                  if (selectedNomination?.id === nomination.id) {
                    setIsDialogVisible(false);
                    // Небольшая задержка перед скрытием для плавного исчезновения
                    setTimeout(() => {
                      setSelectedNomination(null);
                      setDialogPosition(null);
                    }, 150);
                  } else {
                    // Если есть открытый диалог, сначала его закрываем
                    if (selectedNomination) {
                      setIsDialogVisible(false);
                      setTimeout(() => {
                        // После закрытия открываем новый диалог
                        setSelectedNomination(nomination);
                        const position = calculateDialogPosition(i);
                        if (position) {
                          setDialogPosition(position);
                        }
                      }, 150);
                    } else {
                      // Если нет открытого диалога, открываем сразу
                      setSelectedNomination(nomination);
                      const position = calculateDialogPosition(i);
                      if (position) {
                        setDialogPosition(position);
                      }
                    }
                  }
                }}
              >
                <Image src={nomination.imgUrl} alt="" width={45} height={45} />
              </div>
              <span className="text-yellow-400 text-[24px] flex items-center">
                <Image src="/icons/star-02.svg" alt="" width={40} height={40} />
              </span>
              {extraImg}

            </div>
          );
        })}
      </div>

      {/* Диалоговое окно рядом с элементом */}
      {selectedNomination && dialogPosition && (
        <div
          className="absolute z-10000"
          style={{ top: dialogPosition.top, left: dialogPosition.left }}
          onClick={e => { vibrate();
            setIsDialogVisible(false);
            // Небольшая задержка перед скрытием для плавного исчезновения
            setTimeout(() => {
              setSelectedNomination(null);
              setDialogPosition(null);
            }, 150);
          }}
        >
          <div
            className={`bg-[#1a282f] border-2 border-[#121a20] rounded-[15px] shadow-lg p-4 pt-4 min-w-[200px] transition-all duration-300 ease-out relative ${
              isDialogVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Стрелочка указывающая вверх на кнопку */}
            <div
              className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-b-8 border-l-transparent border-r-transparent border-b-[#1a282f]"
            ></div>
            <div className="leading-none mt-1 mb-4">
              <h1 className="text-[22px] text-transparent bg-linear-to-r from-gray-100 to-white bg-clip-text mb-2">{selectedNomination.title}</h1>
              <p className="text-[15px] text-transparent bg-linear-to-r from-white to-white bg-clip-text mb-2">
                {votedNominations.has(selectedNomination.id)
                  ? `Ваш выбор: ${votesByNomination[selectedNomination.id]?.candidateName || 'Неизвестного кандидата'}`
                  : `Номинация ${selectedNomination.id} из 12`
                }
              </p>
            </div>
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
                className={`relative z-10 w-full bg-[#FF4B4C] transition-all duration-75 text-[#141F25] rounded-[12px] h-[40px] text-[17px] flex justify-center items-center gap-1 ${isButtonPressed ? 'translate-y-[5px]' : ''} px-4 py-2 cursor-pointer disabled:bg-gray-500 disabled:cursor-not-allowed`}
                onMouseDown={e => { vibrate(); setIsButtonPressed(true); }}
                onMouseUp={() => setIsButtonPressed(false)}
                onMouseLeave={() => setIsButtonPressed(false)}
                onClick={e => { vibrate();
                  // Переходим на страницу голосования
                  window.location.href = `/awards/${selectedNomination.id}/vote`;
                }}
              >
                <p className="pt-0.5">
                  {votedNominations.has(selectedNomination.id) ? 'Переголосовать' : 'Начать голосование'}
                </p>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};