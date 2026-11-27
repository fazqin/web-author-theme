import { LoginForm } from "./login-form"

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-6 p-6">
      <div>
        <p className="text-sm text-muted-foreground">Faza Qinthoro</p>
        <h1 className="text-3xl font-semibold">Masuk admin</h1>
      </div>
      <LoginForm />
    </main>
  )
}
