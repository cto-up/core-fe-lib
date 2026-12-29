/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AccountDeletion } from '../models/AccountDeletion';
import type { ActivityEntry } from '../models/ActivityEntry';
import type { AgentUser } from '../models/AgentUser';
import type { APIToken } from '../models/APIToken';
import type { APITokenAuditLog } from '../models/APITokenAuditLog';
import type { APITokenCreated } from '../models/APITokenCreated';
import type { APITokenRevoke } from '../models/APITokenRevoke';
import type { ClientApplication } from '../models/ClientApplication';
import type { Config } from '../models/Config';
import type { EmailDelivery } from '../models/EmailDelivery';
import type { EmailDeliveryCount } from '../models/EmailDeliveryCount';
import type { EmailDeliveryStatus } from '../models/EmailDeliveryStatus';
import type { LeaveTenantPreview } from '../models/LeaveTenantPreview';
import type { LeaveTenantRequest } from '../models/LeaveTenantRequest';
import type { MailSender } from '../models/MailSender';
import type { MemberAccountDeletionRequest } from '../models/MemberAccountDeletionRequest';
import type { NewAgentUser } from '../models/NewAgentUser';
import type { NewAPIToken } from '../models/NewAPIToken';
import type { NewClientApplication } from '../models/NewClientApplication';
import type { NewConfig } from '../models/NewConfig';
import type { NewSignUp } from '../models/NewSignUp';
import type { NewTenant } from '../models/NewTenant';
import type { NewTranslation } from '../models/NewTranslation';
import type { NewUser } from '../models/NewUser';
import type { OrganizationEmail } from '../models/OrganizationEmail';
import type { OrganizationEmailUpdate } from '../models/OrganizationEmailUpdate';
import type { PendingDeletion } from '../models/PendingDeletion';
import type { PersonalDataAccess } from '../models/PersonalDataAccess';
import type { PublicTenantSchema } from '../models/PublicTenantSchema';
import type { Role } from '../models/Role';
import type { SecondFactorCoverage } from '../models/SecondFactorCoverage';
import type { Tenant } from '../models/Tenant';
import type { TenantFeatureLicenses } from '../models/TenantFeatureLicenses';
import type { TenantFeatures } from '../models/TenantFeatures';
import type { TenantPictureUpload } from '../models/TenantPictureUpload';
import type { TenantProfile } from '../models/TenantProfile';
import type { Translation } from '../models/Translation';
import type { User } from '../models/User';
import type { UserActionSchema } from '../models/UserActionSchema';
import type { UserDataExport } from '../models/UserDataExport';
import type { UserProfileSchema } from '../models/UserProfileSchema';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class DefaultService {
    /**
     * Returns all global_configs from the system that the user has access to
     *
     * @param page page number
     * @param pageSize maximum number of results to return
     * @param sortBy field to sort by
     * @param order sort order
     * @param q starts with
     * @param detail basic or full
     * @returns Config global_config response
     * @throws ApiError
     */
    public static listGlobalConfigs(
        page?: number,
        pageSize?: number,
        sortBy?: string,
        order?: 'asc' | 'desc',
        q?: string,
        detail?: string,
    ): CancelablePromise<Array<Config>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/superadmin-api/v1/configs/global-configs',
            query: {
                'page': page,
                'pageSize': pageSize,
                'sortBy': sortBy,
                'order': order,
                'q': q,
                'detail': detail,
            },
        });
    }
    /**
     * Creates a new global_config in the store. Duplicates are allowed
     * @param requestBody GlobalConfig to add to the store
     * @returns Config global_config response
     * @throws ApiError
     */
    public static addGlobalConfig(
        requestBody: NewConfig,
    ): CancelablePromise<Config> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/superadmin-api/v1/configs/global-configs',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
            },
        });
    }
    /**
     * Returns a global config based on a single ID, if the user does not have access to the global config
     * @param id ID of global config to fetch
     * @returns Config global config response
     * @throws ApiError
     */
    public static getGlobalConfigById(
        id: string,
    ): CancelablePromise<Config> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/superadmin-api/v1/configs/global-configs/{id}',
            path: {
                'id': id,
            },
        });
    }
    /**
     * Updates a global config in the store.
     * @param id ID of global config to fetch
     * @param requestBody Global config to add to the store
     * @returns Config global config response
     * @throws ApiError
     */
    public static updateGlobalConfig(
        id: string,
        requestBody: Config,
    ): CancelablePromise<Config> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/superadmin-api/v1/configs/global-configs/{id}',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
            },
        });
    }
    /**
     * deletes a single global config based on the ID supplied
     * @param id ID of global config to delete
     * @returns void
     * @throws ApiError
     */
    public static deleteGlobalConfig(
        id: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/superadmin-api/v1/configs/global-configs/{id}',
            path: {
                'id': id,
            },
        });
    }
    /**
     * Returns all tenant_configs from the system that the user has access to
     *
     * @param page page number
     * @param pageSize maximum number of results to return
     * @param sortBy field to sort by
     * @param order sort order
     * @param q starts with
     * @param detail basic or full
     * @returns Config tenant_config response
     * @throws ApiError
     */
    public static listTenantConfigs(
        page?: number,
        pageSize?: number,
        sortBy?: string,
        order?: 'asc' | 'desc',
        q?: string,
        detail?: string,
    ): CancelablePromise<Array<Config>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/configs/tenant-configs',
            query: {
                'page': page,
                'pageSize': pageSize,
                'sortBy': sortBy,
                'order': order,
                'q': q,
                'detail': detail,
            },
        });
    }
    /**
     * Creates a new tenant_config in the store. Duplicates are allowed
     * @param requestBody TenantConfig to add to the store
     * @returns Config tenant_config response
     * @throws ApiError
     */
    public static addTenantConfig(
        requestBody: NewConfig,
    ): CancelablePromise<Config> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/configs/tenant-configs',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
            },
        });
    }
    /**
     * Returns a tenant config based on a single ID, if the user does not have access to the tenant config
     * @param id ID of tenant config to fetch
     * @returns Config tenant config response
     * @throws ApiError
     */
    public static getTenantConfigById(
        id: string,
    ): CancelablePromise<Config> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/configs/tenant-configs/{id}',
            path: {
                'id': id,
            },
        });
    }
    /**
     * Updates a tenant config in the store.
     * @param id ID of tenant config to fetch
     * @param requestBody Tenant config to add to the store
     * @returns Config tenant config response
     * @throws ApiError
     */
    public static updateTenantConfig(
        id: string,
        requestBody: Config,
    ): CancelablePromise<Config> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/api/v1/configs/tenant-configs/{id}',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
            },
        });
    }
    /**
     * deletes a single tenant config based on the ID supplied
     * @param id ID of tenant config to delete
     * @returns void
     * @throws ApiError
     */
    public static deleteTenantConfig(
        id: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/api/v1/configs/tenant-configs/{id}',
            path: {
                'id': id,
            },
        });
    }
    /**
     * Count the members without a second factor
     * For the tenant's administrators: how many people auth.mfa.required and auth.mfa.required_for_admins would stop until they add a second factor.
     *
     * @returns SecondFactorCoverage The counts
     * @throws ApiError
     */
    public static getSecondFactorCoverage(): CancelablePromise<SecondFactorCoverage> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/configs/second-factor-coverage',
        });
    }
    /**
     * Check if a user exists globally by email
     *
     * @param email Email address to check
     * @returns any User existence check result
     * @throws ApiError
     */
    public static checkUserExists(
        email: string,
    ): CancelablePromise<{
        /**
         * Whether the user exists
         */
        exists: boolean;
        /**
         * User information if exists
         */
        user?: {
            /**
             * User ID
             */
            id?: string;
            /**
             * User name
             */
            name?: string;
            /**
             * User email
             */
            email?: string;
            /**
             * Number of tenants user belongs to
             */
            tenantCount?: number;
            /**
             * Whether user is already a member of the current tenant
             */
            isMemberOfCurrentTenant?: boolean;
        };
    }> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/users/check',
            query: {
                'email': email,
            },
        });
    }
    /**
     * Returns a user based on a single ID, if the user does not have access to the user
     * @param userid ID of user to fetch
     * @returns User user response
     * @throws ApiError
     */
    public static getUserById(
        userid: string,
    ): CancelablePromise<User> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/users/{userid}',
            path: {
                'userid': userid,
            },
        });
    }
    /**
     * Updates a new user in the store. Duplicates are allowed
     * @param userid ID of user to fetch
     * @param requestBody User to update to the store
     * @returns void
     * @throws ApiError
     */
    public static updateUser(
        userid: string,
        requestBody: User,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/api/v1/users/{userid}',
            path: {
                'userid': userid,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
            },
        });
    }
    /**
     * deletes a single user based on the ID supplied
     * @param userid ID of user to delete
     * @returns void
     * @throws ApiError
     */
    public static deleteUser(
        userid: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/api/v1/users/{userid}',
            path: {
                'userid': userid,
            },
        });
    }
    /**
     * Returns the per-user feature licenses (seats) for a user. On a tenant subdomain the caller's tenant is used; super admins / resellers on the root domain pass tenant_id.
     * @param userid ID of user to fetch
     * @param tenantId Target tenant (UUID). Required only when there is no tenant subdomain context (root/super-admin); the caller must be allowed to manage that tenant.
     * @returns TenantFeatureLicenses user feature licenses response
     * @throws ApiError
     */
    public static getUserFeatureLicenses(
        userid: string,
        tenantId?: string,
    ): CancelablePromise<TenantFeatureLicenses> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/users/{userid}/feature-licenses',
            path: {
                'userid': userid,
            },
            query: {
                'tenant_id': tenantId,
            },
        });
    }
    /**
     * Updates the per-user feature licenses (seats) for a user. Only features enabled for the tenant may be assigned. On a tenant subdomain the caller's tenant is used; super admins / resellers on the root domain pass tenant_id.
     * @param userid ID of user to update
     * @param requestBody Feature licenses to set on the user
     * @param tenantId Target tenant (UUID). Required only when there is no tenant subdomain context (root/super-admin); the caller must be allowed to manage that tenant.
     * @returns void
     * @throws ApiError
     */
    public static updateUserFeatureLicenses(
        userid: string,
        requestBody: TenantFeatureLicenses,
        tenantId?: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/api/v1/users/{userid}/feature-licenses',
            path: {
                'userid': userid,
            },
            query: {
                'tenant_id': tenantId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
            },
        });
    }
    /**
     * Add an existing user to the current tenant (create membership)
     *
     * @param userid User ID
     * @param requestBody Membership details
     * @returns User Membership created successfully
     * @throws ApiError
     */
    public static addUserMembership(
        userid: string,
        requestBody: {
            /**
             * Roles to assign to the user in this tenant
             */
            roles: Array<Role>;
        },
    ): CancelablePromise<User> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/users/{userid}/membership',
            path: {
                'userid': userid,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Bad request (e.g., user already a member)`,
                404: `User not found`,
            },
        });
    }
    /**
     * Remove a user from the current tenant (delete membership only, not the user)
     *
     * @param userid User ID
     * @returns void
     * @throws ApiError
     */
    public static removeUserFromTenant(
        userid: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/api/v1/users/{userid}/remove-from-tenant',
            path: {
                'userid': userid,
            },
            errors: {
                403: `Forbidden - insufficient permissions`,
                404: `User or membership not found`,
            },
        });
    }
    /**
     * Act on user
     * @param userid ID of user
     * @param requestBody Project to add to the store
     * @returns void
     * @throws ApiError
     */
    public static updateUserStatus(
        userid: string,
        requestBody: UserActionSchema,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/users/{userid}/status',
            path: {
                'userid': userid,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Reactivates a user membership (sets status to active)
     * @param userid
     * @returns void
     * @throws ApiError
     */
    public static reactivateUser(
        userid: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/users/{userid}/reactivate',
            path: {
                'userid': userid,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `User not found`,
                500: `Internal server error`,
            },
        });
    }
    /**
     * Assign a role to a user based
     * @param userid ID of user
     * @param role role to assign
     * @returns void
     * @throws ApiError
     */
    public static assignRole(
        userid: string,
        role: Role,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/users/{userid}/roles/{role}/assign',
            path: {
                'userid': userid,
                'role': role,
            },
        });
    }
    /**
     * Unassign a role to a user based
     * @param userid ID of user
     * @param role role to unassign
     * @returns void
     * @throws ApiError
     */
    public static unassignRole(
        userid: string,
        role: Role,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/users/{userid}/roles/{role}/unassign',
            path: {
                'userid': userid,
                'role': role,
            },
        });
    }
    /**
     * Returns all users from the system that the user has access to
     *
     * @param page page number
     * @param pageSize maximum number of results to return, 10 by default and 100 at most
     * @param sortBy field to sort by
     * @param order sort order
     * @param q starts with, 200 characters at most
     * @param detail basic or full (default to full)
     * @param scope On the admin (tenantless) domain, controls which users are returned.
     * "global" (default) lists only holders of a global role (SUPER_ADMIN/ADMIN);
     * "all" lists every user system-wide and requires SUPER_ADMIN.
     *
     * @returns User user response
     * @throws ApiError
     */
    public static listUsers(
        page?: number,
        pageSize?: number,
        sortBy?: string,
        order?: 'asc' | 'desc',
        q?: string,
        detail?: string,
        scope?: 'global' | 'all',
    ): CancelablePromise<Array<User>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/users',
            query: {
                'page': page,
                'pageSize': pageSize,
                'sortBy': sortBy,
                'order': order,
                'q': q,
                'detail': detail,
                'scope': scope,
            },
            errors: {
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
            },
        });
    }
    /**
     * Creates a new user in the store. Duplicates are not allowed
     * @param requestBody User to add to the store
     * @returns User user response
     * @throws ApiError
     */
    public static addUser(
        requestBody: NewUser,
    ): CancelablePromise<User> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/users',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
            },
        });
    }
    /**
     * Imports users from a CSV file of at most 1 MiB and 1,000 rows. The answer is a stream of progress messages; the last one lists the errors.
     * @param formData CSV file containing user data
     * @returns any Import results
     * @throws ApiError
     */
    public static importUsersFromAdmin(
        formData: {
            /**
             * CSV file with user data (lastname;firstname;email format)
             */
            file?: Blob;
        },
    ): CancelablePromise<{
        /**
         * Total number of records processed
         */
        total?: number;
        /**
         * Number of users successfully created
         */
        success?: number;
        /**
         * Number of users that failed to be created
         */
        failed?: number;
        errors?: Array<{
            /**
             * Line number in CSV
             */
            line?: number;
            /**
             * Email of the user that failed
             */
            email?: string;
            /**
             * Error message
             */
            error?: string;
        }>;
    }> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/users/import',
            formData: formData,
            mediaType: 'multipart/form-data',
            errors: {
                413: `The request is larger than its route takes. Nothing was saved.`,
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
            },
        });
    }
    /**
     * Returns a user based on their email
     * @param email email of user to fetch
     * @returns User user response
     * @throws ApiError
     */
    public static getUserByEmail(
        email: string,
    ): CancelablePromise<User> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/users/by-email/{email}',
            path: {
                'email': email,
            },
        });
    }
    /**
     * Check if a user exists globally by email (Super Admin)
     *
     * @param tenantid Tenant ID to check membership against
     * @param email Email address to check
     * @returns any User existence check result
     * @throws ApiError
     */
    public static checkUserExistsFromSuperAdmin(
        tenantid: string,
        email: string,
    ): CancelablePromise<{
        /**
         * Whether the user exists
         */
        exists: boolean;
        /**
         * User information if exists
         */
        user?: {
            /**
             * User ID
             */
            id?: string;
            /**
             * User name
             */
            name?: string;
            /**
             * User email
             */
            email?: string;
            /**
             * Number of tenants user belongs to
             */
            tenantCount?: number;
            /**
             * Whether user is already a member of the specified tenant
             */
            isMemberOfTenant?: boolean;
        };
    }> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/superadmin-api/v1/tenants/{tenantid}/users/check',
            path: {
                'tenantid': tenantid,
            },
            query: {
                'email': email,
            },
        });
    }
    /**
     * Returns a user based on a single ID, if the user does not have access to the user
     * @param userid ID of user to fetch
     * @param tenantid ID of tenant
     * @returns User user response
     * @throws ApiError
     */
    public static getUserByIdFromSuperAdmin(
        userid: string,
        tenantid: string,
    ): CancelablePromise<User> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/superadmin-api/v1/tenants/{tenantid}/users/{userid}',
            path: {
                'userid': userid,
                'tenantid': tenantid,
            },
        });
    }
    /**
     * Updates a new user in the store. Duplicates are allowed
     * @param userid ID of user to fetch
     * @param tenantid ID of tenant
     * @param requestBody User to update to the store
     * @returns void
     * @throws ApiError
     */
    public static updateUserFromSuperAdmin(
        userid: string,
        tenantid: string,
        requestBody: User,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/superadmin-api/v1/tenants/{tenantid}/users/{userid}',
            path: {
                'userid': userid,
                'tenantid': tenantid,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
            },
        });
    }
    /**
     * deletes a single user based on the ID supplied
     * @param userid ID of user to fetch
     * @param tenantid ID of tenant
     * @returns void
     * @throws ApiError
     */
    public static deleteUserFromSuperAdmin(
        userid: string,
        tenantid: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/superadmin-api/v1/tenants/{tenantid}/users/{userid}',
            path: {
                'userid': userid,
                'tenantid': tenantid,
            },
        });
    }
    /**
     * Add an existing user to a specific tenant (create membership) - Super Admin
     *
     * @param tenantid Tenant ID
     * @param userid User ID
     * @param requestBody Membership details
     * @returns User Membership created successfully
     * @throws ApiError
     */
    public static addUserMembershipFromSuperAdmin(
        tenantid: string,
        userid: string,
        requestBody: {
            /**
             * Roles to assign to the user in this tenant
             */
            roles: Array<Role>;
        },
    ): CancelablePromise<User> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/superadmin-api/v1/tenants/{tenantid}/users/{userid}/membership',
            path: {
                'tenantid': tenantid,
                'userid': userid,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Bad request (e.g., user already a member)`,
                404: `User not found`,
            },
        });
    }
    /**
     * Remove a user from a specific tenant (delete membership only, not the user)
     *
     * @param tenantid Tenant ID
     * @param userid User ID
     * @returns void
     * @throws ApiError
     */
    public static removeUserFromTenantFromSuperAdmin(
        tenantid: string,
        userid: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/superadmin-api/v1/tenants/{tenantid}/users/{userid}/remove-from-tenant',
            path: {
                'tenantid': tenantid,
                'userid': userid,
            },
            errors: {
                403: `Forbidden - insufficient permissions`,
                404: `User or membership not found`,
            },
        });
    }
    /**
     * Act on user
     * @param userid ID of user to fetch
     * @param tenantid ID of tenant
     * @param requestBody Action to add to the store
     * @returns void
     * @throws ApiError
     */
    public static updateUserStatusFromSuperAdmin(
        userid: string,
        tenantid: string,
        requestBody: UserActionSchema,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/superadmin-api/v1/tenants/{tenantid}/users/{userid}/status',
            path: {
                'userid': userid,
                'tenantid': tenantid,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Reactivates a user membership for a specific tenant (sets status to active) - Super Admin
     * @param tenantid
     * @param userid
     * @returns void
     * @throws ApiError
     */
    public static reactivateUserFromSuperAdmin(
        tenantid: string,
        userid: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/superadmin-api/v1/tenants/{tenantid}/users/{userid}/reactivate',
            path: {
                'tenantid': tenantid,
                'userid': userid,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `User not found`,
                500: `Internal server error`,
            },
        });
    }
    /**
     * Permanently deletes a user from all tenants, the database, and the identity provider. SUPER_ADMIN only. This action is irreversible.
     * @param userid ID of user to permanently delete
     * @param tenantid ID of tenant context
     * @returns void
     * @throws ApiError
     */
    public static hardDeleteUserFromSuperAdmin(
        userid: string,
        tenantid: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/superadmin-api/v1/tenants/{tenantid}/users/{userid}/hard-delete',
            path: {
                'userid': userid,
                'tenantid': tenantid,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden — requires SUPER_ADMIN role or caller attempted to delete themselves`,
                404: `User not found`,
                409: `Conflict — user has active memberships in other tenants, deactivate those first`,
                500: `Internal server error`,
            },
        });
    }
    /**
     * Assign a role to a user based
     * @param userid ID of user to fetch
     * @param tenantid ID of tenant
     * @param role role to assign
     * @returns void
     * @throws ApiError
     */
    public static assignRoleFromSuperAdmin(
        userid: string,
        tenantid: string,
        role: Role,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/superadmin-api/v1/tenants/{tenantid}/users/{userid}/roles/{role}/assign',
            path: {
                'userid': userid,
                'tenantid': tenantid,
                'role': role,
            },
        });
    }
    /**
     * Unassign a role to a user based
     * @param userid ID of user to fetch
     * @param tenantid ID of tenant
     * @param role role to unassign
     * @returns void
     * @throws ApiError
     */
    public static unassignRoleFromSuperAdmin(
        userid: string,
        tenantid: string,
        role: Role,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/superadmin-api/v1/tenants/{tenantid}/users/{userid}/roles/{role}/unassign',
            path: {
                'userid': userid,
                'tenantid': tenantid,
                'role': role,
            },
        });
    }
    /**
     * Returns all users from the system that the user has access to
     *
     * @param tenantid ID of tenant
     * @param page page number
     * @param pageSize maximum number of results to return, 10 by default and 100 at most
     * @param sortBy field to sort by
     * @param order sort order
     * @param q starts with, 200 characters at most
     * @returns User user response
     * @throws ApiError
     */
    public static listUsersFromSuperAdmin(
        tenantid: string,
        page?: number,
        pageSize?: number,
        sortBy?: string,
        order?: 'asc' | 'desc',
        q?: string,
    ): CancelablePromise<Array<User>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/superadmin-api/v1/tenants/{tenantid}/users',
            path: {
                'tenantid': tenantid,
            },
            query: {
                'page': page,
                'pageSize': pageSize,
                'sortBy': sortBy,
                'order': order,
                'q': q,
            },
            errors: {
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
            },
        });
    }
    /**
     * Creates a new user in the store. Duplicates are not allowed
     * @param tenantid ID of tenant
     * @param requestBody User to add to the store
     * @returns User user response
     * @throws ApiError
     */
    public static addUserFromSuperAdmin(
        tenantid: string,
        requestBody: NewUser,
    ): CancelablePromise<User> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/superadmin-api/v1/tenants/{tenantid}/users',
            path: {
                'tenantid': tenantid,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
            },
        });
    }
    /**
     * Creates a new empty user in the store. Duplicates are not allowed
     * @returns User user response
     * @throws ApiError
     */
    public static createMeUser(): CancelablePromise<User> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/me',
        });
    }
    /**
     * Returns current user profile.
     *
     * @returns UserProfileSchema user response
     * @throws ApiError
     */
    public static getMeProfile(): CancelablePromise<UserProfileSchema> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/me/profile',
        });
    }
    /**
     * Updates a user in the store.
     * @param requestBody User to add to the store
     * @returns UserProfileSchema user response
     * @throws ApiError
     */
    public static updateMeProfile(
        requestBody: UserProfileSchema,
    ): CancelablePromise<UserProfileSchema> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/api/v1/me/profile',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
            },
        });
    }
    /**
     * Replaces the caller's profile picture. The bytes must be PNG, JPEG or WebP, at most 5 MB.
     * @param formData The picture
     * @returns User user response
     * @throws ApiError
     */
    public static uploadProfilePicture(
        formData: {
            file?: Blob;
        },
    ): CancelablePromise<User> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/me/profile/picture',
            formData: formData,
            mediaType: 'multipart/form-data',
            errors: {
                400: `No picture field, no tenant on the request, or the bytes are not a picture of an accepted type.`,
                413: `The picture exceeds 5 MB.`,
            },
        });
    }
    /**
     * Returns the current user's per-user feature licenses (seats) within their
     * tenant. An empty object means the user has no per-user restriction and
     * inherits the tenant entitlement.
     *
     * @returns TenantFeatureLicenses current user feature licenses response
     * @throws ApiError
     */
    public static getMyFeatureLicenses(): CancelablePromise<TenantFeatureLicenses> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/me/feature-licenses',
        });
    }
    /**
     * Request a password reset
     * @param userid ID of user to fetch
     * @param requestBody email
     * @returns any level response
     * @throws ApiError
     */
    public static resetPasswordRequestByAdmin(
        userid: string,
        requestBody: {
            /**
             * email
             */
            email: string;
        },
    ): CancelablePromise<any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/users/{userid}/password-reset-request',
            path: {
                'userid': userid,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Request a password reset
     * @param userid ID of user to fetch
     * @param tenantid ID of tenant
     * @param requestBody email
     * @returns any level response
     * @throws ApiError
     */
    public static resetPasswordRequestBySuperAdmin(
        userid: string,
        tenantid: string,
        requestBody: {
            /**
             * email
             */
            email: string;
        },
    ): CancelablePromise<any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/superadmin-api/v1/tenants/{tenantid}/users/{userid}/password-reset-request',
            path: {
                'userid': userid,
                'tenantid': tenantid,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Request a password reset
     * @param requestBody email
     * @returns any level response
     * @throws ApiError
     */
    public static resetPasswordRequest(
        requestBody: {
            /**
             * email
             */
            email: string;
            /**
             * The solved check against bots (GET /public-api/v1/auth/challenge).
             */
            proof?: string;
        },
    ): CancelablePromise<any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/public-api/v1/password-reset-request',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Invalid request; \`code\` is check_failed when the check against bots was not solved`,
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
                429: `Too many addresses from this network: {code: too_many_addresses, retryAfterMinutes}
                `,
            },
        });
    }
    /**
     * Returns a user profile picture. Supports ETag-based caching for improved performance.
     * @param userid ID of user to fetch
     * @param ifNoneMatch ETag value for cache validation
     * @returns binary Profile picture response
     * @throws ApiError
     */
    public static getProfilePicture(
        userid: string,
        ifNoneMatch?: string,
    ): CancelablePromise<Blob> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/public-api/v1/users/{userid}/profile/picture',
            path: {
                'userid': userid,
            },
            headers: {
                'If-None-Match': ifNoneMatch,
            },
            errors: {
                304: `Not Modified - cached version is still valid`,
                404: `Profile picture not found`,
            },
        });
    }
    /**
     * Returns current tenant.
     *
     * @returns PublicTenantSchema tenant response
     * @throws ApiError
     */
    public static getPublicTenant(): CancelablePromise<PublicTenantSchema> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/public-api/v1/tenant',
        });
    }
    /**
     * Creates a new user for the current tenant.
     * @param requestBody User to add to the store
     * @returns User user response
     * @throws ApiError
     */
    public static signup(
        requestBody: NewSignUp,
    ): CancelablePromise<User> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/public-api/v1/sign-up',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Invalid input`,
                403: `Sign up not allowed for this tenant`,
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
            },
        });
    }
    /**
     * Verify user's email address using verification token
     * @param requestBody Email verification token
     * @returns any Email verified successfully
     * @throws ApiError
     */
    public static verifyEmail(
        requestBody: {
            /**
             * Email verification token received via email
             */
            token: string;
        },
    ): CancelablePromise<{
        message?: string;
        email_verified?: boolean;
    }> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/public-api/v1/verify-email',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Invalid or expired token`,
                500: `Internal server error`,
            },
        });
    }
    /**
     * Resend email verification link to authenticated user
     * @returns any Verification email sent successfully
     * @throws ApiError
     */
    public static resendEmailVerification(): CancelablePromise<{
        message?: string;
    }> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/me/email-verification/resend',
            errors: {
                400: `Bad request - user already verified or invalid request`,
                401: `Unauthorized - user not authenticated`,
                429: `Too many requests - rate limit exceeded`,
                500: `Internal server error`,
            },
        });
    }
    /**
     * Get current user's email verification status
     * @returns any Email verification status retrieved successfully
     * @throws ApiError
     */
    public static getMyEmailVerificationStatus(): CancelablePromise<{
        email?: string;
        email_verified?: boolean;
        /**
         * Timestamp when last verification email was sent
         */
        verification_sent_at?: string;
    }> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/me/email-verification/status',
            errors: {
                401: `Unauthorized - user not authenticated`,
                500: `Internal server error`,
            },
        });
    }
    /**
     * Returns current tenant profile.
     *
     * @returns TenantProfile tenant response
     * @throws ApiError
     */
    public static getTenantProfile(): CancelablePromise<TenantProfile> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/tenant/profile',
        });
    }
    /**
     * Updates a tenant profile in the store.
     * @param requestBody Tenant profile to update to the store
     * @returns TenantProfile tenant response
     * @throws ApiError
     */
    public static updateTenantProfile(
        requestBody: TenantProfile,
    ): CancelablePromise<TenantProfile> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/api/v1/tenant/profile',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
            },
        });
    }
    /**
     * Replaces the tenant logo. The bytes must be WebP (RIFF....WEBP header) and at most 5 MB.
     * @param formData
     * @returns void
     * @throws ApiError
     */
    public static uploadTenantLogo(
        formData: TenantPictureUpload,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/tenant/pictures/logo',
            formData: formData,
            mediaType: 'multipart/form-data',
            errors: {
                400: `No picture field, no tenant on the request, or the bytes are not a picture of an accepted type.`,
                403: `Only a tenant administrator, a super admin or an acting reseller may change the tenant pictures.`,
                413: `The picture exceeds 5 MB.`,
            },
        });
    }
    /**
     * Serves the logo of the tenant named by the request host, with an ETag for revalidation.
     * @param ifNoneMatch ETag from an earlier response
     * @returns binary The stored WebP picture.
     * @throws ApiError
     */
    public static getTenantLogo(
        ifNoneMatch?: string,
    ): CancelablePromise<Blob> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/public-api/v1/tenant/pictures/logo',
            headers: {
                'If-None-Match': ifNoneMatch,
            },
            errors: {
                304: `The picture matches the If-None-Match validator; reuse the cached copy.`,
                404: `The tenant has no picture of this kind, or the request names no tenant.`,
            },
        });
    }
    /**
     * Replaces the tenant desktop background. The bytes must be WebP (RIFF....WEBP header) and at most 5 MB.
     * @param formData
     * @returns void
     * @throws ApiError
     */
    public static uploadTenantBackground(
        formData: TenantPictureUpload,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/tenant/pictures/background',
            formData: formData,
            mediaType: 'multipart/form-data',
            errors: {
                400: `No picture field, no tenant on the request, or the bytes are not a picture of an accepted type.`,
                403: `Only a tenant administrator, a super admin or an acting reseller may change the tenant pictures.`,
                413: `The picture exceeds 5 MB.`,
            },
        });
    }
    /**
     * Serves the desktop background of the tenant named by the request host, with an ETag for revalidation.
     * @param ifNoneMatch ETag from an earlier response
     * @returns binary The stored WebP picture.
     * @throws ApiError
     */
    public static getTenantBackground(
        ifNoneMatch?: string,
    ): CancelablePromise<Blob> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/public-api/v1/tenant/pictures/background',
            headers: {
                'If-None-Match': ifNoneMatch,
            },
            errors: {
                304: `The picture matches the If-None-Match validator; reuse the cached copy.`,
                404: `The tenant has no picture of this kind, or the request names no tenant.`,
            },
        });
    }
    /**
     * Replaces the tenant mobile background. The bytes must be WebP (RIFF....WEBP header) and at most 5 MB.
     * @param formData
     * @returns void
     * @throws ApiError
     */
    public static uploadTenantBackgroundMobile(
        formData: TenantPictureUpload,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/tenant/pictures/background-mobile',
            formData: formData,
            mediaType: 'multipart/form-data',
            errors: {
                400: `No picture field, no tenant on the request, or the bytes are not a picture of an accepted type.`,
                403: `Only a tenant administrator, a super admin or an acting reseller may change the tenant pictures.`,
                413: `The picture exceeds 5 MB.`,
            },
        });
    }
    /**
     * Serves the mobile background of the tenant named by the request host, with an ETag for revalidation.
     * @param ifNoneMatch ETag from an earlier response
     * @returns binary The stored WebP picture.
     * @throws ApiError
     */
    public static getTenantBackgroundMobile(
        ifNoneMatch?: string,
    ): CancelablePromise<Blob> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/public-api/v1/tenant/pictures/background-mobile',
            headers: {
                'If-None-Match': ifNoneMatch,
            },
            errors: {
                304: `The picture matches the If-None-Match validator; reuse the cached copy.`,
                404: `The tenant has no picture of this kind, or the request names no tenant.`,
            },
        });
    }
    /**
     * Returns all tenants belonging to the current user's reseller tenant, including the reseller itself.
     * The caller must be a CUSTOMER_ADMIN of a tenant that has the reseller flag set.
     *
     * @returns Tenant tenant response
     * @throws ApiError
     */
    public static listResellerTenants(): CancelablePromise<Array<Tenant>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/reseller/tenants',
        });
    }
    /**
     * Returns all tenants from the system that the user has access to
     *
     * @param page page number
     * @param pageSize maximum number of results to return
     * @param sortBy field to sort by; mail_server puts the organizations without their own server first
     * @param order sort order
     * @param q case-insensitive substring match on tenant name or subdomain
     * @param resellerId filter by reseller id
     * @param global When true, bypass the automatic reseller scoping that filters results
     * to the current reseller subdomain. Honored only for SUPER_ADMIN / ADMIN;
     * ignored otherwise.
     *
     * @returns Tenant tenant response
     * @throws ApiError
     */
    public static listTenants(
        page?: number,
        pageSize?: number,
        sortBy?: string,
        order?: 'asc' | 'desc',
        q?: string,
        resellerId?: string,
        global?: boolean,
    ): CancelablePromise<Array<Tenant>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/superadmin-api/v1/tenants',
            query: {
                'page': page,
                'pageSize': pageSize,
                'sortBy': sortBy,
                'order': order,
                'q': q,
                'reseller_id': resellerId,
                'global': global,
            },
        });
    }
    /**
     * Creates a new tenant in the store. Duplicates are allowed
     * @param requestBody Tenant to add to the store
     * @returns Tenant tenant response
     * @throws ApiError
     */
    public static addTenant(
        requestBody: NewTenant,
    ): CancelablePromise<Tenant> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/superadmin-api/v1/tenants',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
            },
        });
    }
    /**
     * Returns a tenant based on a single ID, if the user does not have access to the tenant
     * @param tenantid ID of tenant to fetch
     * @returns Tenant tenant response
     * @throws ApiError
     */
    public static getTenantById(
        tenantid: string,
    ): CancelablePromise<Tenant> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/superadmin-api/v1/tenants/{tenantid}',
            path: {
                'tenantid': tenantid,
            },
        });
    }
    /**
     * Updates a tenant in the store.
     * @param tenantid ID of tenant to fetch
     * @param requestBody Tenant to add to the store
     * @returns Tenant tenant response
     * @throws ApiError
     */
    public static updateTenant(
        tenantid: string,
        requestBody: Tenant,
    ): CancelablePromise<Tenant> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/superadmin-api/v1/tenants/{tenantid}',
            path: {
                'tenantid': tenantid,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
            },
        });
    }
    /**
     * deletes a single tenant based on the ID supplied
     * @param tenantid ID of tenant to delete
     * @returns void
     * @throws ApiError
     */
    public static deleteTenant(
        tenantid: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/superadmin-api/v1/tenants/{tenantid}',
            path: {
                'tenantid': tenantid,
            },
        });
    }
    /**
     * Returns tenant features.
     * @param tenantid ID of tenant to fetch
     * @returns TenantFeatures tenant response
     * @throws ApiError
     */
    public static getTenantFeatures(
        tenantid: string,
    ): CancelablePromise<TenantFeatures> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/superadmin-api/v1/tenant/{tenantid}/features',
            path: {
                'tenantid': tenantid,
            },
        });
    }
    /**
     * Updates a tenant in the store.
     * @param tenantid ID of tenant to fetch
     * @param requestBody Tenant to add to the store
     * @returns TenantFeatures tenant response
     * @throws ApiError
     */
    public static updateTenantFeatures(
        tenantid: string,
        requestBody: TenantFeatures,
    ): CancelablePromise<TenantFeatures> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/superadmin-api/v1/tenant/{tenantid}/features',
            path: {
                'tenantid': tenantid,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
            },
        });
    }
    /**
     * Returns feature licenses for a tenant.
     * @param tenantid ID of tenant to fetch
     * @returns TenantFeatureLicenses tenant feature licenses response
     * @throws ApiError
     */
    public static getTenantFeatureLicenses(
        tenantid: string,
    ): CancelablePromise<TenantFeatureLicenses> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/superadmin-api/v1/tenant/{tenantid}/feature-licenses',
            path: {
                'tenantid': tenantid,
            },
        });
    }
    /**
     * Updates feature licenses for a tenant. Only enabled features may have a license.
     * @param tenantid ID of tenant to update
     * @param requestBody Feature licenses to set
     * @returns void
     * @throws ApiError
     */
    public static updateTenantFeatureLicenses(
        tenantid: string,
        requestBody: TenantFeatureLicenses,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/superadmin-api/v1/tenant/{tenantid}/feature-licenses',
            path: {
                'tenantid': tenantid,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
            },
        });
    }
    /**
     * Returns all client applications the user has access to
     * @param page page number
     * @param pageSize maximum number of results to return
     * @param sortBy field to sort by
     * @param order sort order
     * @param q search query
     * @param includeInactive include inactive applications
     * @returns ClientApplication client applications response
     * @throws ApiError
     */
    public static listClientApplications(
        page?: number,
        pageSize?: number,
        sortBy?: string,
        order?: 'asc' | 'desc',
        q?: string,
        includeInactive?: boolean,
    ): CancelablePromise<Array<ClientApplication>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/admin-api/v1/client-applications',
            query: {
                'page': page,
                'pageSize': pageSize,
                'sortBy': sortBy,
                'order': order,
                'q': q,
                'includeInactive': includeInactive,
            },
        });
    }
    /**
     * Creates a new client application
     * @param requestBody Client application to create
     * @returns ClientApplication client application created
     * @throws ApiError
     */
    public static createClientApplication(
        requestBody: NewClientApplication,
    ): CancelablePromise<ClientApplication> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/admin-api/v1/client-applications',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
            },
        });
    }
    /**
     * Returns a client application by ID
     * @param id ID of client application to fetch
     * @returns ClientApplication client application response
     * @throws ApiError
     */
    public static getClientApplicationById(
        id: string,
    ): CancelablePromise<ClientApplication> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/admin-api/v1/client-applications/{id}',
            path: {
                'id': id,
            },
        });
    }
    /**
     * Updates a client application
     * @param id ID of client application to update
     * @param requestBody Client application to update
     * @returns ClientApplication client application updated
     * @throws ApiError
     */
    public static updateClientApplication(
        id: string,
        requestBody: NewClientApplication,
    ): CancelablePromise<ClientApplication> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/admin-api/v1/client-applications/{id}',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
            },
        });
    }
    /**
     * Deletes a client application
     * @param id ID of client application to delete
     * @returns void
     * @throws ApiError
     */
    public static deleteClientApplication(
        id: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/admin-api/v1/client-applications/{id}',
            path: {
                'id': id,
            },
        });
    }
    /**
     * Deactivates a client application
     * @param id ID of client application to deactivate
     * @returns void
     * @throws ApiError
     */
    public static deactivateClientApplication(
        id: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/admin-api/v1/client-applications/{id}/deactivate',
            path: {
                'id': id,
            },
        });
    }
    /**
     * Returns all API tokens for a client application
     * @param id ID of client application
     * @param page page number
     * @param pageSize maximum number of results to return
     * @param sortBy field to sort by
     * @param order sort order
     * @param includeRevoked include revoked tokens
     * @param includeExpired include expired tokens
     * @returns APIToken API tokens response
     * @throws ApiError
     */
    public static listApiTokens(
        id: string,
        page?: number,
        pageSize?: number,
        sortBy?: string,
        order?: 'asc' | 'desc',
        includeRevoked?: boolean,
        includeExpired?: boolean,
    ): CancelablePromise<Array<APIToken>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/admin-api/v1/client-applications/{id}/tokens',
            path: {
                'id': id,
            },
            query: {
                'page': page,
                'pageSize': pageSize,
                'sortBy': sortBy,
                'order': order,
                'includeRevoked': includeRevoked,
                'includeExpired': includeExpired,
            },
        });
    }
    /**
     * Creates a new API token for a client application
     * @param id ID of client application
     * @param requestBody API token to create
     * @returns APITokenCreated API token created
     * @throws ApiError
     */
    public static createApiToken(
        id: string,
        requestBody: NewAPIToken,
    ): CancelablePromise<APITokenCreated> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/admin-api/v1/client-applications/{id}/tokens',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
            },
        });
    }
    /**
     * Returns an API token by ID
     * @param id ID of client application
     * @param tokenId ID of API token
     * @returns APIToken API token response
     * @throws ApiError
     */
    public static getApiTokenById(
        id: string,
        tokenId: string,
    ): CancelablePromise<APIToken> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/admin-api/v1/client-applications/{id}/tokens/{tokenId}',
            path: {
                'id': id,
                'tokenId': tokenId,
            },
        });
    }
    /**
     * Deletes an API token
     * @param id ID of client application
     * @param tokenId ID of API token
     * @returns void
     * @throws ApiError
     */
    public static deleteApiToken(
        id: string,
        tokenId: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/admin-api/v1/client-applications/{id}/tokens/{tokenId}',
            path: {
                'id': id,
                'tokenId': tokenId,
            },
        });
    }
    /**
     * Revokes an API token
     * @param id ID of client application
     * @param tokenId ID of API token
     * @param requestBody Revocation details
     * @returns APIToken API token revoked
     * @throws ApiError
     */
    public static revokeApiToken(
        id: string,
        tokenId: string,
        requestBody?: APITokenRevoke,
    ): CancelablePromise<APIToken> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/admin-api/v1/client-applications/{id}/tokens/{tokenId}/revoke',
            path: {
                'id': id,
                'tokenId': tokenId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
            },
        });
    }
    /**
     * Returns audit logs for an API token
     * @param id ID of client application
     * @param tokenId ID of API token
     * @param page page number
     * @param pageSize maximum number of results to return
     * @returns APITokenAuditLog API token audit logs response
     * @throws ApiError
     */
    public static getApiTokenAuditLogs(
        id: string,
        tokenId: string,
        page?: number,
        pageSize?: number,
    ): CancelablePromise<Array<APITokenAuditLog>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/admin-api/v1/client-applications/{id}/tokens/{tokenId}/audit',
            path: {
                'id': id,
                'tokenId': tokenId,
            },
            query: {
                'page': page,
                'pageSize': pageSize,
            },
        });
    }
    /**
     * One thing's activity, or one scope's (a notebook, a board), newest first: who did what, through which door (office#199). The kind that owns the thing decides whether the caller may read it; otherwise 404, as for a thing that does not exist. Exactly one of target or scope.
     *
     * @param targetKind
     * @param targetId
     * @param scopeKind
     * @param scopeId
     * @param before the id of the last row of the previous page
     * @param limit at most 100
     * @returns ActivityEntry newest first
     * @throws ApiError
     */
    public static listActivity(
        targetKind?: string,
        targetId?: string,
        scopeKind?: string,
        scopeId?: string,
        before?: string,
        limit?: number,
    ): CancelablePromise<Array<ActivityEntry>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/activity',
            query: {
                'targetKind': targetKind,
                'targetId': targetId,
                'scopeKind': scopeKind,
                'scopeId': scopeId,
                'before': before,
                'limit': limit,
            },
            errors: {
                400: `neither or both of target and scope`,
                404: `the caller cannot read it, or its kind is unknown`,
            },
        });
    }
    /**
     * The host tenant's activity, every kind, newest first (office#199). Tenant administrators only.
     *
     * @param kind only things of this kind, e.g. "page"
     * @param action only this action, e.g. "page.moved"
     * @param actorId
     * @param from at or after
     * @param to before
     * @param before the id of the last row of the previous page
     * @param limit at most 100
     * @returns ActivityEntry newest first
     * @throws ApiError
     */
    public static listTenantActivity(
        kind?: string,
        action?: string,
        actorId?: string,
        from?: string,
        to?: string,
        before?: string,
        limit?: number,
    ): CancelablePromise<Array<ActivityEntry>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/admin-api/v1/activity',
            query: {
                'kind': kind,
                'action': action,
                'actorId': actorId,
                'from': from,
                'to': to,
                'before': before,
                'limit': limit,
            },
        });
    }
    /**
     * Lists when staff read another person's personal data. An ADMIN sees the host tenant's rows; a SUPER_ADMIN on a host with no tenant sees every tenant's.
     *
     * @param subjectUserId only reads of this person's data
     * @param actorUserId only reads made by this staff member
     * @param from accessed at or after
     * @param to accessed before
     * @param page page number
     * @param pageSize maximum number of results to return (at most 100)
     * @returns PersonalDataAccess personal-data access log, newest first
     * @throws ApiError
     */
    public static listPersonalDataAccess(
        subjectUserId?: string,
        actorUserId?: string,
        from?: string,
        to?: string,
        page?: number,
        pageSize?: number,
    ): CancelablePromise<Array<PersonalDataAccess>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/admin-api/v1/personal-data-access',
            query: {
                'subjectUserId': subjectUserId,
                'actorUserId': actorUserId,
                'from': from,
                'to': to,
                'page': page,
                'pageSize': pageSize,
            },
        });
    }
    /**
     * Lists the accounts a deletion is ahead of: a closure their holder asked for, or an inactivity warning that will become one unless they sign in. Soonest first. An ADMIN sees the host tenant's members; a SUPER_ADMIN on a host with no tenant sees every tenant's.
     *
     * @param page page number
     * @param pageSize maximum number of results to return (at most 100)
     * @returns PendingDeletion accounts pending deletion, soonest first
     * @throws ApiError
     */
    public static listPendingDeletions(
        page?: number,
        pageSize?: number,
    ): CancelablePromise<Array<PendingDeletion>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/admin-api/v1/pending-deletions',
            query: {
                'page': page,
                'pageSize': pageSize,
            },
        });
    }
    /**
     * The agent users of the organization, oldest first.
     * @returns AgentUser agent users
     * @throws ApiError
     */
    public static listAgentUsers(): CancelablePromise<Array<AgentUser>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/users/agents',
            errors: {
                403: `the caller does not administer this organization`,
            },
        });
    }
    /**
     * Adds an agent user: an active member with the role USER, without email, sign-in, invitation or seat. At most 50 per organization.
     *
     * @param requestBody
     * @returns AgentUser the agent user
     * @throws ApiError
     */
    public static createAgentUser(
        requestBody: NewAgentUser,
    ): CancelablePromise<AgentUser> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/users/agents',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `no name, or no organization on this host`,
                403: `the caller does not administer this organization`,
                422: `the name is too long, or the organization has its 50 agent users`,
            },
        });
    }
    /**
     * Ends the agent user and revokes its keys. What it did keeps its name.
     * @param id
     * @returns void
     * @throws ApiError
     */
    public static deleteAgentUser(
        id: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/api/v1/users/agents/{id}',
            path: {
                'id': id,
            },
            errors: {
                403: `the caller does not administer this organization`,
                404: `no such agent user in this organization`,
            },
        });
    }
    /**
     * Replaces the agent user's profile picture. The bytes must be PNG, JPEG or WebP, at most 5 MB.
     * @param id
     * @param formData The picture
     * @returns any stored; GetProfilePicture serves it
     * @throws ApiError
     */
    public static uploadAgentUserPicture(
        id: string,
        formData: {
            file?: Blob;
        },
    ): CancelablePromise<any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/users/agents/{id}/picture',
            path: {
                'id': id,
            },
            formData: formData,
            mediaType: 'multipart/form-data',
            errors: {
                400: `No picture field, no tenant on the request, or the bytes are not a picture of an accepted type.`,
                403: `the caller does not administer this organization`,
                404: `no such agent user in this organization`,
                413: `The picture exceeds 5 MB.`,
            },
        });
    }
    /**
     * Removes the agent user's profile picture, if it has one.
     * @param id
     * @returns void
     * @throws ApiError
     */
    public static deleteAgentUserPicture(
        id: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/api/v1/users/agents/{id}/picture',
            path: {
                'id': id,
            },
            errors: {
                403: `the caller does not administer this organization`,
                404: `no such agent user in this organization`,
            },
        });
    }
    /**
     * Lists what the host tenant's email sends did, one row per recipient, newest first (ADR 090 §5). Addresses are masked; an exact address can be searched but never listed. Tenant administrators only.
     *
     * @param status
     * @param kind only sends of this kind, e.g. "agent.send_email"
     * @param from sent at or after
     * @param to sent before
     * @param address only sends to exactly this address (matched by its keyed hash)
     * @param account only sends by this account, "system" for the platform's, else a connection's id
     * @param page page number
     * @param pageSize maximum number of results to return (at most 100)
     * @returns EmailDelivery email deliveries, newest first
     * @throws ApiError
     */
    public static listEmailDeliveries(
        status?: EmailDeliveryStatus,
        kind?: string,
        from?: string,
        to?: string,
        address?: string,
        account?: string,
        page?: number,
        pageSize?: number,
    ): CancelablePromise<Array<EmailDelivery>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/admin-api/v1/email-deliveries',
            query: {
                'status': status,
                'kind': kind,
                'from': from,
                'to': to,
                'address': address,
                'account': account,
                'page': page,
                'pageSize': pageSize,
            },
        });
    }
    /**
     * Erases every delivery row for one exact address in the host tenant — how a tenant administrator answers an erasure request from someone who is not a member (ADR 090 §4). Tenant administrators only.
     *
     * @param address the exact address whose rows go
     * @returns void
     * @throws ApiError
     */
    public static eraseEmailDeliveries(
        address: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/admin-api/v1/email-deliveries',
            query: {
                'address': address,
            },
        });
    }
    /**
     * The address this email was for bounced, and may be written to again. Another hard bounce stops it again. A spam report cannot be lifted: 409.
     *
     * @param id
     * @returns void
     * @throws ApiError
     */
    public static writeAgainToEmailAddress(
        id: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/admin-api/v1/email-deliveries/{id}/write-again',
            path: {
                'id': id,
            },
            errors: {
                404: `no such email in this organization`,
                409: `the address did not bounce`,
            },
        });
    }
    /**
     * Counts every tenant's email sends by kind and status over a window (ADR 090 §5). No rows, no addresses, no tenant ids. SUPER_ADMIN only.
     *
     * @param from sent at or after (default 7 days ago)
     * @param to sent before (default now)
     * @returns EmailDeliveryCount counts by kind and status
     * @throws ApiError
     */
    public static summarizeEmailDeliveries(
        from?: string,
        to?: string,
    ): CancelablePromise<Array<EmailDeliveryCount>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/superadmin-api/v1/email-deliveries/summary',
            query: {
                'from': from,
                'to': to,
            },
        });
    }
    /**
     * The account the organization's email leaves by. CUSTOMER_ADMIN and above.
     *
     * @returns OrganizationEmail the settings
     * @throws ApiError
     */
    public static getOrganizationEmail(): CancelablePromise<OrganizationEmail> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/organization-email',
        });
    }
    /**
     * Tests an account by sending a code to the caller's own address. It is used only once the code is typed; what was used until then stays in use. With replyTo alone, changes nothing else.
     *
     * @param requestBody
     * @returns OrganizationEmail the settings, with the account waiting for its code
     * @throws ApiError
     */
    public static updateOrganizationEmail(
        requestBody: OrganizationEmailUpdate,
    ): CancelablePromise<OrganizationEmail> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/api/v1/organization-email',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `the test did not leave; nothing was stored`,
                429: `too many tests this hour`,
            },
        });
    }
    /**
     * Goes back to the platform's sender.
     * @returns void
     * @throws ApiError
     */
    public static deleteOrganizationEmail(): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/api/v1/organization-email',
        });
    }
    /**
     * Uses the account waiting for its code. Five wrong codes, or an hour, and another test is needed. CUSTOMER_ADMIN and above.
     *
     * @param requestBody
     * @returns OrganizationEmail the settings, with the account in use
     * @throws ApiError
     */
    public static confirmOrganizationEmail(
        requestBody: {
            code: string;
        },
    ): CancelablePromise<OrganizationEmail> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/organization-email/confirm',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `the code is wrong, or no longer valid`,
            },
        });
    }
    /**
     * For the banner on every admin page: whether the platform requires the organization's own mail server and it has none, and what was not sent since its settings last changed (office#524). CUSTOMER_ADMIN and above.
     *
     * @returns any the status
     * @throws ApiError
     */
    public static getOrganizationEmailStatus(): CancelablePromise<{
        serverMissing: boolean;
        notSent: number;
        /**
         * the first email not sent
         */
        since?: string;
    }> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/organization-email/status',
        });
    }
    /**
     * Whether an email of that kind would leave for this organization now: false when the platform requires the organization's own mail server and it has none (office#522). Any member, so that a page can say so where a person sends.
     *
     * @param kind the email's kind, such as office.meeting_invitation
     * @returns any whether it would leave
     * @throws ApiError
     */
    public static canSendOrganizationEmail(
        kind: string,
    ): CancelablePromise<{
        canSend: boolean;
    }> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/organization-email/can-send',
            query: {
                'kind': kind,
            },
        });
    }
    /**
     * The platform's sender over the last 7 days: what left, what came back by kind and by organization, and whether it is stopped. SUPER_ADMIN only.
     *
     * @returns MailSender the sender
     * @throws ApiError
     */
    public static getMailSender(): CancelablePromise<MailSender> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/superadmin-api/v1/mail-sender',
        });
    }
    /**
     * Stops email to addresses nobody confirmed (sign-up, invitations, guests), or opens it again, which starts the count from now. SUPER_ADMIN only.
     *
     * @param requestBody
     * @returns MailSender the sender
     * @throws ApiError
     */
    public static updateMailSender(
        requestBody: {
            stopped: boolean;
        },
    ): CancelablePromise<MailSender> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/superadmin-api/v1/mail-sender',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Where the email provider reports bounces and spam complaints (Brevo's transactional webhook, one event or a list). Events about other emails are ignored. 404 unless the secret is MAIL_EVENTS_SECRET.
     *
     * @param secret
     * @param requestBody
     * @returns void
     * @throws ApiError
     */
    public static receiveMailEvents(
        secret: string,
        requestBody: any,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/public-api/v1/mail-events/{secret}',
            path: {
                'secret': secret,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                404: `unknown address`,
            },
        });
    }
    /**
     * Export a member's data on their behalf
     * The same document as GET /api/v1/users/me/export, for a member of the tenant. The tenant is the request's host, like every /admin-api call. Recorded in the personal-data access log as `core.user_export`. Never oneself (use /users/me/export) and never somebody who outranks the caller.
     *
     * @param userid
     * @returns UserDataExport Export document
     * @throws ApiError
     */
    public static exportMemberData(
        userid: string,
    ): CancelablePromise<UserDataExport> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/admin-api/v1/users/{userid}/export',
            path: {
                'userid': userid,
            },
            errors: {
                403: `The caller acted on themselves, or on somebody who outranks them`,
                404: `The user is not an active member of this tenant`,
                409: `Refused: \`member_of_other_tenants\` when a tenant ADMIN (not a SUPER_ADMIN) acts on somebody who also belongs to another active organization — their data there is not this tenant's to export or close.
                `,
            },
        });
    }
    /**
     * What removing a member from the organization would cost them
     * The member's leave preview for this tenant, exactly as they would see it at GET /api/v1/users/me/leave-preview. The tenant is the request's host, like every /admin-api call.
     *
     * @param userid
     * @returns LeaveTenantPreview Leave preview
     * @throws ApiError
     */
    public static getMemberLeavePreview(
        userid: string,
    ): CancelablePromise<LeaveTenantPreview> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/admin-api/v1/users/{userid}/leave-preview',
            path: {
                'userid': userid,
            },
            errors: {
                403: `The caller acted on themselves, or on somebody who outranks them`,
                404: `The user is not an active member of this tenant`,
            },
        });
    }
    /**
     * Remove a member from the organization through the leave lifecycle
     * Leave, performed for the member: their decisions applied, the claim removed, the membership set inactive, their tenant data purged after the dormancy window. Concerns this tenant only, so it is offered even when the member belongs to other organizations. The tenant is the request's host, like every /admin-api call.
     *
     * @param userid
     * @param requestBody
     * @returns void
     * @throws ApiError
     */
    public static leaveTenantForMember(
        userid: string,
        requestBody?: LeaveTenantRequest,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/admin-api/v1/users/{userid}/leave',
            path: {
                'userid': userid,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                403: `The caller acted on themselves, or on somebody who outranks them`,
                404: `The user is not an active member of this tenant`,
                409: `An impact of severity \`decision\` is unresolved`,
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
            },
        });
    }
    /**
     * Close a member's account on their behalf
     * Schedules the deletion of the member's whole account after the usual grace period, with the reason "closed by an administrator". Nothing is destroyed now: the member is emailed the date and can keep the account from their Organizations page. The tenant is the request's host, like every /admin-api call.
     *
     * @param userid
     * @param requestBody
     * @returns AccountDeletion Deletion scheduled
     * @throws ApiError
     */
    public static scheduleMemberAccountDeletion(
        userid: string,
        requestBody?: MemberAccountDeletionRequest,
    ): CancelablePromise<AccountDeletion> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/admin-api/v1/users/{userid}/deletion',
            path: {
                'userid': userid,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                403: `The caller acted on themselves, or on somebody who outranks them`,
                404: `The user is not an active member of this tenant`,
                409: `Refused: \`member_of_other_tenants\` when a tenant ADMIN (not a SUPER_ADMIN) acts on somebody who also belongs to another active organization; \`deletion_already_scheduled\` when a closure is already pending.
                `,
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
            },
        });
    }
    /**
     * Erase a removed member's data in this organization
     * Erases now what this organization holds about a member who was already removed from it: every module's tenant-scoped data (the same erasure the dormancy sweep runs once the return window has passed), then the membership row itself. Nothing outside this organization is touched; erasing the person from the platform is closing the account. Irreversible: the member can no longer be reactivated with their history. The tenant is the request's host, like every /admin-api call.
     *
     * @param userid
     * @returns void
     * @throws ApiError
     */
    public static eraseRemovedMember(
        userid: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/admin-api/v1/users/{userid}/erasure',
            path: {
                'userid': userid,
            },
            errors: {
                403: `The caller acted on themselves, or on somebody who outranks them`,
                404: `The user has no membership in this tenant`,
                409: `Refused with \`member_still_active\` (or \`pending\`): only a removed member is erased. Remove them first, which also asks about what they own.
                `,
            },
        });
    }
    /**
     * Reset the second factor of a member who lost theirs
     * Removes every second factor of the member, recovery codes included, signs them out everywhere and tells them by email. The caller gives their own second factor first (403 session_aal2_required). The tenant is the request's host.
     *
     * @param userid
     * @returns void
     * @throws ApiError
     */
    public static resetMemberSecondFactor(
        userid: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/admin-api/v1/users/{userid}/second-factor-reset',
            path: {
                'userid': userid,
            },
            errors: {
                403: `The caller acted on themselves, on somebody who outranks them, or without their own second factor`,
                404: `The user is not an active member of this tenant`,
                409: `Refused with \`member_of_other_tenants\`; a super admin can do it`,
            },
        });
    }
    /**
     * Export a member's data on their behalf
     * The same document as GET /api/v1/users/me/export, for a member of the tenant. The tenant is the one named in the path. Recorded in the personal-data access log as `core.user_export`. Never oneself (use /users/me/export) and never somebody who outranks the caller.
     *
     * @param tenantid
     * @param userid
     * @returns UserDataExport Export document
     * @throws ApiError
     */
    public static exportMemberDataFromSuperAdmin(
        tenantid: string,
        userid: string,
    ): CancelablePromise<UserDataExport> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/superadmin-api/v1/tenants/{tenantid}/users/{userid}/export',
            path: {
                'tenantid': tenantid,
                'userid': userid,
            },
            errors: {
                403: `The caller acted on themselves, or on somebody who outranks them`,
                404: `The user is not an active member of this tenant`,
                409: `Refused: \`member_of_other_tenants\` when a tenant ADMIN (not a SUPER_ADMIN) acts on somebody who also belongs to another active organization — their data there is not this tenant's to export or close.
                `,
            },
        });
    }
    /**
     * What removing a member from the organization would cost them
     * The member's leave preview for this tenant, exactly as they would see it at GET /api/v1/users/me/leave-preview. The tenant is the one named in the path.
     *
     * @param tenantid
     * @param userid
     * @returns LeaveTenantPreview Leave preview
     * @throws ApiError
     */
    public static getMemberLeavePreviewFromSuperAdmin(
        tenantid: string,
        userid: string,
    ): CancelablePromise<LeaveTenantPreview> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/superadmin-api/v1/tenants/{tenantid}/users/{userid}/leave-preview',
            path: {
                'tenantid': tenantid,
                'userid': userid,
            },
            errors: {
                403: `The caller acted on themselves, or on somebody who outranks them`,
                404: `The user is not an active member of this tenant`,
            },
        });
    }
    /**
     * Remove a member from the organization through the leave lifecycle
     * Leave, performed for the member: their decisions applied, the claim removed, the membership set inactive, their tenant data purged after the dormancy window. Concerns this tenant only, so it is offered even when the member belongs to other organizations. The tenant is the one named in the path.
     *
     * @param tenantid
     * @param userid
     * @param requestBody
     * @returns void
     * @throws ApiError
     */
    public static leaveTenantForMemberFromSuperAdmin(
        tenantid: string,
        userid: string,
        requestBody?: LeaveTenantRequest,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/superadmin-api/v1/tenants/{tenantid}/users/{userid}/leave',
            path: {
                'tenantid': tenantid,
                'userid': userid,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                403: `The caller acted on themselves, or on somebody who outranks them`,
                404: `The user is not an active member of this tenant`,
                409: `An impact of severity \`decision\` is unresolved`,
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
            },
        });
    }
    /**
     * Close a member's account on their behalf
     * Schedules the deletion of the member's whole account after the usual grace period, with the reason "closed by an administrator". Nothing is destroyed now: the member is emailed the date and can keep the account from their Organizations page. The tenant is the one named in the path.
     *
     * @param tenantid
     * @param userid
     * @param requestBody
     * @returns AccountDeletion Deletion scheduled
     * @throws ApiError
     */
    public static scheduleMemberAccountDeletionFromSuperAdmin(
        tenantid: string,
        userid: string,
        requestBody?: MemberAccountDeletionRequest,
    ): CancelablePromise<AccountDeletion> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/superadmin-api/v1/tenants/{tenantid}/users/{userid}/deletion',
            path: {
                'tenantid': tenantid,
                'userid': userid,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                403: `The caller acted on themselves, or on somebody who outranks them`,
                404: `The user is not an active member of this tenant`,
                409: `Refused: \`member_of_other_tenants\` when a tenant ADMIN (not a SUPER_ADMIN) acts on somebody who also belongs to another active organization; \`deletion_already_scheduled\` when a closure is already pending.
                `,
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
            },
        });
    }
    /**
     * Erase a removed member's data in this organization
     * Erases now what this organization holds about a member who was already removed from it: every module's tenant-scoped data (the same erasure the dormancy sweep runs once the return window has passed), then the membership row itself. Nothing outside this organization is touched; erasing the person from the platform is closing the account. Irreversible: the member can no longer be reactivated with their history. The tenant is the one named in the path.
     *
     * @param tenantid
     * @param userid
     * @returns void
     * @throws ApiError
     */
    public static eraseRemovedMemberFromSuperAdmin(
        tenantid: string,
        userid: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/superadmin-api/v1/tenants/{tenantid}/users/{userid}/erasure',
            path: {
                'tenantid': tenantid,
                'userid': userid,
            },
            errors: {
                403: `The caller acted on themselves, or on somebody who outranks them`,
                404: `The user has no membership in this tenant`,
                409: `Refused with \`member_still_active\` (or \`pending\`): only a removed member is erased. Remove them first, which also asks about what they own.
                `,
            },
        });
    }
    /**
     * Reset the second factor of a member who lost theirs
     * Removes every second factor of the member, recovery codes included, signs them out everywhere and tells them by email. The caller gives their own second factor first (403 session_aal2_required). The tenant is the one named in the path.
     *
     * @param tenantid
     * @param userid
     * @returns void
     * @throws ApiError
     */
    public static resetMemberSecondFactorFromSuperAdmin(
        tenantid: string,
        userid: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/superadmin-api/v1/tenants/{tenantid}/users/{userid}/second-factor-reset',
            path: {
                'tenantid': tenantid,
                'userid': userid,
            },
            errors: {
                403: `The caller acted on themselves, on somebody who outranks them, or without their own second factor`,
                404: `The user is not an active member of this tenant`,
                409: `Refused with \`member_of_other_tenants\`; a super admin can do it`,
            },
        });
    }
    /**
     * Returns a list of translations
     * @param page
     * @param pageSize
     * @param sortBy
     * @param order
     * @param q
     * @param lang
     * @param type
     * @param key
     * @returns Translation A list of translations
     * @throws ApiError
     */
    public static listTranslations(
        page: number = 1,
        pageSize: number = 10,
        sortBy: string = 'name',
        order: 'asc' | 'desc' = 'asc',
        q?: string,
        lang: 'en' | 'fr' = 'en',
        type?: string,
        key?: string,
    ): CancelablePromise<Array<Translation>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/translations',
            query: {
                'page': page,
                'page_size': pageSize,
                'sort_by': sortBy,
                'order': order,
                'q': q,
                'lang': lang,
                'type': type,
                'key': key,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
            },
        });
    }
    /**
     * Creates a new translation
     * @param requestBody
     * @returns Translation Translation created
     * @throws ApiError
     */
    public static createTranslation(
        requestBody: NewTranslation,
    ): CancelablePromise<Translation> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/translations',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Invalid input`,
                401: `Unauthorized`,
                403: `Forbidden`,
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
            },
        });
    }
    /**
     * Returns a translation
     * @param entityType
     * @param entityId
     * @param field
     * @param language
     * @returns Translation Translation found
     * @throws ApiError
     */
    public static getTranslation(
        entityType: string,
        entityId: string,
        field: string,
        language: 'en' | 'fr',
    ): CancelablePromise<Translation> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/translations/search',
            query: {
                'entityType': entityType,
                'entityId': entityId,
                'field': field,
                'language': language,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Translation not found`,
            },
        });
    }
    /**
     * Returns a translation by ID
     * @param id
     * @param lang
     * @returns Translation Translation found
     * @throws ApiError
     */
    public static getTranslationById(
        id: string,
        lang: 'en' | 'fr' = 'en',
    ): CancelablePromise<Translation> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/translations/{id}',
            path: {
                'id': id,
            },
            query: {
                'lang': lang,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Translation not found`,
            },
        });
    }
    /**
     * Updates a translation
     * @param id
     * @param requestBody
     * @returns Translation Translation updated
     * @throws ApiError
     */
    public static updateTranslation(
        id: string,
        requestBody: NewTranslation,
    ): CancelablePromise<Translation> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/api/v1/translations/{id}',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Invalid input`,
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Translation not found`,
                422: `A text or a list is over its limit, or a text holds a hidden character or breaks its rule. Nothing was saved.`,
            },
        });
    }
    /**
     * Deletes a translation
     * @param id
     * @returns void
     * @throws ApiError
     */
    public static deleteTranslation(
        id: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/api/v1/translations/{id}',
            path: {
                'id': id,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Translation not found`,
            },
        });
    }
}
