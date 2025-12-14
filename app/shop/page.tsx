import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { ShopContent } from "@/components/shop/shop-content"
import { getSession } from "@/lib/auth-utils"

export default async function ShopPage() {
  const profile = await getSession()

  if (!profile) {
    redirect("/auth/login")
  }

  const supabase = await createServerClient()

  // Fetch all sweets
  const { data: sweets, error } = await supabase.from("sweets").select("*").order("name")

  if (error) {
    console.error("[v0] Error fetching sweets:", error)
  }

  return <ShopContent sweets={sweets || []} user={{ id: profile.id, email: profile.email }} profile={profile} />
}
