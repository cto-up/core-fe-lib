/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type InputRefusal = {
    /**
     * text_too_long, too_many_items, too_large, invalid_text, invalid_format or request_too_large
     */
    code: string;
    message: string;
    field?: string;
    /**
     * What was sent, in characters or items, or a number of days for too_large.
     */
    size?: number;
    /**
     * In the unit of size; in bytes for request_too_large.
     */
    limit?: number;
};

