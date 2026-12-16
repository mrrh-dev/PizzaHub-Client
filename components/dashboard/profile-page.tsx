"use client"

import { useApi } from "@/lib/use-api"
import { ErrorState } from "@/components/states"
import { Skeleton } from "@/components/ui/card"
import { PageHeader } from "./ui"
import { ProfileForm } from "./profile-form"

export function ProfilePage() {
  const { data, error, loading, reload } =
    useApi<React.ComponentProps<typeof ProfileForm>["profile"]>("/api/me")
  return (
    <>
      <PageHeader
        title="Profile settings"
        text="Update how you appear on PizzaHub."
      />
      {loading ? (
        <Skeleton className="h-96 max-w-2xl" />
      ) : error || !data ? (
        <ErrorState
          message={error ?? "Could not load your profile"}
          onRetry={reload}
        />
      ) : (
        <ProfileForm profile={data} />
      )}
    </>
  )
}
