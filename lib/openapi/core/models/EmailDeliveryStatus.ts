/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * accepted = the relay took it (not "delivered"); rejected = the relay refused it; failed = it never reached a relay; bounced = the address does not exist; complained = reported as spam; suppressed = not sent on purpose, errorClass says why
 *
 */
export enum EmailDeliveryStatus {
    EmailDeliveryStatusAccepted = 'accepted',
    EmailDeliveryStatusRejected = 'rejected',
    EmailDeliveryStatusFailed = 'failed',
    EmailDeliveryStatusBounced = 'bounced',
    EmailDeliveryStatusComplained = 'complained',
    EmailDeliveryStatusSuppressed = 'suppressed',
}
