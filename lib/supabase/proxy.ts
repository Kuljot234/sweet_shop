import { NextResponse, type NextRequest } from "next/server"
import { createServerClient } from "@supabase/ssr"

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const userId = request.cookies.get("user_id")?.value

  // Protect admin and shop routes - require authentication
  const protectedPaths = ["/admin", "/shop"]
  const isProtectedPath = protectedPaths.some((path) => request.nextUrl.pathname.startsWith(path))

  if (isProtectedPath && !userId) {
    const url = request.nextUrl.clone()
    url.pathname = "/auth/login"
    return NextResponse.redirect(url)
  }

  // If user is authenticated and accessing admin route, check if they're an admin
  if (request.nextUrl.pathname.startsWith("/admin") && userId) {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll()
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
            supabaseResponse = NextResponse.next({
              request,
            })
            cookiesToSet.forEach(({ name, value, options }) => supabaseResponse.cookies.set(name, value, options))
          },
        },
      },
    )

    const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", userId).single()

    if (!profile?.is_admin) {
      const url = request.nextUrl.clone()
      url.pathname = "/shop"
      return NextResponse.redirect(url)
    }
  }

  return supabaseResponse
}
