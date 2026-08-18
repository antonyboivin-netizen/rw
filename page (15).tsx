import { NextResponse } from "next/server";
import { createClient as createServiceClient } from "@supabase/supabase-js";
import { echangerCodePourJetons } from "@/lib/google";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const profileId = url.searchParams.get("state"); // défini dans /api/google/connect

  if (!code || !profileId) {
    return NextResponse.redirect(new URL("/parametres?google=erreur", request.url));
  }

  try {
    const jetons = await echangerCodePourJetons(code);

    const admin = createServiceClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const { data: profile } = await admin
      .from("profiles")
      .select("organization_id")
      .eq("id", profileId)
      .single();

    if (!profile || !jetons.refresh_token) {
      return NextResponse.redirect(new URL("/parametres?google=erreur", request.url));
    }

    const expiry = new Date(Date.now() + jetons.expires_in * 1000).toISOString();

    await admin.from("google_tokens").upsert({
      profile_id: profileId,
      organization_id: profile.organization_id,
      refresh_token: jetons.refresh_token,
      access_token: jetons.access_token,
      expiry,
    });

    return NextResponse.redirect(new URL("/parametres?google=connecte", request.url));
  } catch (err) {
    return NextResponse.redirect(new URL("/parametres?google=erreur", request.url));
  }
}
