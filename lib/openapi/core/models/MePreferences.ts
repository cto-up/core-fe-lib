/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * The user's theme and interface language, on every device. An omitted field is left as stored.
 */
export type MePreferences = {
    theme?: MePreferences.theme;
    /**
     * A language tag, e.g. fr or en-US; at most 10 characters
     */
    locale?: string;
};
export namespace MePreferences {
    export enum theme {
        LIGHT = 'light',
        DARK = 'dark',
        SYSTEM = 'system',
    }
}

