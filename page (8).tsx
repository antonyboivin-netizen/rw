import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const { meetingId } = await request.json();

  if (!meetingId) {
    return NextResponse.json({ error: "meetingId manquant." }, { status: 400 });
  }

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY n'est pas configurée sur le serveur." },
      { status: 500 }
    );
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });

  const { data: meeting } = await supabase
    .from("meetings")
    .select("*")
    .eq("id", meetingId)
    .single();

  if (!meeting) {
    return NextResponse.json({ error: "Rencontre introuvable." }, { status: 404 });
  }

  const { data: mesures } = await supabase
    .from("meeting_measurements")
    .select("*")
    .eq("meeting_id", meetingId);

  const contexteMe = (mesures ?? [])
    .map(
      (m) =>
        `- ${m.categorie}${m.description ? " (" + m.description + ")" : ""} : ${
          m.longueur_lineaire
            ? `${m.longueur_lineaire} ${m.unite_lineaire} linéaire`
            : `${m.longueur_m ?? "?"}m x ${m.largeur_m ?? "?"}m${m.epaisseur_cm ? ` x ${m.epaisseur_cm}cm` : ""}`
        }`
    )
    .join("\n");

  const prompt = `Tu es un assistant pour une entreprise de construction/excavation au Québec.
Voici les notes brutes prises par un représentant lors d'une rencontre client, ainsi que les mesures prises sur place.
Rédige un résumé clair, professionnel et concis en français (4 à 8 phrases ou puces), qui pourra être relu par un gestionnaire pour préparer une soumission. Ne rajoute aucune information qui n'est pas dans les notes.

Client : ${meeting.client_nom}
Adresse : ${meeting.adresse ?? "non précisée"}

Notes brutes :
${meeting.notes_brutes}

Mesures prises :
${contexteMe || "aucune"}`;

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      const detail = await response.text();
      return NextResponse.json({ error: "Erreur OpenAI : " + detail }, { status: 502 });
    }

    const data = await response.json();
    const resume = data.choices?.[0]?.message?.content?.trim();

    if (!resume) {
      return NextResponse.json({ error: "Réponse vide de l'IA." }, { status: 502 });
    }

    await supabase.from("meetings").update({ notes_resumees: resume }).eq("id", meetingId);

    return NextResponse.json({ resume });
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? "Erreur inconnue." }, { status: 500 });
  }
}
