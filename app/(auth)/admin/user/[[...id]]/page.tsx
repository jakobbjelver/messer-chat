
import UserEditor from '../user-editor';
import { getUserById } from '@/lib/db/queries';

export default async function AdminUserPage(props: { params: Promise<{ id?: string | null }> }) {

    const params = await props.params;
    const { id } = params;

    const [existingUser] = await getUserById(id || null)

    return (
        <UserEditor user={existingUser}/>
    );
}
