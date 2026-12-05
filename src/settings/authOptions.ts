/* eslint-disable @typescript-eslint/no-explicit-any */

import { PrismaAdapter } from "@auth/prisma-adapter";
import { compare } from "bcrypt";
import type { AuthOptions } from "next-auth";
import type { JWT } from "next-auth/jwt";
import CredentialsProvider from "next-auth/providers/credentials";
import { ensureUserBarberId } from "@/lib/defaultBarber";
import prisma from "@/lib/prisma";

export const authOptions: AuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Senha", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Credenciais inválidas");
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user) {
          throw new Error("Usuário não encontrado");
        }

        const isPasswordValid = await compare(
          credentials.password,
          user.password
        );

        if (!isPasswordValid) {
          throw new Error("Senha incorreta");
        }

        const barberId = user.barberId ?? (await ensureUserBarberId(user.id));

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          isAdmin: user.isAdmin,
          barberId,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({
      token,
      user,
      trigger,
      session,
    }: {
      token: JWT;
      user: any;
      trigger?: any;
      session?: any;
    }) {
      if (user) {
        token.isAdmin = user.isAdmin;
        token.id = user.id;
        token.barberId = user.barberId;
      }

      // Barber fallback for older sessions (not polled — only when JWT runs).
      if (token.id && !token.barberId) {
        token.barberId = await ensureUserBarberId(token.id as string);
      }

      // Realtime promote/demote updates the JWT without re-login.
      if (trigger === "update" && session?.user) {
        if (typeof session.user.isAdmin === "boolean") {
          token.isAdmin = session.user.isAdmin;
        }
        if (session.user.barberId) {
          token.barberId = session.user.barberId;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.isAdmin = token.isAdmin as boolean;
        session.user.barberId = token.barberId as string;
        delete session.user.image;
      }

      return session;
    },
  },
  session: { strategy: "jwt" },
  pages: { signIn: "/entrar", signOut: "/entrar" },
};
