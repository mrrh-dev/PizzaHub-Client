import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Navbar } from "@/components/layout/navbar"

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="container-page grid min-h-[65vh] place-items-center py-16 text-center">
        <div>
          <p className="text-7xl">🍕</p>
          <h1 className="mt-4 text-4xl">This page is not on the menu</h1>
          <p className="mt-3 text-muted-foreground">
            The link may be broken, or the page has moved.
          </p>
          <div className="mt-7 flex justify-center gap-3">
            {/* <Button asChild>
              <Link href="/">Go home</Link>
            </Button> */}
            {/*  <Button asChild variant="outline"> 
              <Link href="/menu">Browse menu</Link>
            </Button> */}
          </div>
        </div>
      </main>
    </>
  )
}
