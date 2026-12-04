/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * Present with an account of the organization's own.
 */
export type OrganizationEmailHealth = {
    failing: boolean;
    /**
     * The first of the refusals.
     */
    since?: string;
    /**
     * Why, as a refusal's code.
     */
    lastError?: string;
    /**
     * What the mail server answered.
     */
    lastAnswer?: string;
    /**
     * How many emails did not leave since.
     */
    notSent: number;
};

