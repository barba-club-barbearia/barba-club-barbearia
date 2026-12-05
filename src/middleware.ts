import { type NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(req: NextRequest) {
  const token = await getToken({ req });
  const { pathname } = req.nextUrl;

  const validRoutes = [
    "/",
    "/entrar",
    "/esqueci-senha",
    "/cadastrar",
    "/cortes",
    "/configuracoes",
    "/usuarios",
  ];

  const isValidRoute = validRoutes.includes(pathname);

  if (!isValidRoute) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  const publicRoutes = ["/entrar", "/esqueci-senha", "/cadastrar"];
  if (token && publicRoutes.includes(pathname)) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  if (publicRoutes.includes(pathname)) {
    return NextResponse.next();
  }

  if (!token) {
    return NextResponse.redirect(new URL("/entrar", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/entrar",
    "/esqueci-senha",
    "/cadastrar",
    "/cortes",
    "/configuracoes",
    "/usuarios",
  ],
};
