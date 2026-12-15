import { Suspense } from "react"
import type { Metadata } from "next"
import { BrowseMenu } from "@/components/menu/browse-menu"

export const metadata: Metadata = { title: "Browse Menu" }

export default function MenuPage() {
  return (
    <div className="container-page py-12">
      <h1 className="section-title">Browse the menu</h1>
      <p className="mt-2 mb-8 text-muted-foreground">
        Search every approved pizza, side and drink on PizzaHub.
      </p>
      <Suspense>
        <BrowseMenu />
      </Suspense>
    </div>
  )
}
