import Breadcrumb from '@/components/breadcrumb';
import UserEditor from '../user-editor';
import { getUserById } from '@/lib/db/queries';

export default async function AdminUserPage(props: { params: Promise<{ id?: string | null }> }) {
    const params = await props.params;
    const { id } = params;

    const [existingUser] = await getUserById(id || null)

    // Prepare dynamic breadcrumbs
    const dynamicBreadcrumbs = {
        'user': existingUser ? 'User' : 'New user', // Use the user's name instead of ID
        [existingUser?.id]: existingUser?.name || 'User', // Use the user's name instead of ID
    };

    return (
        <div className="container mx-auto my-24 max-w-sm space-y-6 px-6 md:px-0">
            <Breadcrumb dynamicBreadcrumbs={dynamicBreadcrumbs} />
            <UserEditor user={existingUser} />
        </div>
    );
}