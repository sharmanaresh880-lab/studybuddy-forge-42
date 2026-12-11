import {createContext,useContext,useState,type ReactNode} from 'react';
import {useServerFn} from '@tanstack/react-start';
import {Languages} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {translatePortal} from '@/lib/portal-translation.functions';
import {studyLanguages,languageLabels,isStudyLanguage,languageDirection,languageCodes,type StudyLanguage} from '@/lib/study-languages';
const LanguageContext=createContext({t:(value:string)=>value,language:'English' as StudyLanguage});
export const usePortalLanguage=()=>useContext(LanguageContext);
export function PortalLanguageProvider({children}:{children:ReactNode}){
  const [language,setLanguage]=useState<StudyLanguage>('English');
  const [selected,setSelected]=useState<StudyLanguage>('English');
  const [cache,setCache]=useState<Record<string,Record<string,string>>>({English:{}});
  const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');
  const translate=useServerFn(translatePortal);
  const t=(value:string)=>cache[language]?.[value]??value;
  async function apply(){setBusy(true);setMessage('');try{if(!cache[selected]){const dictionary=await translate({data:{language:selected}});setCache(prev=>({...prev,[selected]:dictionary}));}setLanguage(selected);if(selected!=='English')setMessage('Free language labels are applied where available. Other labels and manual excerpts remain in their original language.');}catch(error){setMessage(error instanceof Error?error.message:'Translation unavailable.');}finally{setBusy(false);}}
  return <LanguageContext.Provider value={{t,language}}><div className="study-library border-b border-border bg-background px-6 py-3 text-foreground"><div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3"><Languages size={18}/><label className="flex min-w-0 flex-wrap items-center gap-2 text-sm">{t('Portal language')}<select aria-label="Portal language" disabled={busy} value={selected} onChange={e=>{if(isStudyLanguage(e.target.value))setSelected(e.target.value);}} className="max-w-full rounded-md border border-input bg-card px-3 py-2">{studyLanguages.map(v=><option value={v} key={v}>{languageLabels[v]}</option>)}</select></label><Button aria-label="Apply language" variant="outline" disabled={busy||language===selected} onClick={()=>void apply()}>{t(busy?'Translating…':'Apply language')}</Button>{message&&<p role="alert" className="text-sm">{message}</p>}</div></div><div lang={languageCodes[language]} dir={languageDirection(language)}>{children}</div></LanguageContext.Provider>;
}