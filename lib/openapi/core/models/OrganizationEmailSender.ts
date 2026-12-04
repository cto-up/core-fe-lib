/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type OrganizationEmailSender = {
    connectionId: string;
    /**
     * Made by the settings page, and not a connection chosen there.
     */
    ownedByPage: boolean;
    /**
     * False when the connection or its password cannot be read; the rest is then absent.
     */
    readable: boolean;
    /**
     * When its code was typed. Absent for one still waiting for it.
     */
    since?: string;
    host?: string;
    port?: number;
    username?: string;
    from?: string;
    fromName?: string;
};

