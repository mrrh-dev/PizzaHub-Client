import { Footer } from "@/components/layout/footer"
import { Navbar } from "@/components/layout/navbar"

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <Navbar />
      <main className="min-h-[70vh]">{children}</main>
      <Footer />
    </>
  )
}
