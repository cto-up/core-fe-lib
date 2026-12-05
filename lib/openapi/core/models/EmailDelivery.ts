/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { EmailDeliveryStatus } from './EmailDeliveryStatus';
export type EmailDelivery = {
    id: string;
    createdAt: string;
    /**
     * what the mail was, e.g. "core.password_reset"
     */
    kind: string;
    /**
     * workflow_run | agent_run
     */
    originType?: string | null;
    originId?: string | null;
    /**
     * "system" for the platform relay, else the mail connection id
     */
    account: string;
    /**
     * e.g. "j***@acme.com"
     */
    recipientMasked: string;
    recipientRole: EmailDelivery.recipientRole;
    status: EmailDeliveryStatus;
    smtpCode?: number | null;
    /**
     * compose | dial | tls | auth | timeout | connection | account_unavailable | no_mail_server | sender_rejected | recipient_rejected | message_rejected; for a suppressed email: bounced | complained | sender_stopped
     *
     */
    errorClass?: string | null;
    /**
     * when the address bounced, or its owner reported spam
     */
    suppressedSince?: string | null;
    /**
     * the address bounced and is not written to; "write again" lifts it
     */
    addressBounced?: boolean;
    messageId?: string | null;
};
export namespace EmailDelivery {
    export enum recipientRole {
        EmailDeliveryRecipientRoleTo = 'to',
        EmailDeliveryRecipientRoleCc = 'cc',
        EmailDeliveryRecipientRoleBcc = 'bcc',
    }
}

