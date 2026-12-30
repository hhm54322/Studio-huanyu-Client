/** Public patient languages. Keep selectors, URL resolution and M02 in sync. */
export declare const patientLanguages: readonly [{
    readonly code: "zh";
    readonly label: "中文";
    readonly short: "ZH";
    readonly flag: "🇨🇳";
}, {
    readonly code: "en";
    readonly label: "English";
    readonly short: "EN";
    readonly flag: "🇬🇧";
}, {
    readonly code: "id";
    readonly label: "Bahasa Indonesia";
    readonly short: "ID";
    readonly flag: "🇮🇩";
}, {
    readonly code: "ms";
    readonly label: "Bahasa Melayu";
    readonly short: "MS";
    readonly flag: "🇲🇾";
}];
export type PatientLocale = (typeof patientLanguages)[number]['code'];
export type Locale = PatientLocale | 'pt';
export declare const defaultPatientLocale: PatientLocale;
export declare const patientLocalePreferenceKey = "huanyu.patient-locale.v1";
export declare function resolveLocale(value: unknown): Locale | undefined;
export declare function resolveSiteLocale(value: unknown): PatientLocale | undefined;
export declare function directoryLocale(path: string): "zh" | "en" | "id" | "ms" | undefined;
export declare function patientPath(path: string): string;
export declare function patientDirectory(path: string, language: Locale): string;
export declare function savedLocale(): PatientLocale;
export declare const localeCookie = "univadoc_locale=";
export declare const localeCookieOptions = "; Path=/; Max-Age=31536000; SameSite=Lax";
export declare function rememberPatientLocale(locale: Locale): void;
export declare function patientPageLocale(_path: string, locale: Locale): PatientLocale;
export declare function initialAppLocale(path: string): Locale;
