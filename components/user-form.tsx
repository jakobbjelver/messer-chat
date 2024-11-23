import Form from 'next/form';

import { Input } from './ui/input';
import { Label } from './ui/label';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { User } from '@/lib/db/schema';

export function UserForm({
    action,
    existingUser,
    children,
}: {
    existingUser: User | null
    action: NonNullable<
        string | ((formData: FormData) => void | Promise<void>) | undefined
    >;
    children: React.ReactNode;
}) {
    return (
        <Form action={action} className="flex flex-col gap-4 md:px-4 px-16">
            <Input
                id="id"
                name="id"
                type='hidden'
                defaultValue={existingUser?.id || undefined}
            />
            <div className="flex flex-col gap-2">
                <Label
                    htmlFor="email"
                    className="text-zinc-600 font-normal dark:text-zinc-400"
                >
                    Name
                </Label>

                <Input
                    id="name"
                    name="name"
                    className="bg-muted text-md md:text-sm"
                    type="name"
                    placeholder="Joe"
                    defaultValue={existingUser?.name || undefined}
                    autoComplete="given-name"
                    required={!existingUser}
                    autoFocus
                />
            </div>

            <div className="flex flex-col gap-2">
                <Label
                    htmlFor="email"
                    className="text-zinc-600 font-normal dark:text-zinc-400"
                >
                    Email Address
                </Label>

                <Input
                    id="email"
                    name="email"
                    className="bg-muted text-md md:text-sm"
                    type="email"
                    defaultValue={existingUser?.email || undefined}
                    placeholder="user@acme.com"
                    autoComplete="email"
                    required={!existingUser}
                    autoFocus
                />
            </div>

            <div className="flex flex-col gap-2">
                <Label
                    htmlFor="password"
                    className="text-zinc-600 font-normal dark:text-zinc-400"
                >
                    Password
                </Label>

                <Input
                    id="password"
                    name="password"
                    className="bg-muted text-md md:text-sm"
                    autoComplete='new-password'
                    type="password"
                    required={!existingUser}
                />
            </div>

            <div className="flex flex-col gap-2">
                <Label
                    htmlFor="role"
                    className="text-zinc-600 font-normal dark:text-zinc-400"
                >
                    Role
                </Label>

                <Select
                    name='role'
                    defaultValue={existingUser?.role || undefined}
                    required={!existingUser}
                >
                    <SelectTrigger>
                        <SelectValue placeholder="Select a role" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            <SelectLabel>Role</SelectLabel>
                            <SelectItem value="admin">Admin</SelectItem>
                            <SelectItem value="moderator">Moderator</SelectItem>
                            <SelectItem value="regular">Regular</SelectItem>
                        </SelectGroup>
                    </SelectContent>
                </Select>
            </div>

            {children}
        </Form>
    );
}
