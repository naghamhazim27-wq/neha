import { ar } from './ar'
import { en, type Translation, type TranslationKey } from './en'
import { ku } from './ku'

export type LanguageCode = 'en' | 'ar' | 'ku'

export interface LanguageDefinition {
  code: LanguageCode
  /** Name written in the language itself, as shown in the language switcher. */
  nativeName: string
  englishName: string
  dir: 'ltr' | 'rtl'
  /** BCP-47 tag used for `<html lang>` and number formatting. */
  locale: string
}

export const LANGUAGES: LanguageDefinition[] = [
  { code: 'en', nativeName: 'English', englishName: 'English', dir: 'ltr', locale: 'en' },
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', dir: 'rtl', locale: 'ar' },
  { code: 'ku', nativeName: 'کوردی بادینی', englishName: 'Kurdish Badini', dir: 'rtl', locale: 'ar' },
]

export const dictionaries: Record<LanguageCode, Translation> = { en, ar, ku }

export type { Translation, TranslationKey }
