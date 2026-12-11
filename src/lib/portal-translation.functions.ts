import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { studyLanguages } from './study-languages';
import { freePortalDictionary } from './free-portal-language';
export const translatePortal = createServerFn({method:'POST'})
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({language:z.enum(studyLanguages)}))
  .handler(async({data})=>freePortalDictionary(data.language));
