import type { PdfField } from "../types/PdfField";

const yesKeys = ["anamnese_allergy_yes", "anamnese_alergy_yes"];
const noKeys = ["anamnese_allergy_no", "anamnese_alergy_no"];
const allergyKeys = [...noKeys, ...yesKeys, "anamnese_allergies"];

export function isAllergyChoice(field: PdfField): boolean {
    return field.group === "anamnese_allergy" || [...yesKeys, ...noKeys].includes(field.key);
}

export function isAllergyDescriptionEnabled(fields: PdfField[], values: Record<string, string>): boolean {
    return fields.some((field) => {
        const value = values[field.key];
        return yesKeys.includes(field.key) && field.type === "SINGLE_CHOICE" &&
            Boolean(value && field.options?.includes(value));
    });
}

export function retainAllergyValues(values: Record<string, string>, fields: PdfField[]) {
    const nextValues = { ...values };
    for (const key of allergyKeys) {
        if (!fields.some((field) => field.key === key)) delete nextValues[key];
    }
    if (!isAllergyDescriptionEnabled(fields, nextValues)) delete nextValues.anamnese_allergies;
    return nextValues;
}

export function getAnamneseFields(fields: PdfField[]): PdfField[] {
    const anamnese = fields.filter((field) => field.key.startsWith("anamnese_"));
    const careSetting = anamnese.filter((field) => field.group === "anamnese_care_setting");
    const allergies = anamnese.filter(isAllergyChoice).sort((first, second) =>
        Number(yesKeys.includes(first.key)) - Number(yesKeys.includes(second.key)),
    );
    const description = anamnese.filter((field) => field.key === "anamnese_allergies");
    const others = anamnese.filter((field) =>
        !careSetting.includes(field) && !allergies.includes(field) && !description.includes(field),
    );
    return [...others, ...careSetting, ...allergies, ...description];
}
