"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

interface Sweet {
  id: string
  name: string
  price: number
  stock_quantity: number
}

interface CheckoutContentProps {
  cartData: [string, number][]
  sweets: Sweet[]
  userId: string
}

export function CheckoutContent({ cartData, sweets, userId }: CheckoutContentProps) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const cartItems = cartData
    .map(([sweetId, qty]) => {
      const sweet = sweets.find((s) => s.id === sweetId)
      return sweet ? { sweet, quantity: qty } : null
    })
    .filter(Boolean) as { sweet: Sweet; quantity: number }[]

  const total = cartItems.reduce((sum, item) => sum + item.sweet.price * item.quantity, 0)

  const handlePurchase = async () => {
    setIsProcessing(true)
    setError(null)

    const supabase = createClient()

    try {
      // Process each purchase
      for (const item of cartItems) {
        // Check stock
        if (item.quantity > item.sweet.stock_quantity) {
          throw new Error(`Insufficient stock for ${item.sweet.name}`)
        }

        // Insert purchase record
        const { error: purchaseError } = await supabase.from("purchases").insert({
          user_id: userId,
          sweet_id: item.sweet.id,
          quantity: item.quantity,
          total_price: item.sweet.price * item.quantity,
        })

        if (purchaseError) throw purchaseError

        // Update stock
        const { error: updateError } = await supabase
          .from("sweets")
          .update({ stock_quantity: item.sweet.stock_quantity - item.quantity })
          .eq("id", item.sweet.id)

        if (updateError) throw updateError
      }

      // Redirect to success page
      router.push("/shop/orders?success=true")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to process purchase")
    } finally {
      setIsProcessing(false)
    }
  }

  if (cartItems.length === 0) {
    return (
      <div className="container flex min-h-[50vh] items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Empty Cart</CardTitle>
            <CardDescription>Your cart is empty. Add some sweets to checkout.</CardDescription>
          </CardHeader>
          <CardFooter>
            <Button onClick={() => router.push("/shop")} className="w-full">
              Continue Shopping
            </Button>
          </CardFooter>
        </Card>
      </div>
    )
  }

  return (
    <div className="container py-8">
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-8 text-3xl font-bold">Checkout</h1>

        <Card>
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {cartItems.map((item) => (
              <div key={item.sweet.id} className="flex items-center justify-between border-b pb-4">
                <div>
                  <p className="font-medium">{item.sweet.name}</p>
                  <p className="text-sm text-muted-foreground">
                    ${item.sweet.price.toFixed(2)} × {item.quantity}
                  </p>
                </div>
                <span className="font-semibold">${(item.sweet.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}

            <div className="flex items-center justify-between pt-4 text-xl font-bold">
              <span>Total:</span>
              <span>${total.toFixed(2)}</span>
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}
          </CardContent>
          <CardFooter className="flex gap-4">
            <Button variant="outline" onClick={() => router.push("/shop")} disabled={isProcessing} className="flex-1">
              Back to Shop
            </Button>
            <Button onClick={handlePurchase} disabled={isProcessing} className="flex-1">
              {isProcessing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                "Complete Purchase"
              )}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}
