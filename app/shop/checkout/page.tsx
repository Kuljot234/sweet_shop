import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { CheckoutContent } from "@/components/shop/checkout-content"
import { getSession } from "@/lib/auth-utils"

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ cart?: string }>
}) {
  const profile = await getSession()

  if (!profile) {
    redirect("/auth/login")
  }

  const supabase = await createServerClient()

  const params = await searchParams
  const cartData = params.cart ? JSON.parse(decodeURIComponent(params.cart)) : []

  // Fetch sweets data for items in cart
  const sweetIds = cartData.map(([id]: [string, number]) => id)
  const { data: sweets } = await supabase.from("sweets").select("*").in("id", sweetIds)

  return <CheckoutContent cartData={cartData} sweets={sweets || []} userId={profile.id} />
}
