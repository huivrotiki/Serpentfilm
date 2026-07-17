import { NextResponse } from "next/server";
import { ADM_PASS } from "@/lib/constants";

/**
 * POST /api/admin/auth
 * Validates admin password and sets session cookie.
 * Password is checked server-side only — never exposed to client.
 */
export async function POST(request: Request) {
  const { password } = await request.json();

  if (password === ADM_PASS) {
    const response = NextResponse.json({ success: true });
    response.cookies.set("admin_session", "authenticated", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24, // 24 hours
    });
    return response;
  }

  return NextResponse.json({ success: false, error: "Wrong password" }, { status: 401 });
}

/**
 * DELETE /api/admin/auth
 * Logout — clear session cookie.
 */
export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.delete("admin_session");
  return response;
}
