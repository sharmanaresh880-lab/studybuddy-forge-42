import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generationInput, manualPages, validateQuestions } from './manual-questions';
import type { StudyMaterial } from './study-materials';
const material: StudyMaterial = { id:'manual',subject:'Robotics',type:'PDF',title:'Manual',author:'Author',pages:250,tags:[],content:'',originalFile:{url:'/manual.pdf',filename:'manual.pdf'},sections:Array.from({length:250},(_,i)=>({title:`Page ${i+1}`,content:`The robot controller manages safe program execution. This is page ${i+1}.`})) };
test('generation reads the selected uploaded manual pages, including later pages', () => {
  const pages = manualPages(material, 21, 120);
  assert.equal(pages.length,100);
  assert.equal(pages[99]?.page,120);
  assert.match(pages[0]?.text ?? '',/page 21/);
  assert.throws(()=>manualPages(material,1,99));
  assert.throws(()=>manualPages(material,152,251));
});
test('new sets require a minimum of 100 source pages',()=>{
  const input={id:'00000000-0000-4000-8000-000000000000',materialId:'manual',startPage:1,endPage:100,count:100,format:'MCQ',language:'English'};
  assert.equal(generationInput.safeParse(input).success,true);
  assert.equal(generationInput.safeParse({...input,endPage:99}).success,false);
  assert.throws(()=>manualPages({...material,sections:material.sections?.slice(0,99) ?? []},1,100));
});
test('new sets require a minimum of 100 questions',()=>{
  const input={id:'00000000-0000-4000-8000-000000000000',materialId:'manual',startPage:1,endPage:100,count:100,format:'MCQ',language:'English'};
  assert.equal(generationInput.safeParse(input).success,true);
  assert.equal(generationInput.safeParse({...input,count:99}).success,false);
  const pages=manualPages(material,1,100);
  const questions=pages.map(p=>({question:`What manages execution on page ${p.page}?`,answer:'Robot controller',options:[],explanation:'The controller manages execution.',sourcePage:p.page,sourceQuote:'The robot controller manages safe program execution.'}));
  assert.equal(validateQuestions({questions},pages,100,'Q&A').length,100);
  assert.throws(()=>validateQuestions({questions:questions.slice(0,99)},pages,100,'Q&A'));
});
test('question citations must quote the actual cited source page',()=>{
  const pages=manualPages(material,1,100);
  const q={question:'What manages program execution?',answer:'Robot controller',options:[],explanation:'The controller manages execution.',sourcePage:1,sourceQuote:'The robot controller manages safe program execution.'};
  assert.equal(validateQuestions({questions:[q]},pages,1,'Q&A').length,1);
  assert.throws(()=>validateQuestions({questions:[{...q,sourceQuote:'This text is invented.'}]},pages,1,'Q&A'));
  assert.throws(()=>validateQuestions({questions:[{...q,sourcePage:101}]},pages,1,'Q&A'));
});
test('multiple choice has four distinct options and an answer among them',()=>{
  const q={question:'What manages program execution?',answer:'Robot controller',options:['Robot controller','Sensor','Motor','Relay'],explanation:'The controller manages execution.',sourcePage:1,sourceQuote:'The robot controller manages safe program execution.'};
  const pages=manualPages(material,1,100);
  assert.equal(validateQuestions({questions:[q]},pages,1,'MCQ').length,1);
  assert.throws(()=>validateQuestions({questions:[{...q,answer:'Other'}]},pages,1,'MCQ'));
  const questions=pages.map(p=>({...q,question:`What manages program execution on page ${p.page}?`,sourcePage:p.page}));
  assert.equal(validateQuestions({questions},pages,100,'MCQ').length,100);
  assert.throws(()=>validateQuestions({questions:questions.map((v,i)=>i===99 ? {...v,options:['Robot controller','Robot controller','Motor','Relay']} : v)},pages,100,'MCQ'));
});
