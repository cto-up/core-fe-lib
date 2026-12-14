/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AuthChallenge } from '../models/AuthChallenge';
import type { Identify } from '../models/Identify';
import type { SocialSignInResult } from '../models/SocialSignInResult';
import type { TenantMembership } from '../models/TenantMembership';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class AuthService {
    /**
     * Handle password recovery
     * Proxies password recovery request to Kratos while preserving subdomain context
     * @param flow Recovery flow ID from Kratos
     * @param token Recovery token from Kratos
     * @returns any Recovery successful
     * @throws ApiError
     */
    public static handleRecovery(
        flow: string,
        token: string,
    ): CancelablePromise<{
        success?: boolean;
        message?: string;
        redirect_url?: string;
    }> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/public-api/v1/auth/recovery',
            query: {
                'flow': flow,
                'token': token,
            },
            errors: {
                400: `Invalid or expired recovery link`,
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
                500: `Internal server error`,
            },
        });
    }
    /**
     * The check against bots a browser solves before a public form sends an email
     * Find the number between 0 and maxNumber for which the SHA-256 of `salt + ":" + number`, in hexadecimal, is `challenge`. The proof is the base64 of the JSON {salt, challenge, signature, number}; it works once and for ten minutes.
     *
     * @returns AuthChallenge A new challenge
     * @throws ApiError
     */
    public static getAuthChallenge(): CancelablePromise<AuthChallenge> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/public-api/v1/auth/challenge',
        });
    }
    /**
     * Identify user and initiate authentication flow
     * Checks if user exists and is a member of the tenant, then sends appropriate sign-in or magic link.
     * @param requestBody
     * @returns any Process completed successfully (even if signup is not allowed)
     * @throws ApiError
     */
    public static identifyUser(
        requestBody: Identify,
    ): CancelablePromise<{
        success?: boolean;
        message?: string;
    }> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/public-api/v1/auth/identify',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Invalid request. \`code\` is check_failed (the check against bots) or address_unreachable (the domain receives no email).
                `,
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
                429: `Too many addresses from this network: {code: too_many_addresses, retryAfterMinutes}
                `,
                500: `Internal server error`,
            },
        });
    }
    /**
     * Attach a social sign-in identity to the tenant of the current host
     * Completes a social (OIDC) sign-in. The identity provider creates the identity inside Kratos, which serves every tenant from one host and therefore cannot know which tenant the user signed in to. Until the membership exists, the session is real but every authenticated call is rejected. The SPA calls this once, right after the OIDC redirect lands back on the tenant host; the tenant is resolved from the request Origin (falling back to Host) — the SPA calls this on the tenant-neutral api host, so Origin is what names the tenant — and the caller is identified from their Kratos session (this endpoint deliberately accepts a session the normal auth middleware would reject, since the missing membership is the point). Idempotent: an identity that is already a member is answered with provisioned=false. Subject to the tenant's self-service signup setting, the same gate /public-api/v1/auth/identify applies.
     *
     * @returns SocialSignInResult The identity is a member of this tenant
     * @throws ApiError
     */
    public static completeSocialSignIn(): CancelablePromise<SocialSignInResult> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/public-api/v1/auth/social/complete',
            errors: {
                400: `The host resolves to no tenant`,
                401: `No valid session`,
                403: `This tenant does not allow self-service signup`,
                500: `Internal server error`,
            },
        });
    }
    /**
     * Accept the invitation to the tenant of the current host
     * Turns a pending membership into an active one and writes the tenant into the identity's `metadata_public.tenant_memberships` — without that claim the membership row exists and every request is still rejected.
     *
     * Deliberately outside the auth middleware, for the reason /public-api/v1/auth/social/complete is: authorization is evaluated against the host's tenant, and an invitee has no membership claim for the tenant inviting them, so the middleware would 401 them before any handler runs. The endpoint verifies the Kratos session itself and resolves the tenant from Origin (falling back to Host) — the invitation email links to the tenant's own host, so Origin names it.
     *
     * The seat guard is re-checked here, not only at invite time: seats can be taken by someone else in between, and this is the moment one is consumed.
     *
     * @returns void
     * @throws ApiError
     */
    public static acceptInvitation(): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/public-api/v1/invitations/accept',
            errors: {
                401: `No valid session`,
                403: `The tenant has no seat left for this member`,
                404: `No pending invitation for this caller and tenant`,
                410: `The invitation expired`,
                500: `Internal server error`,
            },
        });
    }
    /**
     * The caller's workspaces, on any host
     * The memberships of the signed-in caller, read on a host with no tenant (office#59). A mobile app signs in before it has a workspace, so it has no tenant host to call /api/v1/users/me/tenants on, and the auth middleware refuses a member on a tenant-less host. Outside the middleware, like /public-api/v1/invitations/accept: the handler verifies the Kratos session itself and returns only that identity's memberships.
     *
     * @returns TenantMembership Memberships
     * @throws ApiError
     */
    public static listMyTenantsAnyHost(): CancelablePromise<Array<TenantMembership>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/public-api/v1/me/tenants',
            errors: {
                401: `No valid session`,
            },
        });
    }
    /**
     * Decline the invitation to the tenant of the current host
     * The membership row is kept as `rejected` rather than deleted, so re-inviting somebody who already said no is a visible act rather than a silent retry. No claim is written — declining grants nothing.
     *
     * Outside the auth middleware for the same reason as the accept endpoint: the invitee has no membership claim for the inviting tenant, so a call on that host is rejected before any handler runs. The session is verified here and the tenant comes from Origin.
     *
     * @returns void
     * @throws ApiError
     */
    public static rejectInvitation(): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/public-api/v1/invitations/reject',
            errors: {
                401: `No valid session`,
                404: `No pending invitation for this caller and tenant`,
                500: `Internal server error`,
            },
        });
    }
}
