import { test } from 'node:test';
import assert from 'node:assert/strict';
import { manualPages, validateQuestions } from './manual-questions';
import type { StudyMaterial } from './study-materials';
const material: StudyMaterial = { id:'manual',subject:'Robotics',type:'PDF',title:'Manual',author:'Author',pages:25,tags:[],content:'',originalFile:{url:'/manual.pdf',filename:'manual.pdf'},sections:Array.from({length:25},(_,i)=>({title:`Page ${i+1}`,content:`The robot controller manages safe program execution. This is page ${i+1}.`})) };
test('generation reads the selected uploaded manual pages, including later pages', () => {
  assert.deepEqual(manualPages(material, 21, 22).map(p=>p.page),[21,22]);
  assert.match(manualPages(material,21,22)[0]?.text ?? '',/page 21/);
  assert.throws(()=>manualPages(material,1,21));
  assert.throws(()=>manualPages(material,25,26));
});
test('question citations must quote the actual cited source page',()=>{
  const pages=manualPages(material,1,2);
  const q={question:'What manages program execution?',answer:'Robot controller',options:[],explanation:'The controller manages execution.',sourcePage:1,sourceQuote:'The robot controller manages safe program execution.'};
  assert.equal(validateQuestions({questions:[q]},pages,1,'Q&A').length,1);
  assert.throws(()=>validateQuestions({questions:[{...q,sourceQuote:'This text is invented.'}]},pages,1,'Q&A'));
  assert.throws(()=>validateQuestions({questions:[{...q,sourcePage:3}]},pages,1,'Q&A'));
});
test('multiple choice has four distinct options and an answer among them',()=>{
  const q={question:'What manages program execution?',answer:'Robot controller',options:['Robot controller','Sensor','Motor','Relay'],explanation:'The controller manages execution.',sourcePage:1,sourceQuote:'The robot controller manages safe program execution.'};
  const pages=manualPages(material,1,2);
  assert.equal(validateQuestions({questions:[q]},pages,1,'MCQ').length,1);
  assert.throws(()=>validateQuestions({questions:[{...q,answer:'Other'}]},pages,1,'MCQ'));
});
