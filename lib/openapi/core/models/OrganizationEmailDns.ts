/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * Whether the sender's domain says who may send for it. Absent when DNS did not answer.
 */
export type OrganizationEmailDns = {
    domain: string;
    spf: boolean;
    dmarc: boolean;
};

