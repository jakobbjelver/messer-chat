'use client';

import { useRouter } from 'next/navigation';
import { useActionState, useEffect, useState } from 'react';
import { toast } from 'sonner';

import { SubmitButton } from '@/components/submit-button';
import { registerAction, RegisterActionState } from '../../actions';
import { User } from '@/lib/db/schema';
import { UserForm } from '@/components/user-form';

export default function UserEditor({ user }: { user: User }) {

    const actionName = user?.id ? 'Update' : 'Add'
    const actionVerb = user?.id ? 'updated' : 'added'

    const router = useRouter();

    const [isSuccessful, setIsSuccessful] = useState(false);

    const [state, formAction] = useActionState<RegisterActionState, FormData>(
        registerAction,
        {
            status: 'idle',
        },
    );

    useEffect(() => {
        if (state.status === 'failed') {
            toast.error(`Failed to ${actionVerb} user`);
        } else if (state.status === 'invalid_data') {
            toast.error('Failed validating submission');
        } else if (state.status === 'success') {
            toast.success(`User ${actionVerb} successfully`);
            setIsSuccessful(true);
            router.replace('/admin')
        }
    }, [state, router, actionVerb]);

    const handleSubmit = (formData: FormData) => {
        formAction(formData);
    };

    return (
            <div>
                <div className="flex flex-col items-center justify-center gap-2 text-center sm:px-16">
                    <h3 className="text-3xl font-bold dark:text-zinc-50">{actionName} user</h3>
                </div>
                <UserForm action={handleSubmit} existingUser={user}>
                    <SubmitButton isSuccessful={isSuccessful}>{actionName}</SubmitButton>
                </UserForm>
            </div>
    );
}
