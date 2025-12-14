"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { ShoppingCart, Search, LogOut, User, ShieldCheck } from "lucide-react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import type { User as SupabaseUser } from "@supabase/supabase-js"
import { signOut } from "@/app/auth/actions"

interface Sweet {
  id: string
  name: string
  description: string | null
  price: number
  stock_quantity: number
  category: string | null
  image_url: string | null
}

interface Profile {
  id: string
  email: string
  full_name: string | null
  is_admin: boolean
}

interface ShopContentProps {
  sweets: Sweet[]
  user: SupabaseUser
  profile: Profile | null
}

export function ShopContent({ sweets, user, profile }: ShopContentProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [cart, setCart] = useState<Map<string, number>>(new Map())
  const router = useRouter()

  const categories = ["all", ...new Set(sweets.map((sweet) => sweet.category).filter(Boolean))]

  const filteredSweets = sweets.filter((sweet) => {
    const matchesSearch = sweet.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = categoryFilter === "all" || sweet.category === categoryFilter
    return matchesSearch && matchesCategory
  })

  const addToCart = (sweetId: string) => {
    const newCart = new Map(cart)
    const currentQty = newCart.get(sweetId) || 0
    const sweet = sweets.find((s) => s.id === sweetId)

    if (sweet && currentQty < sweet.stock_quantity) {
      newCart.set(sweetId, currentQty + 1)
      setCart(newCart)
    }
  }

  const removeFromCart = (sweetId: string) => {
    const newCart = new Map(cart)
    const currentQty = newCart.get(sweetId) || 0

    if (currentQty > 1) {
      newCart.set(sweetId, currentQty - 1)
    } else {
      newCart.delete(sweetId)
    }
    setCart(newCart)
  }

  const cartTotal = Array.from(cart.entries()).reduce((total, [sweetId, qty]) => {
    const sweet = sweets.find((s) => s.id === sweetId)
    return total + (sweet ? sweet.price * qty : 0)
  }, 0)

  const cartItemCount = Array.from(cart.values()).reduce((sum, qty) => sum + qty, 0)

  const handleSignOut = async () => {
    await signOut()
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-primary">Sweet Shop</h1>
          </div>

          <div className="flex items-center gap-4">
            {profile?.is_admin && (
              <Link href="/admin">
                <Button variant="outline" size="sm">
                  <ShieldCheck className="mr-2 h-4 w-4" />
                  Admin Panel
                </Button>
              </Link>
            )}
            <div className="flex items-center gap-2 text-sm">
              <User className="h-4 w-4" />
              <span>{profile?.full_name || user.email}</span>
            </div>
            <Link href="/shop/orders">
              <Button variant="outline" size="sm">
                My Orders
              </Button>
            </Link>
            <Button variant="outline" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="container py-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_350px]">
          {/* Main Content */}
          <div className="space-y-6">
            {/* Search and Filter */}
            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search sweets..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full sm:w-[200px]">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories
                    .filter((cat) => cat !== "all")
                    .map((category) => (
                      <SelectItem key={category} value={category as string}>
                        {category}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            {/* Products Grid */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredSweets.map((sweet) => {
                const inCart = cart.get(sweet.id) || 0

                return (
                  <Card key={sweet.id} className="flex flex-col">
                    <CardHeader>
                      <div className="aspect-square overflow-hidden rounded-lg bg-muted">
                        <img
                          src={sweet.image_url || "/placeholder.svg?height=200&width=200&query=sweet candy"}
                          alt={sweet.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <CardTitle className="mt-4">{sweet.name}</CardTitle>
                      <CardDescription>{sweet.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-2xl font-bold">${sweet.price.toFixed(2)}</span>
                        {sweet.category && (
                          <Badge variant="secondary" className="text-xs">
                            {sweet.category}
                          </Badge>
                        )}
                      </div>
                      <p className="mt-2 text-sm text-muted-foreground">
                        {sweet.stock_quantity > 0 ? (
                          <span className="text-green-600">{sweet.stock_quantity} in stock</span>
                        ) : (
                          <span className="text-destructive">Out of stock</span>
                        )}
                      </p>
                    </CardContent>
                    <CardFooter>
                      {inCart > 0 ? (
                        <div className="flex w-full items-center justify-between gap-2">
                          <Button variant="outline" size="sm" onClick={() => removeFromCart(sweet.id)}>
                            -
                          </Button>
                          <span className="font-semibold">{inCart}</span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => addToCart(sweet.id)}
                            disabled={inCart >= sweet.stock_quantity}
                          >
                            +
                          </Button>
                        </div>
                      ) : (
                        <Button
                          className="w-full"
                          onClick={() => addToCart(sweet.id)}
                          disabled={sweet.stock_quantity === 0}
                        >
                          Add to Cart
                        </Button>
                      )}
                    </CardFooter>
                  </Card>
                )
              })}
            </div>

            {filteredSweets.length === 0 && (
              <div className="py-12 text-center">
                <p className="text-muted-foreground">No sweets found matching your criteria.</p>
              </div>
            )}
          </div>

          {/* Cart Sidebar */}
          <div className="lg:sticky lg:top-24 lg:h-fit">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5" />
                  Shopping Cart
                </CardTitle>
                <CardDescription>{cartItemCount} items</CardDescription>
              </CardHeader>
              <CardContent>
                {cart.size === 0 ? (
                  <p className="text-sm text-muted-foreground">Your cart is empty</p>
                ) : (
                  <div className="space-y-4">
                    {Array.from(cart.entries()).map(([sweetId, qty]) => {
                      const sweet = sweets.find((s) => s.id === sweetId)
                      if (!sweet) return null

                      return (
                        <div key={sweetId} className="flex items-center justify-between border-b pb-4">
                          <div className="flex-1">
                            <p className="font-medium">{sweet.name}</p>
                            <p className="text-sm text-muted-foreground">
                              ${sweet.price.toFixed(2)} × {qty}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">${(sweet.price * qty).toFixed(2)}</span>
                            <Button variant="ghost" size="sm" onClick={() => removeFromCart(sweetId)}>
                              ×
                            </Button>
                          </div>
                        </div>
                      )
                    })}

                    <div className="border-t pt-4">
                      <div className="flex items-center justify-between text-lg font-bold">
                        <span>Total:</span>
                        <span>${cartTotal.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
              {cart.size > 0 && (
                <CardFooter>
                  <Link
                    href={`/shop/checkout?cart=${encodeURIComponent(JSON.stringify(Array.from(cart.entries())))}`}
                    className="w-full"
                  >
                    <Button className="w-full">Proceed to Checkout</Button>
                  </Link>
                </CardFooter>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
