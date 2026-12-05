import { NextResponse, type NextRequest } from "next/server";
import { createTorreClient, verifiedTorreAdmin } from "@/src/lib/torre/auth";
import { safeTorreDestination } from "@/src/lib/torre/destination";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const client = createTorreClient({
    getAll: () => request.cookies.getAll(),
    setAll(items) {
      for (const { name, value } of items) request.cookies.set(name, value);
      response = NextResponse.next({ request });
      for (const { name, value, options } of items) response.cookies.set(name, value, options);
    },
  });

  const { pathname, search } = request.nextUrl;
  if (pathname !== "/torre/login" && !(await verifiedTorreAdmin(client))) {
    const login = request.nextUrl.clone();
    login.pathname = "/torre/login";
    login.search = "";
    login.searchParams.set("proximo", safeTorreDestination(pathname + search));

    const denied = request.method === "GET" || request.method === "HEAD"
      ? NextResponse.redirect(login)
      : new NextResponse(null, { status: 401 });

    for (const cookie of response.cookies.getAll()) denied.cookies.set(cookie);
    response = denied;
  }

  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  return response;
}

export const config = { matcher: "/torre/:path*" };
