// Export all constants from their respective files
export * from './forms';
export * from './icon';
export * from './menu';
export * from './placeholder';
export * from './school-form'; // Add the new school form constants
export * from './slider';
import { AuthFormProps, SIGN_IN_FORM, SIGN_UP_FORM } from './forms';
import { LANDING_PAGE_MENU, MenueProps } from "./menu";
import { CREATE_SCHOOL_PLACEHOLDER, CreateSchoolPlaceholderProps } from './placeholder';
import { SCHOOL_LIST, SchoolListProps } from './slider';

type SchoolConstantsProps = {
    landipageMenu: MenueProps[]
    signUpForm: AuthFormProps[]
    signInForm: AuthFormProps[]
    schoolList: SchoolListProps[]
    createSchoolPlaceholder: CreateSchoolPlaceholderProps[]
}

export const SCHOOL_CONSTANTS: SchoolConstantsProps = {
    landipageMenu: LANDING_PAGE_MENU,
    signUpForm: SIGN_UP_FORM,
    signInForm: SIGN_IN_FORM,
    schoolList: SCHOOL_LIST,
    createSchoolPlaceholder: CREATE_SCHOOL_PLACEHOLDER,
}

