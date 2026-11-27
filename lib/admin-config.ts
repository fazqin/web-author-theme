import { z } from "zod"

const text = z.string().trim().max(10000)
const required = text.min(1, "Wajib diisi")
const url = z.union([z.literal(""), z.url().refine((v) => /^https?:\/\//i.test(v), "Gunakan URL HTTP atau HTTPS")])
const slug = required.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Gunakan huruf kecil, angka, dan tanda hubung")
const pairs = z.array(z.object({ label: required.max(100), value: required.max(200) })).max(50)
const tags = z.array(required.max(100)).max(50)
const optionalTags = z.array(z.string().trim().max(100)).max(50).default([])
const order = z.number().int().min(-2147483648).max(2147483647)
const optionalOrder = z.coerce.number().int().min(-2147483648).max(2147483647).default(0)

export const sections = {
  profile: { title: "Profil", singleton: true, schema: z.object({ full_name: required, headline: text, short_bio: text, long_bio_md: text, location: text, avatar_url: url, cv_url: url, facts: pairs, available_for_work: z.boolean() }) },
  site_settings: { title: "Pengaturan situs", singleton: true, schema: z.object({ site_name: required, tagline: text, meta_title: text, meta_description: text, og_image_url: url, hero_video_url: url, contact_heading: text, contact_text: text, footer_text: text }) },
  tech_stack: { title: "Tech Stack", singleton: false, schema: z.object({ name: required, category: required, icon_slug: z.union([z.literal(""), z.string().regex(/^[a-z0-9-:]+$/)]).optional(), icon_url: url.optional(), sort_order: optionalOrder, is_visible: z.boolean().default(true) }) },
  projects: {
    title: "Projects",
    singleton: false,
    schema: z.object({
      title: required,
      summary: required,
      description_md: text.optional(),
      cover_url: url.optional(),
      tags: optionalTags,
      category: text.optional(),
      sort_order: optionalOrder,
      demo_url: url.optional(),
      repo_url: url.optional(),
      is_featured: z.boolean().default(false),
      is_published: z.boolean().default(true),
      slug: z.string().optional(),
      metrics: pairs.default([]),
    }),
  },
  contact_links: { title: "Kontak", singleton: false, schema: z.object({ label: required, kind: z.enum(["email", "linkedin", "github", "kaggle", "x", "instagram", "link"]), url: required.refine((v) => /^(https?:\/\/|mailto:)/i.test(v), "Gunakan URL HTTP, HTTPS, atau mailto"), sort_order: order, is_visible: z.boolean() }) },
  articles: { title: "Artikel", singleton: false, schema: z.object({ title: required, slug, excerpt: text, content_md: text, cover_url: url, cover_alt: text, tags, status: z.enum(["draft", "published"]), published_at: z.union([z.literal(""), z.iso.datetime({ offset: true })]), seo_title: text, seo_description: text }).refine((v) => !v.cover_url || !!v.cover_alt, { path: ["cover_alt"], message: "Alt text wajib untuk cover" }) },
} as const

export type Section = keyof typeof sections
export function isSection(value: string): value is Section { return Object.hasOwn(sections, value) }
