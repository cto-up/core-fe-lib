/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type UserProfileSchema = {
    name: string;
    title?: string;
    about?: string;
    /**
     * empty, or an address that starts with https://
     */
    pictureURL?: string;
    /**
     * empty, or an address that starts with https://
     */
    backgroundPictureURL?: string;
    socialMedias?: Array<string>;
    interests?: Array<string>;
    skills?: Array<string>;
    phoneNumber?: string;
    function?: string;
    company?: string;
    /**
     * IANA time zone name; set through /api/v1/me/time-zone, ignored by profile saves
     */
    readonly timeZone?: string;
    /**
     * Whether the browser's zone replaces timeZone; absent means automatic
     */
    readonly timeZoneAutomatic?: boolean;
    /**
     * Set through /api/v1/me/preferences, ignored by profile saves
     */
    readonly theme?: UserProfileSchema.theme;
    /**
     * Interface language tag; set through /api/v1/me/preferences, ignored by profile saves
     */
    readonly locale?: string;
    /**
     * Whether the current tenant is a reseller (read-only, derived from auth claims)
     */
    is_reseller?: boolean;
    /**
     * Whether the current tenant is a reseller of a the tenant (read-only, derived from auth claims)
     */
    is_acting_reseller?: boolean;
};
export namespace UserProfileSchema {
    /**
     * Set through /api/v1/me/preferences, ignored by profile saves
     */
    export enum theme {
        LIGHT = 'light',
        DARK = 'dark',
        SYSTEM = 'system',
    }
}

