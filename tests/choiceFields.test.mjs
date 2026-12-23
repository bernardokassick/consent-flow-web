import assert from 'node:assert/strict';
import test from 'node:test';
import { getChoiceFields, selectChoiceValue } from '../src/utils/choiceFields.ts';

// Metadados observados na resposta autenticada de /api/pdf/fields.
const fields = [
    { key: 'anamnese_ambulatorial', label: 'Ambulatorial', type: 'SINGLE_CHOICE', multiline: false, group: 'anamnese_care_setting', options: ['Yes'] },
    { key: 'anamnese_hospitalizado', label: 'Hospitalizado', type: 'SINGLE_CHOICE', multiline: false, group: 'anamnese_care_setting', options: ['Yes'] },
];

test('agrupa os campos reais da API sem criar campos ou selecionar uma opção', () => {
    assert.deepEqual(getChoiceFields(fields[0], fields), fields);
    assert.deepEqual(getChoiceFields(fields[1], fields), fields);
    assert.deepEqual(getChoiceFields(fields[0], [fields[0]]), [fields[0]]);
    const values = {};
    assert.equal(fields.some((field) => values[field.key] === field.options[0]), false);
    assert.deepEqual(getChoiceFields(fields[0], [...fields, fields[0]]), fields);
});

test('seleciona Yes e remove a opção anterior em ambas as direções', () => {
    const initial = { anamnese_medications: 'Primeira linha\nSegunda linha' };
    const ambulatory = selectChoiceValue(fields, initial, fields[0].key, 'Yes');
    assert.deepEqual(ambulatory, { ...initial, anamnese_ambulatorial: 'Yes' });
    const hospitalized = selectChoiceValue(fields, ambulatory, fields[1].key, 'Yes');
    assert.deepEqual(hospitalized, { ...initial, anamnese_hospitalizado: 'Yes' });
    assert.deepEqual(selectChoiceValue(fields, hospitalized, fields[0].key, 'Yes'), ambulatory);
    assert.deepEqual(initial, { anamnese_medications: 'Primeira linha\nSegunda linha' });
});

test('não aceita valores fora do contrato nem chaves ausentes', () => {
    assert.deepEqual(selectChoiceValue(fields, {}, fields[0].key, 'true'), {});
    assert.deepEqual(selectChoiceValue(fields, {}, 'missing', 'Yes'), {});
});

test('preserva outros grupos e o fluxo legado sem novos metadados', () => {
    const legacy = { key: 'companion_authorization', type: 'SINGLE_CHOICE', label: 'Autoriza?' };
    const values = { anamnese_hospitalizado: 'Yes', companion_name: 'Teste' };
    assert.deepEqual(getChoiceFields(legacy, [...fields, legacy]), [legacy]);
    assert.deepEqual(selectChoiceValue([...fields, legacy], values, legacy.key, 'authorized'), {
        ...values, companion_authorization: 'authorized',
    });
});
