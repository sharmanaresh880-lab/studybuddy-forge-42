import { validateQuestions, type PracticeQuestion } from './manual-questions';
import type { StudyLanguage } from './study-languages';

export const completionPrompts: Record<StudyLanguage, string> = {
  English: 'Complete the source excerpt', Assamese: 'উৎসৰ বাক্য সম্পূৰ্ণ কৰক', Bengali: 'উৎসের বাক্য সম্পূর্ণ করুন', Bodo: 'फुंखानि बाथ्रा आबु खालाम', Dogri: 'स्रोत दा वाक्य पूरा करो', Gujarati: 'મૂળ વાક્ય પૂર્ણ કરો', Hindi: 'स्रोत का वाक्य पूरा करें', Kannada: 'ಮೂಲ ವಾಕ್ಯವನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ', Kashmiri: 'ماخذُک جملہ مکمل کٔریو', Konkani: 'मूळ वाक्य पुराय करात', Maithili: 'स्रोतक वाक्य पूरा करू', Malayalam: 'മൂല വാക്യം പൂർത്തിയാക്കുക', Manipuri: 'হৌরকফমগী ৱাহৈ মপুং ফাহনবিয়ু', Marathi: 'मूळ वाक्य पूर्ण करा', Nepali: 'स्रोतको वाक्य पूरा गर्नुहोस्', Odia: 'ମୂଳ ବାକ୍ୟ ସମ୍ପୂର୍ଣ୍ଣ କରନ୍ତୁ', Punjabi: 'ਮੂਲ ਵਾਕ ਪੂਰਾ ਕਰੋ', Sanskrit: 'मूलवाक्यं पूरयतु', Santali: 'ᱢᱩᱞ ᱟᱹᱭᱟᱹᱛ ᱯᱮᱨᱮᱡ ᱢᱮ', Sindhi: 'اصل جملو مڪمل ڪريو', Tamil: 'மூல வாக்கியத்தை நிறைவு செய்யவும்', Telugu: 'మూల వాక్యాన్ని పూర్తి చేయండి', Urdu: 'اصل جملہ مکمل کریں',
};

export function createFreeQuestions(pages: { page: number; text: string }[], count: number, format: string, language: StudyLanguage): PracticeQuestion[] {
  const candidates: { page: number; quote: string; answer: string; masked: string }[] = [];
  const seen = new Set<string>();
  for (const page of pages) {
    const excerpts = page.text.match(/[^.!?\n]{30,450}[.!?]?/g) ?? [];
    for (const excerpt of excerpts) {
      const quote = excerpt.trim();
      const words = quote.match(/\b[A-Za-z][A-Za-z-]{4,24}\b/g) ?? [];
      const answer = words.find(word => !/^(which|there|these|those|shall|should|would|could|about|their|other|where|after|before|copyright|reserved)$/i.test(word));
      if (!answer || seen.has(quote.toLowerCase())) continue;
      seen.add(quote.toLowerCase());
      candidates.push({ page: page.page, quote, answer, masked: quote.replaceAll(answer, '_____') });
    }
  }
  const vocabulary = [...new Set(candidates.map(c => c.answer))];
  const grouped = pages.map(p => candidates.filter(c => c.page === p.page));
  const ordered: typeof candidates = [];
  for (let round = 0; ordered.length < candidates.length; round++) {
    for (const group of grouped) { const candidate = group[round]; if (candidate) ordered.push(candidate); }
  }
  if (ordered.length < count) throw new Error('These pages do not contain enough distinct readable excerpts for this set. Choose another range of at least 100 pages.');
  const questions = ordered.slice(0, count).map((c, i) => {
    const distractors = vocabulary.filter(word => word.toLowerCase() !== c.answer.toLowerCase() && !c.quote.toLowerCase().includes(word.toLowerCase())).filter((word,index,all)=>all.findIndex(other=>other.toLowerCase()===word.toLowerCase())===index).slice(0, 3);
    if (format === 'MCQ' && distractors.length !== 3) throw new Error('Choose a section with more distinct technical terms.');
    const options = format === 'MCQ' ? [...distractors] : [];
    if (format === 'MCQ') options.splice(i % 4, 0, c.answer);
    return { question: `${completionPrompts[language]} (${c.page}):\n${c.masked}`, answer: c.answer, options, explanation: c.quote, sourcePage: c.page, sourceQuote: c.quote };
  });
  return validateQuestions({ questions }, pages, count, format);
}