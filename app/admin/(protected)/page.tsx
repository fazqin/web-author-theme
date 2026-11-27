import { Button } from "@/components/ui/button"
import { logout } from "@/app/admin/login/actions"

export default function AdminPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6">
      <h1 className="text-3xl font-semibold">Dashboard</h1>
      <form action={logout}><Button type="submit">Keluar</Button></form>
    </main>
  )
}
