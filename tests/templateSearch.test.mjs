import assert from 'node:assert/strict';
import test from 'node:test';
import { filterTemplates } from '../src/utils/templateSearch.ts';

const templates = [
    { id: 'ficha_de_anamnese.pdf', name: 'Ficha de Anamnese', description: '' },
    { id: 'termo_sedacao.pdf', name: 'Autorização para Sedação', description: '' },
];

test('pesquisa parcial por título, ignorando caixa e acentos', () => {
    assert.deepEqual(filterTemplates(templates, 'AUTORIZACAO'), [templates[1]]);
    assert.deepEqual(filterTemplates(templates, 'sedaç'), [templates[1]]);
});

test('pesquisa pelo arquivo e normaliza underscores e espaços', () => {
    assert.deepEqual(filterTemplates(templates, '  TERMO  sedacao.PDF  '), [templates[1]]);
    assert.deepEqual(filterTemplates(templates, 'ficha_de anamnese'), [templates[0]]);
});

test('busca vazia retorna todos e busca sem correspondência retorna nenhum', () => {
    assert.deepEqual(filterTemplates(templates, '   '), templates);
    assert.deepEqual(filterTemplates(templates, ''), templates);
    assert.deepEqual(filterTemplates(templates, 'inexistente'), []);
});

test('filtra somente os disponíveis sem modificar a lista original', () => {
    const available = templates.filter((template) => template.id !== templates[0].id);
    assert.deepEqual(filterTemplates(available, 'anamnese'), []);
    assert.equal(templates.length, 2);
});
