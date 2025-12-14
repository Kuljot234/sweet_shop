"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Plus, Edit, Trash2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

interface Sweet {
  id: string
  name: string
  description: string | null
  price: number
  stock_quantity: number
  category: string | null
  image_url: string | null
}

interface SweetsManagerProps {
  sweets: Sweet[]
}

export function SweetsManager({ sweets }: SweetsManagerProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingSweet, setEditingSweet] = useState<Sweet | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    stock_quantity: "",
    category: "",
    image_url: "",
  })

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      price: "",
      stock_quantity: "",
      category: "",
      image_url: "",
    })
    setEditingSweet(null)
  }

  const handleEdit = (sweet: Sweet) => {
    setEditingSweet(sweet)
    setFormData({
      name: sweet.name,
      description: sweet.description || "",
      price: sweet.price.toString(),
      stock_quantity: sweet.stock_quantity.toString(),
      category: sweet.category || "",
      image_url: sweet.image_url || "",
    })
    setIsAddDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    const supabase = createClient()

    try {
      if (editingSweet) {
        // Update existing sweet
        const { error } = await supabase
          .from("sweets")
          .update({
            name: formData.name,
            description: formData.description || null,
            price: Number.parseFloat(formData.price),
            stock_quantity: Number.parseInt(formData.stock_quantity),
            category: formData.category || null,
            image_url: formData.image_url || null,
          })
          .eq("id", editingSweet.id)

        if (error) throw error
      } else {
        // Insert new sweet
        const { error } = await supabase.from("sweets").insert({
          name: formData.name,
          description: formData.description || null,
          price: Number.parseFloat(formData.price),
          stock_quantity: Number.parseInt(formData.stock_quantity),
          category: formData.category || null,
          image_url: formData.image_url || null,
        })

        if (error) throw error
      }

      setIsAddDialogOpen(false)
      resetForm()
      router.refresh()
    } catch (error) {
      console.error("[v0] Error saving sweet:", error)
      alert("Failed to save sweet")
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this sweet?")) return

    setIsLoading(true)
    const supabase = createClient()

    try {
      const { error } = await supabase.from("sweets").delete().eq("id", id)

      if (error) throw error

      router.refresh()
    } catch (error) {
      console.error("[v0] Error deleting sweet:", error)
      alert("Failed to delete sweet")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Sweet Products</CardTitle>
            <CardDescription>Manage your sweet inventory</CardDescription>
          </div>
          <Dialog
            open={isAddDialogOpen}
            onOpenChange={(open) => {
              setIsAddDialogOpen(open)
              if (!open) resetForm()
            }}
          >
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Sweet
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>{editingSweet ? "Edit Sweet" : "Add New Sweet"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name *</Label>
                    <Input
                      id="name"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Input
                      id="category"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="price">Price ($) *</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="stock_quantity">Stock Quantity *</Label>
                    <Input
                      id="stock_quantity"
                      type="number"
                      min="0"
                      required
                      value={formData.stock_quantity}
                      onChange={(e) => setFormData({ ...formData, stock_quantity: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="image_url">Image URL</Label>
                  <Input
                    id="image_url"
                    type="url"
                    value={formData.image_url}
                    onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  />
                </div>

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsAddDialogOpen(false)
                      resetForm()
                    }}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isLoading} className="flex-1">
                    {isLoading ? "Saving..." : editingSweet ? "Update" : "Add"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {sweets.map((sweet) => (
            <Card key={sweet.id}>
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
              <CardContent>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold">${sweet.price.toFixed(2)}</span>
                  {sweet.category && <Badge variant="secondary">{sweet.category}</Badge>}
                </div>
                <p className="mt-2 text-sm">
                  Stock:{" "}
                  <span className={sweet.stock_quantity < 10 ? "font-semibold text-destructive" : ""}>
                    {sweet.stock_quantity}
                  </span>
                </p>
              </CardContent>
              <CardFooter className="gap-2">
                <Button variant="outline" size="sm" onClick={() => handleEdit(sweet)} className="flex-1">
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDelete(sweet.id)}
                  disabled={isLoading}
                  className="flex-1"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        {sweets.length === 0 && <p className="py-12 text-center text-muted-foreground">No sweets added yet</p>}
      </CardContent>
    </Card>
  )
}
