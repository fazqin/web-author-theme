"use server"

import { redirect } from "next/navigation"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { loginSchema, type LoginValues } from "@/lib/schemas"

export async function login(values: LoginValues): Promise<{ error: string }> {
  const parsed = loginSchema.safeParse(values)
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data)
  if (error || !data.user) return { error: "Email atau password salah" }
  if (data.user.app_metadata.role !== "admin") {
    await supabase.auth.signOut()
    return { error: "Akun ini bukan admin" }
  }
  redirect("/admin")
}

export async function logout() {
  const supabase = await createServerSupabaseClient()
  await supabase.auth.signOut()
  redirect("/admin/login")
}
