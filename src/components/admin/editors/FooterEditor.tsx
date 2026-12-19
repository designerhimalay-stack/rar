"use client";

import type { EditorProps } from "@/components/admin/AdminApp";
import { Card, Field, ListEditor, Select, TextInput } from "@/components/admin/ui";
import { ImageSlot } from "@/components/admin/MediaPicker";
import { SOCIAL_KINDS } from "@/components/icons";

export function FooterEditor({ content, update, setMedia }: EditorProps) {
  const f = content.footer;
  const k = content.contact;
  const setF = (patch: Partial<typeof f>) => update((c) => ({ ...c, footer: { ...c.footer, ...patch } }));
  const setK = (patch: Partial<typeof k>) => update((c) => ({ ...c, contact: { ...c.contact, ...patch } }));
  return (
    <>
      <Card title="Logo" hint="Transparent PNG or SVG. The full logo sits in the menu bar on every page; its lettering should be light, as the bar is dark. The mark alone (no lettering) sits on the service cards. Remove either and a typeset stand-in (a gold R in a ring) takes its place.">
        <div className="grid grid-cols-1 gap-5 tablet:grid-cols-[320px_160px]">
          <div className="rounded-sm bg-black p-3">
            <ImageSlot label="Full logo" value={content.brand.logo} onChange={(logo) => update((c) => ({ ...c, brand: { ...c.brand, logo } }))} media={content.media} onUploaded={setMedia} aspect="aspect-[1320/540]" allowEmpty />
          </div>
          <div className="rounded-sm bg-black p-3">
            <ImageSlot label="Mark" value={content.brand.mark} onChange={(mark) => update((c) => ({ ...c, brand: { ...c.brand, mark } }))} media={content.media} onUploaded={setMedia} aspect="aspect-square" allowEmpty />
          </div>
        </div>
      </Card>
      <Card title="How to reach you" hint="Used by the footer, the enquiry drawer and every call and WhatsApp link on the page.">
        <div className="grid grid-cols-1 gap-4 tablet:grid-cols-2">
          <Field label="Phone" hint="With country code, e.g. +971 54 554 4560"><TextInput value={k.phone} onChange={(v) => setK({ phone: v })} /></Field>
          <Field label="WhatsApp number" hint="Also update the WhatsApp link under Social links if this changes."><TextInput value={k.whatsapp} onChange={(v) => setK({ whatsapp: v })} /></Field>
          <Field label="RERA number" hint="The agency's registration number, shown in the footer under the office hours. Leave empty to hide it."><TextInput value={k.rera} onChange={(v) => setK({ rera: v })} /></Field>
          <Field label="Email"><TextInput type="email" value={k.email} onChange={(v) => setK({ email: v })} /></Field>
          <Field label="Office hours"><TextInput value={k.hours} onChange={(v) => setK({ hours: v })} /></Field>
        </div>
        <Field label="Address"><TextInput value={k.address} onChange={(v) => setK({ address: v })} /></Field>
        <Field label="Map link" hint="Where the address opens: a Google Maps link to the office. Leave empty for plain text."><TextInput value={k.mapUrl} onChange={(v) => setK({ mapUrl: v })} placeholder="https://maps.google.com/..." /></Field>
      </Card>
      <Card title="Social links" hint="Shown as icons in the menu and the footer.">
        <ListEditor
          items={k.socials}
          onChange={(socials) => setK({ socials })}
          add={() => ({ name: "InstagramLogo", label: "Instagram", href: "https://" })}
          addLabel="Add a link"
          max={SOCIAL_KINDS.length}
          render={(s, upd) => (
            <div className="grid grid-cols-1 gap-3 tablet:grid-cols-[160px_1fr_1fr]">
              <Select value={s.name} onChange={(name) => upd({ ...s, name, label: SOCIAL_KINDS.find((x) => x.value === name)?.label ?? s.label })} options={SOCIAL_KINDS} />
              <TextInput value={s.label} onChange={(label) => upd({ ...s, label })} placeholder="Label" />
              <TextInput value={s.href} onChange={(href) => upd({ ...s, href })} placeholder="https://" />
            </div>
          )}
        />
      </Card>
      <Card title="Footer lines">
        <div className="grid grid-cols-1 gap-4 tablet:grid-cols-2">
          <Field label="Opening line" hint="Above the marquee."><TextInput value={f.collab.text} onChange={(v) => setF({ collab: { ...f.collab, text: v } })} /></Field>
          <Field label="Opening line, italic part" hint="Optional; follows the line in italic."><TextInput value={f.collab.italic} onChange={(v) => setF({ collab: { ...f.collab, italic: v } })} /></Field>
          <Field label="Marquee words" hint="Separate with •. The developers from the Partners screen run between them."><TextInput value={f.marquee} onChange={(v) => setF({ marquee: v })} /></Field>
          <Field label="Outlined word"><TextInput value={f.outline} onChange={(v) => setF({ outline: v })} /></Field>
        </div>
        <div className="grid grid-cols-1 gap-4 tablet:grid-cols-3">
          <Field label="Address heading"><TextInput value={f.labels.visit} onChange={(v) => setF({ labels: { ...f.labels, visit: v } })} /></Field>
          <Field label="Phone heading"><TextInput value={f.labels.call} onChange={(v) => setF({ labels: { ...f.labels, call: v } })} /></Field>
          <Field label="Email heading"><TextInput value={f.labels.email} onChange={(v) => setF({ labels: { ...f.labels, email: v } })} /></Field>
        </div>
        <Field label="Copyright"><TextInput value={f.copyright} onChange={(v) => setF({ copyright: v })} /></Field>
      </Card>
    </>
  );
}
