import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { obtenirAccessTokenValide } from "@/lib/google";

async function pousserVersGoogle(supabase: any, profileId: string, meetingId: string) {
  const accessToken = await obtenirAccessTokenValide(profileId);
  if (!accessToken) return { error: "Google Agenda non connecté." };

  const { data: meeting } = await supabase.from("meetings").select("*").eq("id", meetingId).single();
  if (!meeting) return { error: "Rencontre introuvable." };

  const debut = new Date(meeting.date_rencontre);
  const fin = new Date(debut.getTime() + 60 * 60 * 1000); // 1h par défaut

  const event = {
    summary: `Rencontre — ${meeting.client_nom}`,
    location: meeting.adresse ?? undefined,
    description: meeting.notes_brutes ?? undefined,
    start: { dateTime: debut.toISOString() },
    end: { dateTime: fin.toISOString() },
  };

  const url = meeting.google_event_id
    ? `https://www.googleapis.com/calendar/v3/calendars/primary/events/${meeting.google_event_id}`
    : `https://www.googleapis.com/calendar/v3/calendars/primary/events`;

  const res = await fetch(url, {
    method: meeting.google_event_id ? "PATCH" : "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(event),
  });

  if (!res.ok) return { error: await res.text() };

  const data = await res.json();
  await supabase.from("meetings").update({ google_event_id: data.id }).eq("id", meetingId);

  return { success: true, eventId: data.id };
}

async function tirerDeGoogle(supabase: any, profileId: string, organizationId: string) {
  const accessToken = await obtenirAccessTokenValide(profileId);
  if (!accessToken) return { error: "Google Agenda non connecté." };

  const timeMin = new Date().toISOString();
  const timeMax = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(); // 30 prochains jours

  const params = new URLSearchParams({
    timeMin,
    timeMax,
    singleEvents: "true",
    orderBy: "startTime",
  });

  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events?${params.toString()}`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );

  if (!res.ok) return { error: await res.text() };

  const data = await res.json();
  const evenements = data.items ?? [];

  let importes = 0;
  for (const ev of evenements) {
    if (!ev.start?.dateTime) continue; // ignore les événements "journée entière"

    const { data: existant } = await supabase
      .from("meetings")
      .select("id")
      .eq("google_event_id", ev.id)
      .maybeSingle();

    if (existant) continue;

    await supabase.from("meetings").insert({
      organization_id: organizationId,
      representant_id: profileId,
      client_nom: ev.summary ?? "Événement Google Agenda",
      adresse: ev.location ?? null,
      date_rencontre: ev.start.dateTime,
      notes_brutes: ev.description ?? null,
      statut: "a_faire",
      google_event_id: ev.id,
      created_by: profileId,
    });
    importes++;
  }

  return { success: true, importes };
}

export async function POST(request: Request) {
  const { action, meetingId } = await request.json();

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, organization_id")
    .eq("id", user.id)
    .single();
  if (!profile) return NextResponse.json({ error: "Profil introuvable." }, { status: 404 });

  if (action === "push") {
    if (!meetingId) return NextResponse.json({ error: "meetingId manquant." }, { status: 400 });
    const result = await pousserVersGoogle(supabase, profile.id, meetingId);
    if ("error" in result) return NextResponse.json(result, { status: 400 });
    return NextResponse.json(result);
  }

  if (action === "pull") {
    const result = await tirerDeGoogle(supabase, profile.id, profile.organization_id);
    if ("error" in result) return NextResponse.json(result, { status: 400 });
    return NextResponse.json(result);
  }

  return NextResponse.json({ error: "Action inconnue (push ou pull attendu)." }, { status: 400 });
}
