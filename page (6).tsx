import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const SYSTEM_PROMPT = `Tu es l'assistant intégré à ChantierPro, un logiciel de gestion de projets et de soumissions pour une entreprise de construction/excavation/aménagement paysager au Québec (agrégats, asphalte, pavé uni, bordures).
Tu aides les utilisateurs (admin, gestionnaire, représentant, employé) à :
- rédiger ou améliorer des descriptions de soumissions, courriels aux clients, ou notes de projet ;
- répondre à des questions générales sur la construction, les matériaux, ou l'utilisation de l'application ;
- faire des calculs rapides quand on te les demande.
Réponds toujours en français, de façon concise et professionnelle. Si on te demande quelque chose hors de tes capacités (ex: accéder à des données précises non fournies dans la conversation), dis-le clairement.`;

export async function POST(request: Request) {
  const { messages } = await request.json();

  if (!Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json({ error: "messages manquants." }, { status: 400 });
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

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
        temperature: 0.5,
      }),
    });

    if (!response.ok) {
      const detail = await response.text();
      return NextResponse.json({ error: "Erreur OpenAI : " + detail }, { status: 502 });
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content?.trim();

    return NextResponse.json({ reply });
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? "Erreur inconnue." }, { status: 500 });
  }
}
