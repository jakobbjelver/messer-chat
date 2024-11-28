import { User } from "@/lib/db/schema"
import { columns } from "./columns"
import { DataTable } from "./data-table"
import { getAllUsers } from "@/lib/db/queries"
import { UserRole } from "@/types"
import { notFound } from "next/navigation"
import { auth } from '@/app/(auth)/auth';
import Breadcrumb from "@/components/breadcrumb"

export default async function AdminPage() {

  const [allUsers, session] = await Promise.all([getAllUsers(), auth()]);

  const currentUserId = session?.user?.id

  const currentUser = allUsers.find((user) => user.id === currentUserId)

  if (currentUser?.role !== UserRole.ADMIN) {
    return notFound()
  }


  return (
    <div className="container mx-auto my-24 md:max-w-3xl px-6">
      <Breadcrumb />
      <DataTable columns={columns} data={allUsers} />
    </div>
  )
}
