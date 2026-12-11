import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFreeQuestions, completionPrompts } from './free-practice';
import { importedStudyMaterials } from './imported-study-materials';
import { manualPages } from './manual-questions';
import { freePortalDictionary } from './free-portal-language';
import { studyLanguages } from './study-languages';

test('creates 100 saved-ready MCQs from 100 original pages without network or AI credits', () => {
  const manual = importedStudyMaterials.find(m => m.id === 'uploaded-rapid-kernel');
  assert.ok(manual);
  const pages = manualPages(manual, 1, 100);
  const originalFetch = globalThis.fetch;
  globalThis.fetch = () => { throw new Error('No paid or network calls allowed'); };
  try {
    const questions = createFreeQuestions(pages, 100, 'MCQ', 'English');
    assert.equal(questions.length, 100);
    assert.equal(pages.length, 100);
    assert.ok(new Set(questions.map(q=>q.sourcePage)).size > 20);
    for (const q of questions) {
      assert.equal(q.options.length, 4);
      assert.equal(new Set(q.options).size, 4);
      assert.ok(q.options.includes(q.answer));
      assert.ok(q.sourceQuote.includes(q.answer));
      assert.ok(pages.find(p=>p.page===q.sourcePage)?.text.includes(q.sourceQuote));
    }
  } finally { globalThis.fetch = originalFetch; }
});

test('all 23 languages have free prompts and Tamil does not translate original excerpts', () => {
  for (const language of studyLanguages) assert.ok(completionPrompts[language].length > 5);
  const pages = [{page:1,text:'Robot controller manages program execution safely.'}];
  const questions = createFreeQuestions(pages, 1, 'Q&A', 'Tamil');
  assert.match(questions[0]?.question ?? '', /மூல/);
  assert.equal(questions[0]?.sourceQuote, pages[0]?.text);
  assert.equal(questions[0]?.answer, 'Robot');
});

test('free language dictionaries use bundled labels and safe untranslated fallbacks', () => {
  assert.equal(freePortalDictionary('Tamil')['Bookshelf'], 'நூலகம்');
  assert.equal(freePortalDictionary('English')['Bookshelf'], 'Bookshelf');
  assert.equal(freePortalDictionary('Bodo')['Bookshelf'], 'Bookshelf');
});

test('insufficient source text never fabricates 100 questions', () => {
  assert.throws(()=>createFreeQuestions([{page:1,text:'Robot controller manages program execution safely.'}],100,'MCQ','English'),/enough distinct/);
});