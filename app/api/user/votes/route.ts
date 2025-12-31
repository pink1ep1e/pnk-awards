import { prisma } from "@/prisma/prisma-client"
import { NextResponse } from "next/server"
import { getUserSession } from "@/lib/get-user-session"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    // Получаем все голоса пользователя и соответствующие nomination.id
    const votes = await prisma.vote.findMany({
      where: {
        userId: parseInt(userId, 10)
      },
      include: {
        candidate: {
          include: {
            nomination: true
          }
        }
      }
    })

    // Извлекаем уникальные nomination.id
    const votedNominationIds = [...new Set(votes.map(vote => vote.candidate.nomination.id))]

    // Создаем объект с информацией о голосах по номинациям
    const votesByNomination = votes.reduce((acc, vote) => {
      acc[vote.candidate.nomination.id] = {
        candidateId: vote.candidate.id,
        candidateName: vote.candidate.name,
        nominationId: vote.candidate.nomination.id
      };
      return acc;
    }, {} as Record<number, { candidateId: number; candidateName: string; nominationId: number }>);

    // Проверяем консистентность данных
    const missingNominations = votedNominationIds.filter(id => !votesByNomination[id]);
    if (missingNominations.length > 0) {
      console.warn('Inconsistent vote data for nominations:', missingNominations);
    }

    return NextResponse.json({ votedNominationIds, votesByNomination })
  } catch (error) {
    console.error('Error fetching user votes:', error)
    return NextResponse.json(
      { error: 'Failed to fetch user votes' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const session = await getUserSession()

    if (!session) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const { nominationId, candidateId } = await request.json()

    if (!nominationId || !candidateId) {
      return NextResponse.json(
        { error: 'nominationId and candidateId are required' },
        { status: 400 }
      )
    }

    // Проверяем, что кандидат принадлежит указанной номинации
    const candidate = await prisma.candidate.findFirst({
      where: {
        id: parseInt(candidateId, 10),
        nominationId: parseInt(nominationId, 10)
      }
    })

    if (!candidate) {
      return NextResponse.json(
        { error: 'Invalid candidate or nomination' },
        { status: 400 }
      )
    }

    // Проверяем, что пользователь еще не голосовал за эту номинацию
    const existingVote = await prisma.vote.findFirst({
      where: {
        userId: parseInt(session.id),
        candidate: {
          nominationId: parseInt(nominationId, 10)
        }
      }
    })

    let vote;
    if (existingVote) {
      // Обновляем существующий голос
      vote = await prisma.vote.update({
        where: {
          id: existingVote.id
        },
        data: {
          candidateId: parseInt(candidateId, 10)
        }
      })
    } else {
      // Создаем новый голос
      vote = await prisma.vote.create({
        data: {
          userId: parseInt(session.id, 10),
          candidateId: parseInt(candidateId, 10)
        }
      })
    }

    return NextResponse.json({ vote })
  } catch (error) {
    console.error('Error creating vote:', error)
    return NextResponse.json(
      { error: 'Failed to create vote' },
      { status: 500 }
    )
  }
}
