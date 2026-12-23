import assert from 'node:assert/strict';
import test from 'node:test';
import { generateAppointmentDocuments, getRequiredSignatureKeys } from '../src/utils/signatures.ts';

const anamnese = { key: 'anamnese_exam', type: 'TEXT', label: 'Exame' };
const signature = { key: 'patient_signature', type: 'SIGNATURE', label: 'Assinatura' };
const input = { templates: ['FICHA_ANAMNESE.pdf'], fields: [anamnese], values: { anamnese_exam: 'Teste' }, signatures: {}, doctorId: null };
const generated = { generationId: 'test-generation', expiresAt: '2027-01-01', documents: [{ filename: 'FICHA_ANAMNESE_preenchida.pdf' }] };

test('somente anamnese gera documento sem assinaturas, preservando valores e nome retornado', async () => {
    assert.deepEqual(getRequiredSignatureKeys(input.fields), []);
    let calls = 0;
    const result = await generateAppointmentDocuments(input, async (...args) => {
        calls++;
        assert.deepEqual(args, [input.templates, input.values, {}, null]);
        return generated;
    });
    assert.equal(calls, 1);
    assert.equal(result, generated);
});

test('termo assinável exige assinatura antes de gerar, inclusive com tipo omitido', async () => {
    const signedInput = { ...input, templates: ['TCLE.pdf'], fields: [signature] };
    assert.deepEqual(getRequiredSignatureKeys([{ ...signature, type: undefined }]), ['patient_signature']);
    await assert.rejects(generateAppointmentDocuments(signedInput, async () => assert.fail('Não deve chamar a API')), /assinaturas pendentes/);
    assert.equal(await generateAppointmentDocuments({ ...signedInput, signatures: { patient_signature: 'signature-data' } }, async (...args) => {
        assert.deepEqual(args[2], { patient_signature: 'signature-data' });
        return generated;
    }), generated);
});

test('seleção mista preserva todos os documentos e exige as assinaturas', async () => {
    const mixed = { ...input, templates: [...input.templates, 'TCLE.pdf'], fields: [anamnese, signature] };
    await assert.rejects(generateAppointmentDocuments(mixed, async () => assert.fail('Não deve chamar a API')), /assinaturas pendentes/);
    const result = await generateAppointmentDocuments({ ...mixed, signatures: { patient_signature: 'data', stale_signature: 'old' } }, async (...args) => {
        assert.deepEqual(args[0], mixed.templates);
        assert.deepEqual(args[2], { patient_signature: 'data' });
        return { ...generated, documents: [...generated.documents, { filename: 'TCLE_assinado.pdf' }] };
    });
    assert.equal(result.documents.length, 2);
});

test('sem seleção ou sem campos não inicia geração', async () => {
    for (const missing of [{ templates: [] }, { fields: [] }]) {
        await assert.rejects(generateAppointmentDocuments({ ...input, ...missing }, async () => assert.fail('Não deve chamar a API')), /Nenhum dado/);
    }
});

test('falha ou resposta sem documentos não produz resultado para entrega', async () => {
    const failure = new Error('Falha na geração');
    await assert.rejects(generateAppointmentDocuments(input, async () => { throw failure; }), (error) => error === failure);
    await assert.rejects(generateAppointmentDocuments(input, async () => ({ ...generated, documents: [] })), /Nenhum documento/);
});

test('assinatura do médico é gerenciada pelo backend; campos desconhecidos de assinatura não são ignorados', () => {
    assert.deepEqual(getRequiredSignatureKeys([{ key: 'doctor_signature', type: 'SIGNATURE' }]), []);
    assert.deepEqual(getRequiredSignatureKeys([{ key: 'extra_signature', type: 'SIGNATURE' }]), ['extra_signature']);
});
