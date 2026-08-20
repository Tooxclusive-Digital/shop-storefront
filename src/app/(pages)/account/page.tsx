// app/account/page.tsx
import { AccountDashboardClient } from "@/features/Account/core/ui/account-dashboard-client";
import { AccountSignedOut } from "@/features/Account/core/ui/account-signed-out";
import { auth } from "@/lib/auth/auth";

export default async function AccountPage() {
  const session = await auth();

  if (!session) {
    return (
      <AccountSignedOut />
    );
  }

  return <AccountDashboardClient />;
}
