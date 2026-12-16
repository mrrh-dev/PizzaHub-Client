import { Card } from "@/components/ui/card"
import { ItemForm } from "@/components/dashboard/item-form"
import { PageHeader } from "@/components/dashboard/ui"

export default function Page() {
  return (
    <>
      <PageHeader
        title="Add menu item"
        text="New items are reviewed by an admin before customers can see them."
      />
      <Card className="max-w-3xl p-6 sm:p-8">
        <ItemForm />
      </Card>
    </>
  )
}
