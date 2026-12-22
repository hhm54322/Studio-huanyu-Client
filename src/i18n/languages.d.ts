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
}, {
    readonly code: "pt";
    readonly label: "Português";
    readonly short: "PT";
    readonly flag: "🇵🇹";
}];
export type Locale = (typeof patientLanguages)[number]['code'];
export declare const defaultPatientLocale: Locale;
export declare const patientLocalePreferenceKey = "huanyu.patient-locale.v1";
export declare function resolveLocale(value: unknown): Locale | undefined;
export declare function savedLocale(): Locale;
export declare function rememberPatientLocale(locale: Locale): void;
export declare function patientPageLocale(path: string, locale: Locale): Locale;
export declare function initialAppLocale(path: string): Locale;
