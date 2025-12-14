import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { CheckCircle } from "lucide-react"
import { getSession } from "@/lib/auth-utils"

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string }>
}) {
  const profile = await getSession()

  if (!profile) {
    redirect("/auth/login")
  }

  const supabase = await createServerClient()

  const params = await searchParams
  const showSuccess = params.success === "true"

  // Fetch user's purchases with sweet details
  const { data: purchases } = await supabase
    .from("purchases")
    .select(
      `
      *,
      sweets (name, price)
    `,
    )
    .eq("user_id", profile.id)
    .order("purchase_date", { ascending: false })

  return (
    <div className="container py-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-bold">My Orders</h1>
          <Link href="/shop">
            <Button>Continue Shopping</Button>
          </Link>
        </div>

        {showSuccess && (
          <Card className="mb-6 border-green-200 bg-green-50">
            <CardContent className="flex items-center gap-3 py-4">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <p className="font-medium text-green-900">Purchase completed successfully!</p>
            </CardContent>
          </Card>
        )}

        {purchases && purchases.length > 0 ? (
          <div className="space-y-4">
            {purchases.map((purchase: any) => (
              <Card key={purchase.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle>{purchase.sweets.name}</CardTitle>
                      <CardDescription>
                        {new Date(purchase.purchase_date).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </CardDescription>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold">${Number(purchase.total_price).toFixed(2)}</p>
                      <p className="text-sm text-muted-foreground">Qty: {purchase.quantity}</p>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">You haven&apos;t made any purchases yet.</p>
              <Link href="/shop">
                <Button className="mt-4">Start Shopping</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
