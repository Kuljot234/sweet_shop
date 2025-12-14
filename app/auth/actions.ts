"use server"

import { createServerClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { hashPassword, createSession, clearSession } from "@/lib/auth-utils"

export async function signUp(formData: FormData) {
  const supabase = await createServerClient()

  const email = formData.get("email") as string
  const password = formData.get("password") as string
  const fullName = formData.get("fullName") as string
  const isAdmin = formData.get("isAdmin") === "true"

  const { data: existingUser } = await supabase.from("profiles").select("id").eq("email", email).single()

  if (existingUser) {
    return { error: "User with this email already exists" }
  }

  const passwordHash = await hashPassword(password)
  const userId = crypto.randomUUID()

  const { error: insertError } = await supabase.from("profiles").insert({
    id: userId,
    email,
    password_hash: passwordHash,
    full_name: fullName,
    is_admin: isAdmin,
  })

  if (insertError) {
    return { error: insertError.message }
  }

  await createSession(userId)

  revalidatePath("/", "layout")

  if (isAdmin) {
    redirect("/admin")
  } else {
    redirect("/shop")
  }
}

export async function signIn(formData: FormData) {
  const supabase = await createServerClient()

  const email = formData.get("email") as string
  const password = formData.get("password") as string

  const passwordHash = await hashPassword(password)

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("email", email)
    .eq("password_hash", passwordHash)
    .single()

  if (error || !profile) {
    return { error: "Invalid email or password" }
  }

  await createSession(profile.id)

  revalidatePath("/", "layout")

  if (profile.is_admin) {
    redirect("/admin")
  } else {
    redirect("/shop")
  }
}

export async function signOut() {
  await clearSession()
  revalidatePath("/", "layout")
  redirect("/")
}
