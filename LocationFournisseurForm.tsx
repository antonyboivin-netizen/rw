"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type { EntityTypePhoto, Photo } from "@/lib/types";

export default function PhotoGallery({
  entityType,
  entityId,
  organizationId,
  readOnly = false,
}: {
  entityType: EntityTypePhoto;
  entityId: string;
  organizationId: string;
  readOnly?: boolean;
}) {
  const supabase = createClient();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const charger = useCallback(async () => {
    const { data } = await supabase
      .from("photos")
      .select("*")
      .eq("entity_type", entityType)
      .eq("entity_id", entityId)
      .order("created_at", { ascending: false });
    setPhotos((data as Photo[]) ?? []);
  }, [entityType, entityId]);

  useEffect(() => {
    charger();
  }, [charger]);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);

    const { data: userData } = await supabase.auth.getUser();

    for (const file of Array.from(files)) {
      const path = `${organizationId}/${entityType}/${entityId}/${Date.now()}-${file.name}`;
      const { error: uploadError } = await supabase.storage.from("photos").upload(path, file);

      if (uploadError) {
        setError(
          "Échec du téléversement : " +
            uploadError.message +
            " (avez-vous créé le bucket public 'photos' dans Supabase Storage ?)"
        );
        continue;
      }

      const { data: publicUrl } = supabase.storage.from("photos").getPublicUrl(path);

      await supabase.from("photos").insert({
        organization_id: organizationId,
        entity_type: entityType,
        entity_id: entityId,
        url: publicUrl.publicUrl,
        uploaded_by: userData.user?.id ?? null,
      });
    }

    setUploading(false);
    charger();
  }

  async function supprimer(photo: Photo) {
    await supabase.from("photos").delete().eq("id", photo.id);
    charger();
  }

  return (
    <div>
      {!readOnly && (
        <label className="btn-secondary text-sm inline-block cursor-pointer mb-3">
          {uploading ? "Envoi en cours..." : "+ Ajouter des photos"}
          <input
            type="file"
            accept="image/*"
            multiple
            capture="environment"
            className="hidden"
            disabled={uploading}
            onChange={(e) => handleFiles(e.target.files)}
          />
        </label>
      )}

      {error && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded px-3 py-2 mb-3">
          {error}
        </p>
      )}

      {photos.length === 0 ? (
        <p className="text-sm text-slate-600">Aucune photo.</p>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {photos.map((p) => (
            <div key={p.id} className="relative group">
              <a href={p.url} target="_blank" rel="noreferrer">
                <img
                  src={p.url}
                  alt={p.legende ?? ""}
                  className="w-full aspect-square object-cover rounded border border-slate-800"
                />
              </a>
              {!readOnly && (
                <button
                  onClick={() => supprimer(p)}
                  className="absolute top-1 right-1 bg-slate-950/80 text-red-400 text-xs rounded px-1.5 py-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
