import { redirect } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { Candy, ShieldCheck, ShoppingBag, TrendingUp } from "lucide-react"
import { getSession } from "@/lib/auth-utils"

export default async function HomePage() {
  const profile = await getSession()

  // If user is logged in, redirect to appropriate page
  if (profile) {
    if (profile.is_admin) {
      redirect("/admin")
    } else {
      redirect("/shop")
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <section className="border-b bg-gradient-to-br from-primary/5 via-background to-primary/10">
        <div className="container flex min-h-[80vh] flex-col items-center justify-center py-12 text-center">
          <div className="mb-8 flex items-center gap-3">
            <Candy className="h-16 w-16 text-primary" />
            <h1 className="text-5xl font-bold md:text-6xl lg:text-7xl">Sweet Shop</h1>
          </div>
          <p className="mb-8 max-w-2xl text-balance text-xl text-muted-foreground md:text-2xl">
            Your one-stop destination for the finest sweets and candies. Shop delicious treats or manage your sweet
            inventory with ease.
          </p>
          <div className="flex flex-col gap-4 sm:flex-row">
            <Link href="/auth/login">
              <Button size="lg" className="w-full sm:w-auto">
                Get Started
              </Button>
            </Link>
            <Link href="/auth/signup">
              <Button variant="outline" size="lg" className="w-full sm:w-auto bg-transparent">
                Create Account
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container">
          <h2 className="mb-12 text-center text-3xl font-bold md:text-4xl">Features</h2>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader>
                <ShoppingBag className="mb-2 h-8 w-8 text-primary" />
                <CardTitle>Browse & Shop</CardTitle>
                <CardDescription>
                  Explore our wide selection of delicious sweets with easy search and filtering
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <TrendingUp className="mb-2 h-8 w-8 text-primary" />
                <CardTitle>Real-time Inventory</CardTitle>
                <CardDescription>Live stock tracking ensures you always know what's available</CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <ShieldCheck className="mb-2 h-8 w-8 text-primary" />
                <CardTitle>Admin Dashboard</CardTitle>
                <CardDescription>Comprehensive tools for managing products, stock, and sales</CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Candy className="mb-2 h-8 w-8 text-primary" />
                <CardTitle>Order History</CardTitle>
                <CardDescription>Track all your purchases and manage your sweet tooth cravings</CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="border-t bg-muted/50 py-20">
        <div className="container text-center">
          <h2 className="mb-4 text-3xl font-bold md:text-4xl">Ready to Get Started?</h2>
          <p className="mb-8 text-balance text-lg text-muted-foreground">
            Join our sweet community today and experience the sweetest shopping experience
          </p>
          <Link href="/auth/signup">
            <Button size="lg">Sign Up Now</Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container text-center text-sm text-muted-foreground">
          <p>&copy; 2025 Sweet Shop Management System. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
