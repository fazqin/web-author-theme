import { createPublicClient } from "@/lib/supabase/public"

export async function getProfile() {
  const { data, error } = await createPublicClient().from("profile").select("*").eq("id", 1).maybeSingle()
  if (error) throw error
  return data
}
export async function getSiteSettings() {
  const { data, error } = await createPublicClient().from("site_settings").select("*").eq("id", 1).maybeSingle()
  if (error) throw error
  return data
}
export async function getProjects() {
  const { data, error } = await createPublicClient().from("projects").select("*").eq("is_published", true).order("sort_order").order("created_at", { ascending: false })
  if (error) throw error
  return data
}
export async function getStack() {
  const { data, error } = await createPublicClient().from("tech_stack").select("*").eq("is_visible", true).order("sort_order").order("name")
  if (error) throw error
  return data
}
export async function getContacts() {
  const { data, error } = await createPublicClient().from("contact_links").select("*").eq("is_visible", true).order("sort_order").order("label")
  if (error) throw error
  return data
}
export async function getArticles() {
  const { data, error } = await createPublicClient().from("articles").select("*").eq("status", "published").not("published_at", "is", null).lte("published_at", new Date().toISOString()).order("published_at", { ascending: false })
  if (error) throw error
  return data
}
