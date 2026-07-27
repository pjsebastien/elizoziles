"use client";
import { useCallback, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { useRouter } from "next/navigation";
import { X, Upload, Loader2, Check, ImageUp } from "lucide-react";
import { getCroppedBlob } from "@/lib/crop";
import type { Room } from "@/lib/db/schema";

export interface Slot {
  label: string;
  category: string;
  aspect: number;
  targetWidth: number;
  roomId?: number;
}

export function PhotoCropModal({
  slot,
  rooms,
  onClose,
}: {
  slot: Slot;
  rooms: Room[];
  onClose: () => void;
}) {
  const router = useRouter();
  const [src, setSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [pixels, setPixels] = useState<Area | null>(null);
  const [alt, setAlt] = useState("");
  const [roomId, setRoomId] = useState<string>(slot.roomId ? String(slot.roomId) : rooms[0] ? String(rooms[0].id) : "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => setSrc(reader.result as string);
    reader.readAsDataURL(f);
  };

  const onCropComplete = useCallback((_area: Area, areaPixels: Area) => setPixels(areaPixels), []);

  async function submit() {
    if (!src || !pixels) return;
    setBusy(true);
    setError("");
    try {
      const blob = await getCroppedBlob(src, pixels, slot.targetWidth);
      const fd = new FormData();
      fd.append("file", blob, "photo.jpg");
      fd.append("category", slot.category);
      fd.append("alt", alt);
      if (slot.category === "room" && roomId) fd.append("roomId", roomId);
      const res = await fetch("/api/admin/photos", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Échec de l'envoi.");
      router.refresh();
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur");
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-basalte/60 p-0 sm:items-center sm:p-4">
      <div className="max-h-[94vh] w-full overflow-y-auto rounded-t-2xl bg-kaz sm:max-w-lg sm:rounded-2xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-line bg-kaz p-4">
          <h3 className="font-display text-lg">Ajouter une photo</h3>
          <button onClick={onClose} className="rounded-full p-1 hover:bg-sab" aria-label="Fermer"><X size={20} /></button>
        </div>

        <div className="space-y-4 p-4">
          <p className="text-sm text-vanille">
            Emplacement : <strong className="text-basalte">{slot.label}</strong>
          </p>

          {!src ? (
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line py-12 text-vanille hover:bg-sab">
              <ImageUp size={30} />
              <span className="font-medium text-basalte">Choisir une photo</span>
              <span className="text-xs">depuis votre téléphone ou ordinateur</span>
              <input type="file" accept="image/*" onChange={onFile} className="hidden" />
            </label>
          ) : (
            <>
              <div className="relative h-72 w-full overflow-hidden rounded-xl bg-basalte">
                <Cropper
                  image={src}
                  crop={crop}
                  zoom={zoom}
                  aspect={slot.aspect}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={onCropComplete}
                />
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-vanille">Zoom</span>
                <input type="range" min={1} max={3} step={0.01} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="flex-1 accent-flamboyant" />
              </div>
              <p className="text-center text-xs text-vanille">
                Déplacez et zoomez pour cadrer. Le bon format est imposé automatiquement.
              </p>

              {slot.category === "room" && (
                <label className="block">
                  <span className="label">Chambre concernée</span>
                  <select value={roomId} onChange={(e) => setRoomId(e.target.value)} className="select">
                    {rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                  </select>
                </label>
              )}

              <label className="block">
                <span className="label">Description de la photo</span>
                <input
                  value={alt}
                  onChange={(e) => setAlt(e.target.value)}
                  placeholder="Ex : la terrasse avec vue sur l'océan"
                  className="input"
                />
                <span className="mt-1 block text-xs text-vanille">Sert au référencement et aux personnes malvoyantes.</span>
              </label>

              {error && <p className="rounded-xl bg-flamboyant/10 px-3 py-2 text-sm text-flamboyant">{error}</p>}

              <div className="flex gap-3 pb-2">
                <button onClick={() => setSrc(null)} className="btn btn-ghost flex-1">
                  <Upload size={16} /> Changer
                </button>
                <button onClick={submit} disabled={busy || !pixels} className="btn btn-primary flex-1">
                  {busy ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />} Valider
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
