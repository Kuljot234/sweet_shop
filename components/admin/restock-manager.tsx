"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { PackagePlus } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

interface Sweet {
  id: string
  name: string
  stock_quantity: number
  category: string | null
}

interface RestockManagerProps {
  sweets: Sweet[]
  adminId: string
}

export function RestockManager({ sweets, adminId }: RestockManagerProps) {
  const [selectedSweetId, setSelectedSweetId] = useState<string>("")
  const [quantity, setQuantity] = useState<string>("")
  const [notes, setNotes] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleRestock = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedSweetId || !quantity) {
      alert("Please select a sweet and enter quantity")
      return
    }

    setIsLoading(true)
    const supabase = createClient()

    try {
      const quantityNum = Number.parseInt(quantity)
      const sweet = sweets.find((s) => s.id === selectedSweetId)

      if (!sweet) throw new Error("Sweet not found")

      // Insert restock record
      const { error: restockError } = await supabase.from("restock_history").insert({
        sweet_id: selectedSweetId,
        admin_id: adminId,
        quantity_added: quantityNum,
        notes: notes || null,
      })

      if (restockError) throw restockError

      // Update sweet stock quantity
      const { error: updateError } = await supabase
        .from("sweets")
        .update({ stock_quantity: sweet.stock_quantity + quantityNum })
        .eq("id", selectedSweetId)

      if (updateError) throw updateError

      // Reset form
      setSelectedSweetId("")
      setQuantity("")
      setNotes("")

      router.refresh()
      alert("Stock updated successfully!")
    } catch (error) {
      console.error("[v0] Error restocking:", error)
      alert("Failed to restock")
    } finally {
      setIsLoading(false)
    }
  }

  // Sort sweets by stock quantity (low to high)
  const sortedSweets = [...sweets].sort((a, b) => a.stock_quantity - b.stock_quantity)

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Restock Form */}
      <Card>
        <CardHeader>
          <CardTitle>Restock Inventory</CardTitle>
          <CardDescription>Add stock to existing products</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRestock} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="sweet">Select Sweet *</Label>
              <Select value={selectedSweetId} onValueChange={setSelectedSweetId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a sweet" />
                </SelectTrigger>
                <SelectContent>
                  {sortedSweets.map((sweet) => (
                    <SelectItem key={sweet.id} value={sweet.id}>
                      {sweet.name} - Current Stock: {sweet.stock_quantity}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity to Add *</Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="Enter quantity"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add any notes about this restock..."
              />
            </div>

            <Button type="submit" disabled={isLoading} className="w-full">
              <PackagePlus className="mr-2 h-4 w-4" />
              {isLoading ? "Restocking..." : "Restock"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Low Stock Items */}
      <Card>
        <CardHeader>
          <CardTitle>Low Stock Alert</CardTitle>
          <CardDescription>Items with less than 10 units in stock</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {sortedSweets
              .filter((sweet) => sweet.stock_quantity < 10)
              .map((sweet) => (
                <div key={sweet.id} className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <p className="font-medium">{sweet.name}</p>
                    {sweet.category && <p className="text-sm text-muted-foreground">{sweet.category}</p>}
                  </div>
                  <Badge variant={sweet.stock_quantity === 0 ? "destructive" : "secondary"}>
                    {sweet.stock_quantity} left
                  </Badge>
                </div>
              ))}

            {sortedSweets.filter((sweet) => sweet.stock_quantity < 10).length === 0 && (
              <p className="py-8 text-center text-muted-foreground">No low stock items</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
