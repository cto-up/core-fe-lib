/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type NewSignUp = {
    name: string;
    email: string;
    phoneNumber?: string;
    function?: string;
    company?: string;
    /**
     * The solved check against bots (GET /public-api/v1/auth/challenge).
     */
    proof?: string;
};

