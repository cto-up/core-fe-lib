/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type InputRefusal = {
    /**
     * text_too_long, too_many_items, invalid_text, invalid_format or request_too_large
     */
    code: string;
    message: string;
    field?: string;
    /**
     * What was sent, in characters or items.
     */
    size?: number;
    /**
     * In characters or items; in bytes for request_too_large.
     */
    limit?: number;
};

