
import Breadcrumb from '@/components/breadcrumb';
import UserEditor from '../user-editor';
import { getUserById } from '@/lib/db/queries';

export default async function AdminUserPage(props: { params: Promise<{ id?: string | null }> }) {

    const params = await props.params;
    const { id } = params;

    const [existingUser] = await getUserById(id || null)

    return (
        <div className="container mx-auto my-24 max-w-sm space-y-6">
            <Breadcrumb />
            <UserEditor user={existingUser} />
        </div>
    );
}
