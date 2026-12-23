import assert from 'node:assert/strict';
import test from 'node:test';
import { getVisibleFields, retainCompanionValues } from '../src/utils/companionFields.ts';

const details = [
    { key: 'companion_name', label: 'Nome do acompanhante', type: 'TEXT' },
    { key: 'companion_cpf', label: 'CPF' },
    { key: 'companion_phone', label: 'Telefone' },
];
const authorization = { key: 'companion_authorization', label: 'Autoriza?' };

test('acompanhante sem autorização é visível, sem adicionar campos ausentes', () => {
    assert.deepEqual(getVisibleFields(details, {}), details);
    assert.deepEqual(getVisibleFields([], {}), []);
});

test('mantém a condição de autorização nos documentos que a possuem', () => {
    const fields = [authorization, ...details];
    assert.deepEqual(getVisibleFields(fields, {}), [authorization]);
    assert.deepEqual(getVisibleFields(fields, { companion_authorization: 'authorized' }), fields);
    assert.deepEqual(getVisibleFields(fields, { companion_authorization: 'not_authorized' }), [authorization]);
});

test('preserva nome e demais valores ao continuar sem campo de autorização', () => {
    const values = { companion_name: 'Maria', companion_phone: '(11) 99999-0000', patient_name: 'João' };
    assert.deepEqual(retainCompanionValues(values, details), values);
    assert.deepEqual(retainCompanionValues({ ...values, companion_name: '' }, details), { ...values, companion_name: '' });
});

test('remove valores de campos ausentes e de autorização negada sem alterar a origem', () => {
    const values = { companion_name: 'Maria', companion_authorization: 'not_authorized', patient_name: 'João' };
    assert.deepEqual(retainCompanionValues(values, [authorization, ...details]), {
        companion_authorization: 'not_authorized', patient_name: 'João',
    });
    assert.equal(values.companion_name, 'Maria');
    assert.deepEqual(retainCompanionValues(values, []), { patient_name: 'João' });
});
