export type AuthFormProps = {
    id: string
    type: "email" | "text" | "password" 
    inputType: "select" | "input" 
    options?: { value: string; label: string; id: string }[]
    label?: string
    placeholder: string
    name: "email" | "password" | "firstname" | "lastname"
}

export const SIGN_UP_FORM: AuthFormProps[] = [
    {
        id: "1",
        inputType: 'input',
        placeholder: 'first name',
        name: 'firstname',
        type: 'text',
    },
    {
        id: '2',
        inputType: 'input',
        placeholder: 'last name',
        name: 'lastname',
        type: 'text',
    },
    {
        id: '3',
        inputType: 'input',
        placeholder: 'email',
        name: 'email',
        type: 'email',
    },
    {
        id: '4',
        inputType: 'input',
        placeholder: 'password',
        name: 'password',
        type: 'password',
    }
]

export const SIGN_IN_FORM: AuthFormProps[] = [
    {
        id: '1',
        inputType: 'input',
        placeholder: 'email',
        name: 'email',
        type: 'email',
    },
    {
        id: '4',
        inputType: 'input',
        placeholder: 'password',
        name: "password",
        type: "password",
    }
]

// Note: School form constants have been moved to src/constants/school-form.ts
// import { SCHOOL_TYPES, SCHOOL_PLANS, etc. } from './school-form';

// Helper for Zod schema creation
export const createEnumFromValues = <T extends string>(values: Record<string, T>) => {
  return Object.values(values) as [T, ...T[]];
};