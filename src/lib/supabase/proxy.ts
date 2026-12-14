import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isAllowedEmail } from "@/lib/allowed";

/**
 * Refreshes the Supabase session cookie and gates every route.
 * Uses getUser() (verified against Supabase Auth), never getSession().
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (toSet) => {
          toSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const isLogin = path.startsWith("/login");
  const allowed = !!user && isAllowedEmail(user.email);

  const redirectTo = (to: string) => {
    const url = request.nextUrl.clone();
    url.pathname = to;
    url.search = "";
    const res = NextResponse.redirect(url);
    // carry refreshed/cleared auth cookies over to the redirect
    response.cookies.getAll().forEach((c) => res.cookies.set(c));
    return res;
  };

  if (user && !allowed) {
    // Signed in with an email that isn't on the list — kill the session.
    await supabase.auth.signOut();
    if (!isLogin) return redirectTo("/login");
    return response;
  }

  if (!allowed && !isLogin) return redirectTo("/login");
  if (allowed && isLogin) return redirectTo("/");

  return response;
}
