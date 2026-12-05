/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { OrganizationEmailConnection } from './OrganizationEmailConnection';
import type { OrganizationEmailDns } from './OrganizationEmailDns';
import type { OrganizationEmailHealth } from './OrganizationEmailHealth';
import type { OrganizationEmailPending } from './OrganizationEmailPending';
import type { OrganizationEmailSender } from './OrganizationEmailSender';
export type OrganizationEmail = {
    platformFrom: string;
    /**
     * Members' account emails (password reset, sign-in link…) leave by the organization's server too, for people in this organization only and not its administrators (office#523).
     *
     */
    accountEmails: boolean;
    /**
     * The platform requires each organization's own server (office#522).
     */
    required: boolean;
    current?: OrganizationEmailSender;
    pending?: OrganizationEmailPending;
    replyTo?: string;
    /**
     * Email accounts the organization already has.
     */
    connections: Array<OrganizationEmailConnection>;
    dns?: OrganizationEmailDns;
    health?: OrganizationEmailHealth;
    /**
     * Emails a day by the organization's own account, one per recipient. Absent for no limit.
     */
    dailyMax?: number;
    /**
     * Since midnight UTC, by the organization's own account.
     */
    sentToday: number;
};

