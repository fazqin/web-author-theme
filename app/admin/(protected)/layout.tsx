import Link from "next/link"
import { requireAdmin } from "@/lib/auth"
import { sections } from "@/lib/admin-config"
import { logout } from "@/app/admin/login/actions"
import { Toaster } from "@/components/ui/sonner"

export default async function ProtectedLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await requireAdmin()
  return <><nav aria-label="Navigasi admin" className="flex flex-wrap items-center gap-4 border-b p-4 text-sm"><Link href="/admin">Dashboard</Link>{Object.entries(sections).map(([key, value]) => <Link key={key} href={`/admin/${key}`}>{value.title}</Link>)}<form action={logout}><button className="underline">Keluar</button></form></nav>{children}<Toaster /></>
}
