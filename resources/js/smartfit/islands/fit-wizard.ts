export type FitFlow = 'first' | 'renewal';
export type WizardStep = 'data' | 'preparation' | 'capture';

export interface CityOption {
    id: number;
    name: string;
}

export interface FitProfile {
    alias: string;
    age: string;
    city: string;
}

export interface FrameMarkings {
    a: string;
    dbl: string;
    temple: string;
    unreadable: boolean;
}

export type WizardErrors = Partial<Record<keyof FitProfile | 'a' | 'dbl' | 'temple' | 'consent', string>>;

export function validateProfile(profile: FitProfile, cities: readonly CityOption[]): WizardErrors {
    const errors: WizardErrors = {};
    const alias = profile.alias.trim();

    if (!alias || alias.length > 80) {
        errors.alias = 'Escribe un alias de entre 1 y 80 caracteres.';
    }

    if (profile.age && (!/^\d{1,2}$/.test(profile.age) || Number(profile.age) > 17)) {
        errors.age = 'Indica una edad entera de 0 a 17 años o deja el campo vacío.';
    }

    if (!cities.some((city) => String(city.id) === profile.city)) {
        errors.city = cities.length ? 'Selecciona una ciudad de la lista.' : 'Aún no hay ciudades habilitadas.';
    }

    return errors;
}

export function validatePreparation(
    flow: FitFlow,
    markings: FrameMarkings,
    consent: boolean,
): WizardErrors {
    const errors: WizardErrors = {};

    if (flow === 'renewal') {
        for (const field of ['a', 'dbl', 'temple'] as const) {
            const value = markings[field].trim();

            if (!value && field !== 'temple' && !markings.unreadable) {
                errors[field] = 'Indica el número o marca que no puedes leerlo.';
            } else if (value && (!/^\d{1,4}([.,]\d{1,2})?$/.test(value) || Number(value.replace(',', '.')) <= 0)) {
                errors[field] = 'Escribe un número positivo con hasta dos decimales.';
            }
        }
    }

    if (!consent) {
        errors.consent = 'Confirma el consentimiento del representante antes de continuar.';
    }

    return errors;
}
