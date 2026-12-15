/**
 * The choices offered by the membership form.
 * `value` is what gets stored (English, same as the database, see site/projet/modele-donnees.md);
 * `label` is what the visitor reads (French, from the mockup). The form and the server
 * rules (v1) both read these lists, so a choice is added or renamed in one place.
 */
export type Option = {
    value: string;
    label: string;
    /** A short explanation shown with the choice (the "i" bubble of the statuses). */
    hint?: string;
};

export const PROFILES: readonly Option[] = [
    { value: "artist", label: "Artiste" },
    { value: "motivated", label: "Pas artiste, mais motivé·e" },
];

export const DISCIPLINES: readonly Option[] = [
    { value: "music", label: "Musique" },
    { value: "dance", label: "Danse" },
    { value: "theatre", label: "Théâtre" },
    { value: "visual_arts", label: "Arts visuels" },
    { value: "photo_video", label: "Photo / vidéo" },
    { value: "podcast", label: "Podcast" },
    { value: "events", label: "Événementiel" },
    { value: "other", label: "Autre" },
];

export const MEMBER_STATUSES: readonly Option[] = [
    { value: "conex_member", label: "Membre Conex", hint: "Tu fais partie du réseau." },
    { value: "active_member", label: "Membre actif", hint: "Tu fais avancer l'association." },
];

export const HELP_AREAS: readonly Option[] = [
    { value: "communication", label: "Communication" },
    { value: "events", label: "Événements" },
    { value: "treasury", label: "Trésorerie" },
    { value: "development", label: "Développement" },
    { value: "legal", label: "Juridique" },
    { value: "other", label: "Autre" },
];

export const AVAILABILITIES: readonly Option[] = [
    { value: "weekdays", label: "En semaine" },
    { value: "weekends", label: "Le week-end" },
    { value: "both", label: "Les deux" },
    { value: "occasionally", label: "De temps en temps" },
];

// The data model only says "text" for this one: values chosen here.
export const REFERRAL_SOURCES: readonly Option[] = [
    { value: "social_media", label: "Les réseaux" },
    { value: "word_of_mouth", label: "Le bouche-à-oreille" },
    { value: "conex_event", label: "Un événement ou un projet Conex" },
    { value: "other", label: "Autre" },
];
