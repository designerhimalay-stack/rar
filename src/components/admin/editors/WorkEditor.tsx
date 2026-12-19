"use client";

import type { EditorProps } from "@/components/admin/AdminApp";
import { Card, Field, ListEditor, Select, TextArea, TextInput, Toggle } from "@/components/admin/ui";

export function WorkEditor({ content, update }: EditorProps) {
  const w = content.work;
  const set = (patch: Partial<typeof w>) => update((c) => ({ ...c, work: { ...c.work, ...patch } }));
  return (
    <>
      <Card title="Header">
        <div className="grid grid-cols-1 gap-4 tablet:grid-cols-2">
          <Field label="Eyebrow"><TextInput value={w.eyebrow} onChange={(v) => set({ eyebrow: v })} /></Field>
          <Field label="Link (to the categories)" hint="Leave empty to hide it."><TextInput value={w.link.label} onChange={(v) => set({ link: { ...w.link, label: v } })} /></Field>
        </div>
        <Field label="Heading"><TextInput value={w.heading} onChange={(v) => set({ heading: v })} /></Field>
        <Field label="Subtitle" hint="Leave empty to hide it."><TextInput value={w.subtitle} onChange={(v) => set({ subtitle: v })} /></Field>
      </Card>
      <Card title="The figure" hint="Sits at the far end of the header line on a wide screen, under the link on a narrow one. It counts up from zero the first time a visitor reaches it.">
        <Toggle checked={w.figure.enabled} onChange={(enabled) => set({ figure: { ...w.figure, enabled } })} label="Show the figure" hint="Off leaves the header as a single column." />
        <div className="grid grid-cols-1 gap-4 tablet:grid-cols-3">
          <Field label="Number" hint="Digits only. It is what the count runs up to.">
            <TextInput value={String(w.figure.value)} onChange={(v) => set({ figure: { ...w.figure, value: Math.max(0, Math.round(Number(v.replace(/[^0-9]/g, "")) || 0)) } })} />
          </Field>
          <Field label="After the number" hint="For example + or %. Leave empty for none.">
            <TextInput value={w.figure.suffix} onChange={(v) => set({ figure: { ...w.figure, suffix: v } })} />
          </Field>
          <Field label="Caption" hint="The line under the number.">
            <TextInput value={w.figure.label} onChange={(v) => set({ figure: { ...w.figure, label: v } })} />
          </Field>
        </div>
      </Card>
      <Card title="Client feedback" hint="The cards that drift across the band, in order. Use real reviews only, with the client’s permission; the ones supplied at launch are samples to replace.">
        <ListEditor
          items={w.reviews}
          onChange={(reviews) => set({ reviews })}
          add={() => ({ quote: "", name: "", detail: "", rating: 5 })}
          addLabel="Add a review"
          empty="No reviews yet: the band shows only its header and the stats ribbon."
          render={(r, upd) => (
            <div className="flex flex-col gap-3">
              <Field label="What they said"><TextArea value={r.quote} onChange={(quote) => upd({ ...r, quote })} rows={3} /></Field>
              <div className="grid grid-cols-1 gap-3 tablet:grid-cols-[1fr_1fr_120px]">
                <Field label="Name"><TextInput value={r.name} onChange={(name) => upd({ ...r, name })} placeholder="e.g. Sarah M." /></Field>
                <Field label="Detail" hint="What they did with you."><TextInput value={r.detail} onChange={(detail) => upd({ ...r, detail })} placeholder="Bought in Dubai Hills" /></Field>
                <Field label="Stars">
                  <Select value={String(r.rating) as "5" | "4" | "3"} onChange={(v) => upd({ ...r, rating: Number(v) })} options={["5", "4", "3"] as const} />
                </Field>
              </div>
            </div>
          )}
        />
      </Card>
      <Card title="Stats ribbon" hint="Short statements that drift below the feedback.">
        <ListEditor items={w.stats} onChange={(stats) => set({ stats })} add={() => "New statement"} addLabel="Add a statement" render={(s, upd) => <TextInput value={s} onChange={upd} />} />
      </Card>
    </>
  );
}
