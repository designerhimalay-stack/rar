"use client";

import Link from "next/link";
import type { EditorProps } from "@/components/admin/AdminApp";
import { PROPERTY_TYPES, typeHref, type SpaceTile } from "@/lib/cms/schema";
import { Card, Field, ListEditor, Select, TextArea, TextInput } from "@/components/admin/ui";
import { ImageSlot } from "@/components/admin/MediaPicker";

/**
 * "Spaces for every purpose" (the client's email of 2026-12-21, §8): photo tiles grouped under
 * Residential and Commercial & Industrial, each opening the listings filtered to its property type.
 * The tabs of live listings that used to fill this section were replaced by the tiles.
 */
export function CategoriesEditor({ content, update, setMedia }: EditorProps) {
  const c = content.categories;
  const set = (patch: Partial<typeof c>) => update((d) => ({ ...d, categories: { ...d.categories, ...patch } }));
  const groups = [...new Set(c.tiles.map((t) => t.group).filter(Boolean))];
  return (
    <>
      <Card title="Header">
        <Field label="Eyebrow"><TextInput value={c.eyebrow} onChange={(v) => set({ eyebrow: v })} /></Field>
        <Field label="Heading"><TextInput value={c.heading} onChange={(v) => set({ heading: v })} /></Field>
      </Card>
      <Card
        title="Tiles"
        hint={`Tiles with the same group are shown together under its name, groups in the order they first appear${groups.length ? ` (now: ${groups.join(", ")})` : ""}. A click opens the listings filtered to the tile's property type, so set each property's type under Properties to match.`}
      >
        <ListEditor
          items={c.tiles}
          onChange={(tiles) => set({ tiles })}
          max={24}
          add={(): SpaceTile => ({ group: groups[0] ?? "Residential", label: "", image: "", type: "Apartment" })}
          addLabel="Add a tile"
          render={(tile, upd) => (
            <div className="grid grid-cols-1 gap-4 tablet:grid-cols-[160px_1fr]">
              <ImageSlot value={tile.image || null} onChange={(src) => src && upd({ ...tile, image: src })} media={content.media} onUploaded={setMedia} aspect="aspect-[4/5]" />
              <div className="flex flex-col gap-3">
                <div className="grid grid-cols-1 gap-3 tablet:grid-cols-2">
                  <Field label="Words on the tile"><TextInput value={tile.label} onChange={(label) => upd({ ...tile, label })} placeholder="Apartments / Flats" /></Field>
                  <Field label="Group"><TextInput value={tile.group} onChange={(group) => upd({ ...tile, group })} placeholder="Residential" /></Field>
                </div>
                <Field label="Opens the listings of type" hint={`Links to ${typeHref(tile.type)}`}>
                  <Select value={tile.type} onChange={(type) => upd({ ...tile, type })} options={PROPERTY_TYPES} />
                </Field>
                <Link href={typeHref(tile.type)} target="_blank" className="w-fit font-inter text-[11px] font-medium uppercase tracking-[0.44px] text-[var(--color-gold-ink)] outline-none">
                  Preview the listings
                </Link>
              </div>
            </div>
          )}
        />
      </Card>
      <Card title="The listings page" hint="What /properties says above its filters.">
        <Field label="Eyebrow"><TextInput value={content.listings.eyebrow} onChange={(v) => update((d) => ({ ...d, listings: { ...d.listings, eyebrow: v } }))} /></Field>
        <Field label="Heading"><TextInput value={content.listings.heading} onChange={(v) => update((d) => ({ ...d, listings: { ...d.listings, heading: v } }))} /></Field>
        <Field label="Subtitle"><TextArea value={content.listings.subtitle} onChange={(v) => update((d) => ({ ...d, listings: { ...d.listings, subtitle: v } }))} rows={2} /></Field>
        <Field label="When nothing matches"><TextArea value={content.listings.empty} onChange={(v) => update((d) => ({ ...d, listings: { ...d.listings, empty: v } }))} rows={2} /></Field>
      </Card>
      <Card title="The enquiry card on the listings page" hint="Ends the list of results. Write {category} where the category being shown should appear.">
        <Field label="Title"><TextInput value={c.enquiry.title} onChange={(v) => set({ enquiry: { ...c.enquiry, title: v } })} /></Field>
        <Field label="Text"><TextArea value={c.enquiry.text} onChange={(v) => set({ enquiry: { ...c.enquiry, text: v } })} rows={2} /></Field>
        <Field label="Link"><TextInput value={c.enquiry.cta} onChange={(v) => set({ enquiry: { ...c.enquiry, cta: v } })} /></Field>
      </Card>
    </>
  );
}
