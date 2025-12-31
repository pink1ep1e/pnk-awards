import GoogleProvider from "next-auth/providers/google"
import { AuthOptions } from "next-auth"
import { prisma } from "@/prisma/prisma-client"

export const authOptions: AuthOptions = {
    providers: [
      GoogleProvider({
        clientId: process.env.GOOGLE_CLIENT_ID!,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        authorization: {
          params: {
            prompt: "consent",
            access_type: "offline",
            response_type: "code"
          }
        }
      }),
    ],
    callbacks: {
      async session({ session, token }) {
        if (session?.user && token.sub) {
          const dbUser = await prisma.user.findFirst({
            where: { googleId: token.sub }
          })
          if (dbUser) {
            session.user.id = dbUser.id.toString()
          }
        }
        return session
      },
      async jwt({ token, user }) {
        if (user) {
          token.sub = user.id
          try {
            const existingUser = await prisma.user.findFirst({
              where: { googleId: token.sub! }
            })
  
            if (!existingUser) {
              await prisma.user.create({
                data: {
                  googleId: token.sub!,
                }
              })
            }
          } catch (error) {
            console.error('Error creating user:', error)
          }
        }
        return token
      }
    },
    session: {
      strategy: "jwt",
    },
    secret: process.env.NEXTAUTH_SECRET,
  }