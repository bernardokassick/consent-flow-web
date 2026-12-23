import assert from 'node:assert/strict';
import test from 'node:test';
import { AxiosError } from 'axios';
import { formatMeasurement, formatMeasurementInput } from '../src/utils/masks.ts';
import { decodeApiBlobError, getApiErrorMessage } from '../src/utils/apiError.ts';

test('medidas aceitam decimais e não duplicam unidades', () => {
    for (const [input, unit, expected] of [
        ['65,5', 'Kg', '65,5Kg'],
        ['65.5Kg', 'Kg', '65,5Kg'],
        ['1,74m', 'm', '1,74m'],
        ['1.74', 'm', '1,74m'],
        ['', 'Kg', ''],
        ['0,5', 'Kg', '0,5Kg'],
    ]) {
        assert.equal(formatMeasurement(input, unit), expected);
        assert.equal(formatMeasurement(expected, unit), expected);
    }
    assert.equal(formatMeasurementInput('65,'), '65,');
    assert.equal(formatMeasurementInput(''), '');
});

test('mensagem de validação do PDF é recuperada de uma resposta Blob', async () => {
    const message = 'O conteúdo de Medicações excede a área disponível no PDF.';
    const error = new AxiosError('validation', undefined, undefined, undefined, {
        status: 422,
        data: new Blob([JSON.stringify({ code: 'VALIDATION_ERROR', message })]),
    });
    await decodeApiBlobError(error);
    assert.equal(getApiErrorMessage(error), message);
});

test('resposta de erro não JSON mantém o fallback', async () => {
    const error = new AxiosError('validation', undefined, undefined, undefined, {
        status: 500,
        data: new Blob(['invalid JSON']),
    });
    await decodeApiBlobError(error);
    assert.equal(getApiErrorMessage(error, 'Falha ao visualizar.'), 'Falha ao visualizar.');
});
