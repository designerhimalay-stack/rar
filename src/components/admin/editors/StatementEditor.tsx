"use client";

import type { EditorProps } from "@/components/admin/AdminApp";
import { Card, Field, ListEditor, TextArea, TextInput, Toggle } from "@/components/admin/ui";
import { ImageSlot } from "@/components/admin/MediaPicker";

export function StatementEditor({ content, update, setMedia }: EditorProps) {
  const s = content.statement;
  const set = (patch: Partial<typeof s>) => update((c) => ({ ...c, statement: { ...c.statement, ...patch } }));
  return (
    <>
      <Card title="The profile" hint="The portrait on the left in front of two gold stripes; on the right a small gold label, the heading, a paragraph, a gold button and a box of figures.">
        <Toggle checked={s.enabled} onChange={(enabled) => set({ enabled })} label="Show this section" hint="Off removes the whole section from the page." />
      </Card>

      <Card title="The heading" hint="Put words between *asterisks* to set them in gold, e.g. It’s About *People*, *Trust* and *Opportunity*.">
        <Field label="Small label above the heading" hint="Leave empty to hide it."><TextInput value={s.eyebrow ?? ""} onChange={(v) => set({ eyebrow: v })} placeholder="Our Story" /></Field>
        <Field label="Heading"><TextArea value={s.title} onChange={(v) => set({ title: v })} rows={2} /></Field>
        <Field label="Paragraph"><TextArea value={s.paragraph} onChange={(v) => set({ paragraph: v })} rows={4} /></Field>
      </Card>

      <Card title="The button and the link">
        <div className="grid grid-cols-1 gap-4 tablet:grid-cols-2">
          <Field label="Gold button"><TextInput value={s.cta.label} onChange={(v) => set({ cta: { ...s.cta, label: v } })} /></Field>
          <Field label="Goes to" hint="A section on this page, e.g. #contact, or an address."><TextInput value={s.cta.href} onChange={(v) => set({ cta: { ...s.cta, href: v } })} /></Field>
          <Field label="Quieter link" hint="Leave empty to hide it."><TextInput value={s.secondary.label} onChange={(v) => set({ secondary: { ...s.secondary, label: v } })} /></Field>
          <Field label="Goes to"><TextInput value={s.secondary.href} onChange={(v) => set({ secondary: { ...s.secondary, href: v } })} /></Field>
        </div>
      </Card>

      <Card title="The figures" hint="Shown in the box under the button: the figure in white (a closing + or % in gold), the label in gold under it. Three read best.">
        <ListEditor
          items={s.stats}
          onChange={(stats) => set({ stats })}
          max={4}
          addLabel="Add a figure"
          add={() => ({ value: "", label: "" })}
          render={(stat, change) => (
            <div className="grid grid-cols-1 gap-3 tablet:grid-cols-2">
              <Field label="Figure"><TextInput value={stat.value} onChange={(value) => change({ ...stat, value })} placeholder="20+" /></Field>
              <Field label="Label"><TextInput value={stat.label} onChange={(label) => change({ ...stat, label })} placeholder="Years of Knowledge" /></Field>
            </div>
          )}
        />
      </Card>

      <Card title="The portrait" hint="Stands on the left in front of the gold stripes, head and shoulders down to the folded arms; the bottom of the section cuts it across the forearms. Placed for a cut-out on a transparent background, 747 × 1024 or larger in the same shape, with the head near the top like the current one. A larger original (1500 × 2048) stays sharp on high-resolution screens. A cut-out made from a white background often keeps a thin white rim that shows on the black: clean the edge before uploading.">
        <Field label="Name" hint="Used as the portrait's description for screen readers."><TextInput value={s.word} onChange={(v) => set({ word: v })} /></Field>
        <div className="max-w-[320px]">
          <ImageSlot value={s.image || null} onChange={(image) => image && set({ image })} media={content.media} onUploaded={setMedia} aspect="aspect-[747/1024]" />
        </div>
      </Card>
    </>
  );
}

export default StatementEditor;
