/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { NewTenant } from './NewTenant';
export type Tenant = (NewTenant & {
    id: string;
    tenant_id: string;
    /**
     * The address the organization's email leaves from by its own server; absent for none. In the super-admin list only (office#524).
     *
     */
    mailFrom?: string;
});

