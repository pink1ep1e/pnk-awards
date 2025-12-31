import { prisma } from "@/prisma/prisma-client"
import { NextResponse } from "next/server"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ nominationId: string }> }
) {
  try {
    const { nominationId: nominationIdParam } = await params;
    const nominationId = parseInt(nominationIdParam)

    if (isNaN(nominationId)) {
      return NextResponse.json(
        { error: 'Invalid nomination ID' },
        { status: 400 }
      )
    }

    const nomination = await prisma.nomination.findUnique({
      where: {
        id: nominationId
      },
      include: {
        candidates: true,
        _count: {
          select: {
            candidates: true
          }
        }
      }
    })

    if (!nomination) {
      return NextResponse.json(
        { error: 'Nomination not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(nomination)
  } catch (error) {
    console.error('Error fetching nomination:', error)
    return NextResponse.json(
      { error: 'Failed to fetch nomination' },
      { status: 500 }
    )
  }
}
