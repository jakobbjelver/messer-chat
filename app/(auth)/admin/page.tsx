import { User } from "@/lib/db/schema"
import { columns } from "./columns"
import { DataTable } from "./data-table"
import { getAllUsers } from "@/lib/db/queries"
import { UserRole } from "@/types"
import { notFound } from "next/navigation"
import { auth } from '@/app/(auth)/auth';
import Breadcrumb from "@/components/breadcrumb"
import { Stats } from "./stats"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default async function AdminPage() {

  const [allUsers, session] = await Promise.all([getAllUsers(), auth()]);

  const currentUserId = session?.user?.id

  const currentUser = allUsers.find((user) => user.id === currentUserId)

  if (currentUser?.role !== UserRole.ADMIN) {
    return notFound()
  }
  
  return (
    <div className="container mx-auto my-12 md:max-w-3xl px-6">
      <Breadcrumb />
      <Tabs defaultValue="stats">
        <TabsList className="w-full">
          <TabsTrigger value="stats" className="w-full">Stats</TabsTrigger>
          <TabsTrigger value="users" className="w-full">Users</TabsTrigger>
        </TabsList>
        <TabsContent value="stats" className="pt-4">
          <Stats />
        </TabsContent>
        <TabsContent value="users" className="py-4">
          <DataTable columns={columns} data={allUsers} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
