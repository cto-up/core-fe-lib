/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { MailSenderGroup } from './MailSenderGroup';
export type MailSender = {
    stopped: boolean;
    stoppedAt?: string;
    stoppedReason?: MailSender.stoppedReason;
    sent7d: number;
    bounced7d: number;
    complained7d: number;
    byKind: Array<MailSenderGroup>;
    byTenant: Array<MailSenderGroup>;
};
export namespace MailSender {
    export enum stoppedReason {
        BOUNCES = 'bounces',
        COMPLAINTS = 'complaints',
        PERSON = 'person',
    }
}

