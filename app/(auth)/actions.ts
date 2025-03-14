'use server';

import { z } from 'zod';

import { adminProtect, createUser, deleteUser as deleteUserQuery, getUser, getUserById, updateUser, updateUserName } from '@/lib/db/queries';

import { auth, signIn } from './auth';
import { AdminStats, SettingsStats, UserRole } from '@/types';
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getAdminStats as getAdminStatsQuery } from '@/lib/db/queries/admin';

const signInFormSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const registerFormSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
  role: z.nativeEnum(UserRole),
});

const updateFormSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  password: z.string().min(6).nullable().optional(),
  name: z.string().min(1),
  role: z.nativeEnum(UserRole),
});

export interface SignInActionState {
  status: 'idle' | 'in_progress' | 'success' | 'failed' | 'invalid_data';
}

export const getCurrentDataUser = async () => {
  try {
    const authUser = (await auth())?.user || null

    const dataUser = await getUserById(authUser?.id || null)

    return dataUser[0]
  } catch (error) {
    return null
  }
}

export const changeCurrentUserName = async (name: string): Promise<boolean> => {
  try {

    const userId = (await auth())?.user?.id

    if (!userId) {
      throw new Error("Not logged in.")
    }

    await updateUserName({
      id: userId,
      name: name
    });

    return true
  } catch (error) {
    return false;
  }
};

export const checkSession = async () => {
  const session = await auth()

  if (!session) {
    const headersList = await headers()
    console.log("headersList", headersList.entries().toArray())
    const callbackUrl = headersList.get("referer")
    const redirectUrl = `/signin?callbackUrl=${encodeURIComponent(callbackUrl || '')}`;
    console.log("callbackUrl", callbackUrl)
    console.log("redirectUrl", redirectUrl)
    redirect(redirectUrl)

  } else {
    return session
  }
}

export const signInAction = async (
  _: SignInActionState,
  formData: FormData,
): Promise<SignInActionState> => {
  try {
    const validatedData = signInFormSchema.parse({
      email: formData.get('email'),
      password: formData.get('password'),
    });

    await signIn('credentials', {
      email: validatedData.email,
      password: validatedData.password,
      redirect: false,
    });

    return { status: 'success' };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { status: 'invalid_data' };
    }

    return { status: 'failed' };
  }
};

export const deleteUser = async (
  formData: FormData,
): Promise<void> => {
  try {
    await adminProtect()

    const userId = formData.get('id')
    if (!userId) return

    await deleteUserQuery(userId.toString())
    return
  } catch (error) {
    console.error("Error deleting user: ", error)
    return
  }
};

export interface RegisterActionState {
  status:
  | 'idle'
  | 'in_progress'
  | 'success'
  | 'failed'
  | 'invalid_data';
}

export const registerAction = async (
  _: RegisterActionState,
  formData: FormData,
): Promise<RegisterActionState> => {
  try {

    await adminProtect()

    const existingUser = !!formData.get('id')

    if (existingUser) {

      const validatedData = updateFormSchema.parse({
        id: formData.get('id'),
        email: formData.get('email'),
        password: formData.get('password') || undefined,
        name: formData.get('name'),
        role: formData.get('role'),
      });
      await updateUser(
        { updatedUser: { ...validatedData, id: validatedData.id, password: validatedData.password || undefined } } // Weird but ok
      );
    } else {
      const validatedData = registerFormSchema.parse({
        email: formData.get('email'),
        password: formData.get('password'),
        name: formData.get('name'),
        role: formData.get('role'),
      });
      await createUser(
        { newUser: validatedData }
      );
    }

    return { status: 'success' };
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.log("Invalid form data: ", error)
      return { status: 'invalid_data' };
    }

    return { status: 'failed' };
  }
};

export async function getAdminStats(): Promise<AdminStats | null> {
  return await getAdminStatsQuery()
}
