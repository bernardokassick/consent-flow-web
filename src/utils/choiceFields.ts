import type { PdfField } from "../types/PdfField";

export function getChoiceFields(field: PdfField, fields: PdfField[]): PdfField[] {
    const candidates = field.group
        ? fields.filter((candidate) => candidate.group === field.group)
        : [field];
    return [...new Map(candidates
        .filter((candidate) => candidate.type === "SINGLE_CHOICE")
        .map((candidate) => [candidate.key, candidate])).values()];
}

export function selectChoiceValue(
    fields: PdfField[],
    values: Record<string, string>,
    key: string,
    value: string,
): Record<string, string> {
    const field = fields.find((candidate) => candidate.key === key);
    if (!field || (field.options?.length && !field.options.includes(value))) {
        return values;
    }

    const nextValues = { ...values };
    if (field.group) {
        for (const member of getChoiceFields(field, fields)) {
            delete nextValues[member.key];
        }
    }
    nextValues[key] = value;
    return nextValues;
}

const choiceGroupLabels: Record<string, string | undefined> = {
    anamnese_care_setting: "Tipo de atendimento",
    anamnese_allergy: "Possui alergias?",
};

export function getChoiceGroupLabel(field: PdfField): string | undefined {
    return field.group ? choiceGroupLabels[field.group] : undefined;
}
