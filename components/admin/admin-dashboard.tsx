"use client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Package, ShoppingCart, History, LogOut, Store } from "lucide-react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { SweetsManager } from "./sweets-manager"
import { RestockManager } from "./restock-manager"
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

interface Purchase {
  id: string
  quantity: number
  total_price: number
  purchase_date: string
  profiles: { full_name: string | null; email: string }
  sweets: { name: string }
}

interface RestockHistory {
  id: string
  quantity_added: number
  restock_date: string
  notes: string | null
  sweets: { name: string }
  profiles: { full_name: string | null }
}

interface AdminDashboardProps {
  sweets: Sweet[]
  purchases: Purchase[]
  restockHistory: RestockHistory[]
  adminId: string
}

export function AdminDashboard({ sweets, purchases, restockHistory, adminId }: AdminDashboardProps) {
  const router = useRouter()

  const handleSignOut = async () => {
    await signOut()
  }

  // Calculate stats
  const totalRevenue = purchases.reduce((sum, p) => sum + Number(p.total_price), 0)
  const lowStockItems = sweets.filter((s) => s.stock_quantity < 10).length
  const totalProducts = sweets.length

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-primary">Admin Dashboard</h1>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/shop">
              <Button variant="outline" size="sm">
                <Store className="mr-2 h-4 w-4" />
                View Shop
              </Button>
            </Link>
            <Button variant="outline" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="container py-8">
        {/* Stats Cards */}
        <div className="mb-8 grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${totalRevenue.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">From {purchases.length} purchases</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Products</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalProducts}</div>
              <p className="text-xs text-muted-foreground">{lowStockItems} low stock items</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Restocks</CardTitle>
              <History className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{restockHistory.length}</div>
              <p className="text-xs text-muted-foreground">Recent restocking operations</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="sweets" className="space-y-6">
          <TabsList>
            <TabsTrigger value="sweets">Manage Sweets</TabsTrigger>
            <TabsTrigger value="restock">Restock Inventory</TabsTrigger>
            <TabsTrigger value="purchases">View Purchases</TabsTrigger>
            <TabsTrigger value="history">Restock History</TabsTrigger>
          </TabsList>

          <TabsContent value="sweets">
            <SweetsManager sweets={sweets} />
          </TabsContent>

          <TabsContent value="restock">
            <RestockManager sweets={sweets} adminId={adminId} />
          </TabsContent>

          <TabsContent value="purchases">
            <Card>
              <CardHeader>
                <CardTitle>Recent Purchases</CardTitle>
                <CardDescription>View all customer purchases</CardDescription>
              </CardHeader>
              <CardContent>
                {purchases.length > 0 ? (
                  <div className="space-y-4">
                    {purchases.map((purchase) => (
                      <div key={purchase.id} className="flex items-center justify-between border-b pb-4">
                        <div>
                          <p className="font-medium">{purchase.sweets.name}</p>
                          <p className="text-sm text-muted-foreground">
                            Customer: {purchase.profiles.full_name || purchase.profiles.email}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(purchase.purchase_date).toLocaleDateString("en-US", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">${Number(purchase.total_price).toFixed(2)}</p>
                          <p className="text-sm text-muted-foreground">Qty: {purchase.quantity}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground">No purchases yet</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history">
            <Card>
              <CardHeader>
                <CardTitle>Restock History</CardTitle>
                <CardDescription>Track inventory restocking operations</CardDescription>
              </CardHeader>
              <CardContent>
                {restockHistory.length > 0 ? (
                  <div className="space-y-4">
                    {restockHistory.map((record) => (
                      <div key={record.id} className="flex items-center justify-between border-b pb-4">
                        <div>
                          <p className="font-medium">{record.sweets.name}</p>
                          <p className="text-sm text-muted-foreground">By: {record.profiles.full_name || "Admin"}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(record.restock_date).toLocaleDateString("en-US", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                          {record.notes && (
                            <p className="mt-1 text-sm italic text-muted-foreground">Note: {record.notes}</p>
                          )}
                        </div>
                        <Badge variant="secondary" className="text-lg">
                          +{record.quantity_added}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground">No restock history</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
