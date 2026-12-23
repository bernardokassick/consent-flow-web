import type { PdfTemplate } from "../types/PdfTemplate";

function normalizeSearch(value: string): string {
    return value
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
        .toLowerCase()
        .replace(/[_\s]+/g, " ")
        .trim();
}

export function filterTemplates(templates: PdfTemplate[], query: string): PdfTemplate[] {
    const search = normalizeSearch(query);

    return templates.filter((template) =>
        [template.name, template.id].some((value) =>
            normalizeSearch(value).includes(search),
        ),
    );
}
