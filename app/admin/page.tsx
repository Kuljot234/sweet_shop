import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { AdminDashboard } from "@/components/admin/admin-dashboard"
import { getSession } from "@/lib/auth-utils"

export default async function AdminPage() {
  const profile = await getSession()

  if (!profile) {
    redirect("/auth/login")
  }

  // Check if user is admin
  if (!profile.is_admin) {
    redirect("/shop")
  }

  const supabase = await createServerClient()

  // Fetch all sweets
  const { data: sweets } = await supabase.from("sweets").select("*").order("name")

  // Fetch all purchases with user and sweet details
  const { data: purchases } = await supabase
    .from("purchases")
    .select(
      `
      *,
      profiles (full_name, email),
      sweets (name)
    `,
    )
    .order("purchase_date", { ascending: false })
    .limit(50)

  // Fetch restock history
  const { data: restockHistory } = await supabase
    .from("restock_history")
    .select(
      `
      *,
      sweets (name),
      profiles (full_name)
    `,
    )
    .order("restock_date", { ascending: false })
    .limit(20)

  return (
    <AdminDashboard
      sweets={sweets || []}
      purchases={purchases || []}
      restockHistory={restockHistory || []}
      adminId={profile.id}
    />
  )
}
