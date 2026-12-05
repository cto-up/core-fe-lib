/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type OrganizationEmailUpdate = {
    smtp?: {
        host: string;
        port: number;
        username: string;
        /**
         * Empty keeps the stored one, for the same host and user name.
         */
        password?: string;
        from: string;
        fromName?: string;
    };
    connectionId?: string;
    /**
     * Empty removes it.
     */
    replyTo?: string;
    /**
     * 0 removes the limit.
     */
    dailyMax?: number;
    accountEmails?: boolean;
};

