"use client";
import { useActionState } from "react";
import { saveContent } from "@/app/admin/(app)/contenu/actions";
import type { SaveState } from "@/lib/admin-types";
import type { SiteContent } from "@/lib/db/schema";
import { SaveBar } from "./SaveBar";

function groupBy<T>(arr: T[], key: (t: T) => string): Record<string, T[]> {
  const out: Record<string, T[]> = {};
  for (const x of arr) (out[key(x)] ||= []).push(x);
  return out;
}

export function ContentForm({ items }: { items: SiteContent[] }) {
  const [state, action, pending] = useActionState<SaveState, FormData>(saveContent, {});
  const groups = groupBy(items, (i) => i.groupName);

  return (
    <form action={action} className="space-y-6">
      {Object.entries(groups).map(([group, rows]) => (
        <section key={group} className="rounded-2xl border border-line bg-kaz p-5">
          <h2 className="mb-3 font-display text-lg">{group}</h2>
          <div className="space-y-4">
            {rows.map((r) => (
              <label key={r.key} className="block">
                <span className="label">{r.label || r.key}</span>
                <textarea
                  name={`content:${r.key}`}
                  defaultValue={r.value}
                  rows={r.value.length > 90 ? 4 : 2}
                  className="textarea"
                />
              </label>
            ))}
          </div>
        </section>
      ))}
      <SaveBar pending={pending} state={state} />
    </form>
  );
}
