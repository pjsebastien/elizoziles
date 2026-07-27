import { MailCheck } from "lucide-react";
import { getContactMessages } from "@/lib/data";
import { formatDateFr } from "@/lib/dates";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { cn } from "@/lib/utils";
import { toggleRead, deleteMessage } from "./actions";

export const dynamic = "force-dynamic";

export default async function MessagesPage() {
  const messages = await getContactMessages();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl md:text-3xl">Messages</h1>
        <p className="mt-1 text-vanille">Les messages envoyés via le formulaire de contact du site.</p>
      </header>

      {messages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-kaz py-14 text-center">
          <div className="mx-auto mb-3 inline-flex h-14 w-14 items-center justify-center rounded-full bg-sab text-vanille">
            <MailCheck size={26} />
          </div>
          <p className="font-display text-lg">Aucun message</p>
          <p className="mt-1 text-sm text-vanille">Les messages de contact apparaîtront ici.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((m) => (
            <div key={m.id} className={cn("rounded-2xl border bg-kaz p-5", m.read ? "border-line" : "border-flamboyant/40")}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-semibold">
                    {m.name}
                    {!m.read && <span className="ml-2 rounded-full bg-flamboyant px-2 py-0.5 text-xs font-medium text-white">Nouveau</span>}
                  </div>
                  <a href={`mailto:${m.email}`} className="text-sm text-lagon">{m.email}</a>
                </div>
                <span className="shrink-0 text-xs text-vanille">
                  {formatDateFr(new Date(m.createdAt).toISOString().slice(0, 10))}
                </span>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-basalte/85">{m.message}</p>
              <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
                <form action={toggleRead}>
                  <input type="hidden" name="id" value={m.id} />
                  <input type="hidden" name="read" value={String(m.read)} />
                  <SubmitButton className="text-xs font-medium text-vanille hover:text-basalte">
                    {m.read ? "Marquer comme non lu" : "Marquer comme lu"}
                  </SubmitButton>
                </form>
                <div className="flex items-center gap-4">
                  <a href={`mailto:${m.email}`} className="text-xs font-semibold text-lagon">Répondre</a>
                  <form action={deleteMessage}>
                    <input type="hidden" name="id" value={m.id} />
                    <SubmitButton confirm="Supprimer ce message ?" className="text-xs font-medium text-flamboyant hover:underline">
                      Supprimer
                    </SubmitButton>
                  </form>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
