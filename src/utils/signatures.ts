import type { PdfField } from "../types/PdfField";
import type { GeneratedDocuments } from "../types/GeneratedDocuments";

const backendManagedSignatureKeys = new Set(["doctor_signature"]);
const collectedSignatureKeys = new Set([
    "patient_signature", "guardian_signature", "witness_1_signature", "witness_2_signature",
]);

export function getRequiredSignatureKeys(fields: PdfField[]): string[] {
    return [...new Set(fields.filter((field) =>
        !backendManagedSignatureKeys.has(field.key) &&
        (field.type === "SIGNATURE" || collectedSignatureKeys.has(field.key)),
    ).map((field) => field.key))];
}

type GenerationInput = {
    templates: string[];
    fields: PdfField[];
    values: Record<string, string>;
    signatures: Record<string, string>;
    doctorId: string | null;
};

type CreateGeneration = (
    templates: string[],
    values: Record<string, string>,
    signatures: Record<string, string>,
    doctorId: string | null,
) => Promise<GeneratedDocuments>;

export async function generateAppointmentDocuments(input: GenerationInput, createGeneration: CreateGeneration) {
    if (!input.templates.length || !input.fields.length) {
        throw new Error("Nenhum dado de atendimento foi encontrado.");
    }
    if (getRequiredSignatureKeys(input.fields).some((key) => !input.signatures[key])) {
        throw new Error("Existem assinaturas pendentes.");
    }
    const generated = await createGeneration(
        input.templates,
        input.values,
        filterSignaturesForFields(input.signatures, input.fields),
        input.doctorId,
    );
    if (!generated?.generationId || !generated.documents?.length) {
        throw new Error("Nenhum documento gerado foi encontrado.");
    }
    return generated;
}

export function filterSignaturesForFields(
    signatures: Record<string, string>,
    fields: PdfField[],
) {
    const fieldKeys = new Set(fields.map((field) => field.key));

    return Object.fromEntries(
        Object.entries(signatures).filter(
            ([signatureKey]) =>
                fieldKeys.has(signatureKey) &&
                !backendManagedSignatureKeys.has(signatureKey),
        ),
    );
}
