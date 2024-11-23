'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useActionState, useEffect, useState } from 'react';
import { toast } from 'sonner';

import { SubmitButton } from '@/components/submit-button';
import { register, RegisterActionState } from '../../actions';
import { User } from '@/lib/db/schema';
import { UserForm } from '@/components/user-form';

export default function UserEditor({ user }: { user: User }) {

    const actionName = user?.id ? 'Update' : 'Add'
    const actionVerb = user?.id ? 'updated' : 'added'

    const router = useRouter();

    const [isSuccessful, setIsSuccessful] = useState(false);

    const [state, formAction] = useActionState<RegisterActionState, FormData>(
        register,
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
    }, [state, router]);

    const handleSubmit = (formData: FormData) => {
        formAction(formData);
    };

    return (
        <div className="flex h-dvh w-screen items-start pt-12 md:pt-0 md:items-center justify-center bg-background">
            <div className="w-full max-w-md overflow-hidden rounded-2xl gap-6 flex flex-col">
                <div className="flex flex-col items-center justify-center gap-2 px-4 text-center sm:px-16">
                    <h3 className="text-3xl font-bold dark:text-zinc-50">{actionName} user</h3>
                </div>
                <UserForm action={handleSubmit} existingUser={user}>
                    <SubmitButton isSuccessful={isSuccessful}>{actionName}</SubmitButton>
                </UserForm>
            </div>
        </div>
    );
}
