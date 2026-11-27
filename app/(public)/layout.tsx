import { Shell } from "@/components/public/shell"

export const revalidate = 3600
export default function PublicLayout({ children }: { children: React.ReactNode }) { return <Shell>{children}</Shell> }
