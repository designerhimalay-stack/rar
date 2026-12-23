"use client";

import type { EditorProps } from "@/components/admin/AdminApp";
import { Card, Field, ListEditor, Select, TextArea, TextInput, Toggle } from "@/components/admin/ui";
import { ImageSlot } from "@/components/admin/MediaPicker";
import type { TrustItem } from "@/lib/cms/schema";

const TRUST_ICONS: readonly { value: TrustItem["icon"]; label: string }[] = [
  { value: "shield", label: "Shield" },
  { value: "diamond", label: "Diamond" },
  { value: "handshake", label: "Handshake" },
  { value: "badge", label: "Certified badge" },
  { value: "award", label: "Award" },
];

export function HeroEditor({ content, update, setMedia }: EditorProps) {
  const h = content.hero;
  const set = (patch: Partial<typeof h>) => update((c) => ({ ...c, hero: { ...c.hero, ...patch } }));
  return (
    <>
      <Card title="Words" hint="From the top: the small gold line, the headline (a second line is optional), the line under it, then the introduction. An empty field is left out.">
        <Field label="Line above the headline"><TextInput value={h.eyebrow} onChange={(v) => set({ eyebrow: v })} placeholder="Dubai Luxury Real Estate" /></Field>
        <div className="grid grid-cols-1 gap-4 tablet:grid-cols-2">
          <Field label="Headline, line 1"><TextInput value={h.headline[0]} onChange={(v) => set({ headline: [v, h.headline[1]] })} /></Field>
          <Field label="Headline, line 2 (optional)"><TextInput value={h.headline[1]} onChange={(v) => set({ headline: [h.headline[0], v] })} /></Field>
        </div>
        <Field label="Line under the headline"><TextInput value={h.subtitle} onChange={(v) => set({ subtitle: v })} placeholder="Curating Dubai’s Finest Living & Investments" /></Field>
        <Field label="Introduction"><TextArea value={h.paragraph} onChange={(v) => set({ paragraph: v })} /></Field>
        <div className="grid grid-cols-1 gap-4 tablet:grid-cols-2">
          <Field label="Gold button" hint="Opens the property listings."><TextInput value={h.link.label} onChange={(v) => set({ link: { ...h.link, label: v } })} /></Field>
          <Field label="Glass button" hint="Opens the booking card."><TextInput value={h.cta.label} onChange={(v) => set({ cta: { ...h.cta, label: v } })} /></Field>
        </div>
      </Card>
      <Card title="Property search" hint="Buy or rent, a property type and an area, under the introduction. The types are the ones in “Spaces for every purpose”, the areas those in “Areas and communities”.">
        <Toggle checked={h.search.enabled} onChange={(enabled) => set({ search: { ...h.search, enabled } })} label="Show the search" />
        <Field label="Button"><TextInput value={h.search.button} onChange={(button) => set({ search: { ...h.search, button } })} placeholder="Search" /></Field>
      </Card>
      <Card title="Trust row" hint="The short promises in a row under the introduction, each with a gold icon. Five fit on one line on a wide screen.">
        <ListEditor
          items={h.trust}
          onChange={(trust) => set({ trust })}
          max={6}
          add={(): TrustItem => ({ icon: "shield", label: "" })}
          addLabel="Add a promise"
          render={(item, upd) => (
            <div className="grid grid-cols-1 gap-3 tablet:grid-cols-[180px_1fr]">
              <Field label="Icon"><Select value={item.icon} onChange={(icon) => upd({ ...item, icon })} options={TRUST_ICONS} /></Field>
              <Field label="Words"><TextInput value={item.label} onChange={(label) => upd({ ...item, label })} placeholder="Trusted Expertise" /></Field>
            </div>
          )}
        />
      </Card>
      <Card title="Photos" hint="The main photo fills the screen; the two side photos appear when the hero shrinks on scroll.">
        <div className="grid grid-cols-1 gap-5 tablet:grid-cols-3">
          <ImageSlot label="Main photo" value={h.mainImage} onChange={(src) => src && set({ mainImage: src })} media={content.media} onUploaded={setMedia} aspect="aspect-[16/10]" />
          <ImageSlot label="Left photo" value={h.leftImage} onChange={(src) => src && set({ leftImage: src })} media={content.media} onUploaded={setMedia} aspect="aspect-[16/10]" />
          <ImageSlot label="Right photo" value={h.rightImage} onChange={(src) => src && set({ rightImage: src })} media={content.media} onUploaded={setMedia} aspect="aspect-[16/10]" />
        </div>
      </Card>
    </>
  );
}
