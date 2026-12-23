export function formatMoney(value: string): string {
    const digits = value.replace(/\D/g, "");

    if (!digits) {
        return "";
    }

    // Work with digit strings so even large amounts retain exact cents.
    const cents = digits.replace(/^0+/, "").padStart(3, "0");
    const integerPart = cents.slice(0, -2).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

    return `R$ ${integerPart},${cents.slice(-2)}`;
}

export function formatCpf(value: string): string {
    const digits = value.replace(/\D/g, "").slice(0, 11);

    if (digits.length <= 3) {
        return digits;
    }

    if (digits.length <= 6) {
        return `${digits.slice(0, 3)}.${digits.slice(3)}`;
    }

    if (digits.length <= 9) {
        return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
    }

    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(
        6,
        9,
    )}-${digits.slice(9)}`;
}

export function isValidCpf(value: string): boolean {
    const digits = value.replace(/\D/g, "");

    if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) {
        return false;
    }

    function calculateCheckDigit(base: string, initialWeight: number) {
        const sum = [...base].reduce(
            (total, digit, index) =>
                total + Number(digit) * (initialWeight - index),
            0,
        );
        const remainder = (sum * 10) % 11;

        return remainder === 10 ? 0 : remainder;
    }

    const firstCheckDigit = calculateCheckDigit(digits.slice(0, 9), 10);
    const secondCheckDigit = calculateCheckDigit(digits.slice(0, 10), 11);

    return (
        firstCheckDigit === Number(digits[9]) &&
        secondCheckDigit === Number(digits[10])
    );
}

export function formatDateInput(value: string): string {
    const digits = value.replace(/\D/g, "").slice(0, 8);

    if (digits.length <= 2) {
        return digits;
    }

    if (digits.length <= 4) {
        return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }

    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export function formatPhone(value: string): string {
    const digits = value.replace(/\D/g, "").slice(0, 11);

    if (digits.length === 0) {
        return "";
    }

    if (digits.length <= 2) {
        return `(${digits}`;
    }

    const areaCode = digits.slice(0, 2);
    const phoneNumber = digits.slice(2);

    if (digits.length <= 10) {
        if (phoneNumber.length <= 4) {
            return `(${areaCode}) ${phoneNumber}`;
        }

        return `(${areaCode}) ${phoneNumber.slice(0, 4)}-${phoneNumber.slice(
            4,
        )}`;
    }

    return `(${areaCode}) ${phoneNumber.slice(0, 5)}-${phoneNumber.slice(5)}`;
}

export function isoDateToDisplayDate(value: string): string {
    const [year, month, day] = value.split("-");

    if (!year || !month || !day) {
        return "";
    }

    return `${day}/${month}/${year}`;
}

export function displayDateToIsoDate(value: string): string {
    const datePattern = /^(\d{2})\/(\d{2})\/(\d{4})$/;
    const match = value.match(datePattern);

    if (!match) {
        return "";
    }

    const [, day, month, year] = match;

    return `${year}-${month}-${day}`;
}

/** Keep decimal input editable; append the unit on blur rather than every keystroke. */
export function formatMeasurementInput(value: string): string {
    const normalized = value.replace(/[^0-9.,]/g, "").replace(/\./g, ",");
    const [integer, ...decimals] = normalized.split(",");
    return decimals.length ? `${integer},${decimals.join("")}` : integer;
}

export function formatMeasurement(value: string, unit: "Kg" | "m"): string {
    const numeric = formatMeasurementInput(value);
    if (!/\d/.test(numeric)) return "";
    return `${numeric.replace(/,$/, "")}${unit}`;
}
