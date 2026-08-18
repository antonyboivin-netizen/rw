import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getGoogleAuthUrl } from "@/lib/google";

export async function GET(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_REDIRECT_URI) {
    return NextResponse.json(
      { error: "Variables GOOGLE_CLIENT_ID / GOOGLE_REDIRECT_URI manquantes." },
      { status: 500 }
    );
  }

  // "state" transporte l'id de l'utilisateur pour le retrouver au retour.
  const url = getGoogleAuthUrl(user.id);
  return NextResponse.redirect(url);
}
