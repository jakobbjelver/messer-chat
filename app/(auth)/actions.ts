'use server';

import { z } from 'zod';

import { createUser, deleteUser as deleteUserQuery, getUser, updateUser } from '@/lib/db/queries';

import { signIn } from './auth';
import { UserRole } from '@/types';

const loginFormSchema = z.object({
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

export interface LoginActionState {
  status: 'idle' | 'in_progress' | 'success' | 'failed' | 'invalid_data';
}

export const login = async (
  _: LoginActionState,
  formData: FormData,
): Promise<LoginActionState> => {
  try {
    const validatedData = loginFormSchema.parse({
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
    const userId = formData.get('id')
    if(!userId) return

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

export const register = async (
  _: RegisterActionState,
  formData: FormData,
): Promise<RegisterActionState> => {
  try {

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
