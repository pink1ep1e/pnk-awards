import { prisma } from "@/prisma/prisma-client"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const nominations = await prisma.nomination.findMany({
      include: {
        candidates: true,
        _count: {
          select: {
            candidates: true
          }
        }
      },
      orderBy: {
        createdAt: 'asc'
      }
    })

    return NextResponse.json(nominations)
  } catch (error) {
    console.error('Error fetching nominations:', error)
    return NextResponse.json(
      { error: 'Failed to fetch nominations' },
      { status: 500 }
    )
  }
}
