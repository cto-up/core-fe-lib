/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type OrganizationEmailRefusal = {
    /**
     * What to change, in words.
     */
    error: string;
    code: string;
    /**
     * What the mail server answered.
     */
    answer?: string;
    attemptsLeft?: number;
};

