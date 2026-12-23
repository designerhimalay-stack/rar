"use client";

import type { EditorProps } from "@/components/admin/AdminApp";
import { Card, Field, ListEditor, TextArea, TextInput, Toggle } from "@/components/admin/ui";
import { ImageSlot } from "@/components/admin/MediaPicker";
import { AREA_GUIDE_FIELDS, areaHref, emptyAreaGuide, inArea, type Area } from "@/lib/cms/schema";

/** Areas and Communities: the heading, and each area's photo, name, guide and the listings it links to. */
export function AreasEditor({ content, update, setMedia }: EditorProps) {
  const a = content.areas;
  const set = (patch: Partial<typeof a>) => update((c) => ({ ...c, areas: { ...c.areas, ...patch } }));
  return (
    <>
      <Card title="Areas and Communities" hint="The area photos stack in the middle of the screen and spread to three on each side as a visitor scrolls, with the heading appearing between them. On a phone they are a two-column grid.">
        <Toggle checked={a.enabled} onChange={(enabled) => set({ enabled })} label="Show this section" hint="Off removes it from the page (the menu’s Explore Communities link then has nowhere to go)." />
      </Card>
      <Card title="Words">
        <div className="grid grid-cols-1 gap-4 tablet:grid-cols-2">
          <Field label="Eyebrow" hint="Leave empty to hide it."><TextInput value={a.eyebrow} onChange={(v) => set({ eyebrow: v })} /></Field>
          <Field label="Heading"><TextInput value={a.heading} onChange={(v) => set({ heading: v })} /></Field>
        </div>
        <Field label="Sub-line" hint="The area names are added after it, e.g. “Dubai area guides covering Dubai Marina, Downtown Dubai … and Dubai Hills Estate.”"><TextInput value={a.subtitle} onChange={(v) => set({ subtitle: v })} /></Field>
        <div className="grid grid-cols-1 gap-4 tablet:grid-cols-2">
          <Field label="Button" hint="Leave empty to hide it."><TextInput value={a.cta.label} onChange={(v) => set({ cta: { ...a.cta, label: v } })} /></Field>
          <Field label="Goes to"><TextInput value={a.cta.href} onChange={(v) => set({ cta: { ...a.cta, href: v } })} /></Field>
        </div>
      </Card>
      <Card title="The areas" hint="Six fill the layout: the first three down the left, the last three down the right. A click opens the area's guide, which links to the listings filtered to the area.">
        <ListEditor
          items={a.items}
          onChange={(items) => set({ items })}
          max={6}
          add={(): Area => ({ name: "", image: content.media.find((m) => !m.archived)?.src ?? "", match: "", guide: emptyAreaGuide() })}
          addLabel="Add an area"
          render={(area, upd) => {
            const count = content.properties.filter((p) => inArea(p, area.match || area.name)).length;
            return (
              <div className="flex flex-col gap-4 tablet:flex-row tablet:items-start">
                <div className="w-[160px] shrink-0">
                  {/* a new photo drops the old photo's credit */}
                  <ImageSlot value={area.image || null} onChange={(image) => image && image !== area.image && upd({ ...area, image, credit: undefined })} media={content.media} onUploaded={setMedia} aspect="aspect-square" />
                </div>
                <div className="flex flex-1 flex-col gap-3">
                  <Field label="Name"><TextInput value={area.name} onChange={(name) => upd({ ...area, name })} placeholder="Dubai Marina" /></Field>
                  <Field label="Matches listings in" hint={`Any listing whose community contains these words. Leave empty to use the name. ${count === 1 ? "1 listing matches" : `${count} listings match`} today; opens ${areaHref(area)}.`}>
                    <TextInput value={area.match} onChange={(match) => upd({ ...area, match })} placeholder={area.name || "Jumeirah Village Circle"} />
                  </Field>
                  <div className="grid grid-cols-1 gap-3 tablet:grid-cols-2">
                    <Field label="Photo credit" hint="Only if the photo's licence asks for one (e.g. CC BY). Shown in small print under the section.">
                      <TextInput value={area.credit?.text ?? ""} onChange={(text) => upd({ ...area, credit: text || area.credit?.href ? { text, href: area.credit?.href ?? "" } : undefined })} placeholder="Photo: name, CC BY 4.0" />
                    </Field>
                    <Field label="Credit links to"><TextInput value={area.credit?.href ?? ""} onChange={(href) => upd({ ...area, credit: href || area.credit?.text ? { text: area.credit?.text ?? "", href } : undefined })} placeholder="https://commons.wikimedia.org/wiki/File:…" /></Field>
                  </div>
                  <div className="flex flex-col gap-3 border-t border-dashed pt-3" style={{ borderColor: "rgba(79,71,66,0.22)" }}>
                    <p className="font-inter text-[12px] font-medium text-[var(--color-ink-2)]">The area guide (the pop-up). An empty heading is left out.</p>
                    {AREA_GUIDE_FIELDS.map((f) => (
                      <Field key={f.key} label={f.label}>
                        <TextArea value={area.guide?.[f.key] ?? ""} onChange={(v) => upd({ ...area, guide: { ...(area.guide ?? emptyAreaGuide()), [f.key]: v } })} rows={2} />
                      </Field>
                    ))}
                  </div>
                </div>
              </div>
            );
          }}
        />
      </Card>
    </>
  );
}
