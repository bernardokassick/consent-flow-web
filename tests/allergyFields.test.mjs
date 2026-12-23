import assert from 'node:assert/strict';
import test from 'node:test';
import { getAnamneseFields, isAllergyDescriptionEnabled, retainAllergyValues } from '../src/utils/allergyFields.ts';
import { getChoiceGroupLabel, selectChoiceValue } from '../src/utils/choiceFields.ts';

const fields = [
    { key: 'anamnese_surgeries', label: 'Cirurgias' },
    { key: 'anamnese_allergy_yes', label: 'Sim', type: 'SINGLE_CHOICE', group: 'anamnese_allergy', options: ['Yes'] },
    { key: 'anamnese_allergy_no', label: 'Não', type: 'SINGLE_CHOICE', group: 'anamnese_allergy', options: ['Yes'] },
    { key: 'anamnese_allergies', label: 'Quais alergias?' },
    { key: 'anamnese_hospitalizado', label: 'Hospitalizado', type: 'SINGLE_CHOICE', group: 'anamnese_care_setting', options: ['Yes'] },
];

test('sem seleção, descrição permanece desabilitada e nenhum valor é criado', () => {
    assert.equal(isAllergyDescriptionEnabled(fields, {}), false);
    assert.deepEqual(retainAllergyValues({}, fields), {});
});

test('Sim habilita e preserva descrição, Não limpa sem alterar o tipo de atendimento', () => {
    const original = { anamnese_hospitalizado: 'Yes' };
    const yes = selectChoiceValue(fields, original, 'anamnese_allergy_yes', 'Yes');
    assert.equal(isAllergyDescriptionEnabled(fields, yes), true);
    const described = { ...yes, anamnese_allergies: 'Penicilina' };
    assert.deepEqual(retainAllergyValues(described, fields), described);
    const no = retainAllergyValues(selectChoiceValue(fields, described, 'anamnese_allergy_no', 'Yes'), fields);
    assert.deepEqual(no, { ...original, anamnese_allergy_no: 'Yes' });
    assert.equal(isAllergyDescriptionEnabled(fields, no), false);
    const yesAgain = retainAllergyValues(selectChoiceValue(fields, no, 'anamnese_allergy_yes', 'Yes'), fields);
    assert.deepEqual(yesAgain, { ...original, anamnese_allergy_yes: 'Yes' });
    assert.equal(described.anamnese_allergies, 'Penicilina');
});

test('usa os valores das opções da API para determinar se Sim está selecionado', () => {
    const custom = [{ ...fields[1], options: ['Selected'] }];
    assert.equal(isAllergyDescriptionEnabled(custom, { anamnese_allergy_yes: 'Selected' }), true);
    assert.equal(isAllergyDescriptionEnabled(custom, { anamnese_allergy_yes: 'Yes' }), false);
});

test('ordena campos existentes após Cirurgias, sem criar campos ausentes', () => {
    assert.deepEqual(getAnamneseFields([...fields].reverse()), [fields[0], fields[4], fields[2], fields[1], fields[3]]);
    assert.deepEqual(getAnamneseFields([fields[0]]), [fields[0]]);
    assert.deepEqual(getAnamneseFields([]), []);
    assert.deepEqual(retainAllergyValues({ anamnese_allergies: 'antiga', anamnese_allergy_yes: 'Yes', patient_name: 'Teste' }, []), { patient_name: 'Teste' });
});

test('mapeia os títulos dos dois grupos sem exibir identificadores técnicos', () => {
    assert.equal(getChoiceGroupLabel(fields[1]), 'Possui alergias?');
    assert.equal(getChoiceGroupLabel(fields[4]), 'Tipo de atendimento');
});

test('mantém compatibilidade com as chaves antigas sem renomear o payload', () => {
    const legacy = [{ ...fields[1], key: 'anamnese_alergy_yes' }, fields[3]];
    const values = { anamnese_alergy_yes: 'Yes', anamnese_allergies: 'Texto de teste' };
    assert.equal(isAllergyDescriptionEnabled(legacy, values), true);
    assert.deepEqual(retainAllergyValues(values, legacy), values);
});
