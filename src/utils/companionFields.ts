import type { PdfField } from "../types/PdfField";

const authorizationKey = "companion_authorization";

export function getVisibleFields(fields: PdfField[], values: Record<string, string>) {
    const hasAuthorization = fields.some((field) => field.key === authorizationKey);
    return fields.filter((field) =>
        !field.key.startsWith("companion_") ||
        field.key === authorizationKey ||
        !hasAuthorization ||
        values[authorizationKey] === "authorized",
    );
}

export function retainCompanionValues(values: Record<string, string>, fields: PdfField[]) {
    const keys = new Set(fields.map((field) => field.key));
    const nextValues = { ...values };
    for (const key of Object.keys(nextValues)) {
        if (!key.startsWith("companion_")) continue;
        if (!keys.has(key) || (
            key !== authorizationKey && keys.has(authorizationKey) &&
            nextValues[authorizationKey] !== "authorized"
        )) {
            delete nextValues[key];
        }
    }
    return nextValues;
}
