"use client";

import { useState, type ChangeEvent } from "react";
import { CONTACT_EMAIL } from "@/lib/contact";
import { isMinor } from "@/lib/membership/age";
import {
    AVAILABILITIES,
    DISCIPLINES,
    HELP_AREAS,
    MEMBER_STATUSES,
    PROFILES,
    REFERRAL_SOURCES,
    type Option,
} from "@/lib/membership/options";

/**
 * The membership request form.
 * Field `name`s are the columns of the membership_requests table: in v1 the form is sent as is to the API.
 * v0: everything can be filled in, but the submit button is disabled and nothing is sent.
 * Client component: blocks appear depending on the answers (age, profile, status, "Autre").
 */
export default function MembershipForm() {
    const [birthDate, setBirthDate] = useState("");
    const [profile, setProfile] = useState("");
    const [status, setStatus] = useState("");
    const [isDisciplineOtherChecked, setIsDisciplineOtherChecked] = useState(false);
    const [isHelpAreaOtherChecked, setIsHelpAreaOtherChecked] = useState(false);
    const [referralSource, setReferralSource] = useState("");
    const [isImageConsentChecked, setIsImageConsentChecked] = useState(false);

    const isMinorApplicant = isMinor(birthDate);

    return (
        <div className="form-card">
            <form onSubmit={(event) => event.preventDefault()}>
                <h2 className="t-subtitle">Ta demande</h2>
                <p className="t-note form-lead">3 minutes. Les champs marqués * sont obligatoires.</p>

                <h3 className="t-label block-title">Toi</h3>
                <div className="field-grid">
                    <TextField name="first_name" label="Prénom" isRequired placeholder="Ton prénom"
                        autoComplete="given-name" />
                    <TextField name="last_name" label="Nom" isRequired placeholder="Ton nom"
                        autoComplete="family-name" />
                    <TextField name="birth_date" label="Date de naissance" type="date" isRequired
                        autoComplete="bday" onChange={(event) => setBirthDate(event.target.value)} />
                    <TextField name="city" label="Ville" isRequired placeholder="Lille, Roubaix, Croix…"
                        autoComplete="address-level2" />
                    <TextField name="email" label="E-mail" type="email" isRequired placeholder="toi@exemple.fr"
                        autoComplete="email" />
                    <TextField name="phone" label="Téléphone" type="tel" placeholder="06 …" autoComplete="tel" />
                    <TextField name="social_links" label="Tes réseaux" placeholder="@ton_insta, TikTok…" isFull />
                </div>

                {isMinorApplicant && (
                    <div className="conditional minor">
                        <div className="group-title">Tu as moins de 18 ans</div>
                        <p className="hint">
                            Pas de souci, tu peux adhérer&nbsp;! Si tu acceptes d&apos;apparaître sur nos photos et
                            vidéos, nous aurons besoin de l&apos;accord d&apos;un de tes parents. Laisse-nous son
                            e-mail, nous lui enverrons le document à signer.
                        </p>
                        <div className="field-grid">
                            <TextField name="parent_email" label="E-mail d'un parent ou représentant légal"
                                type="email" placeholder="parent@exemple.fr" isFull
                                isRequired={isImageConsentChecked}
                                hint="Obligatoire seulement si tu coches le droit à l'image, plus bas." />
                        </div>
                    </div>
                )}

                <fieldset className="group">
                    <legend className="group-title">Tu es… *</legend>
                    <ChoiceList name="profile" type="radio" options={PROFILES} isRequired
                        onChange={(event) => setProfile(event.target.value)} />
                    {profile === "artist" && (
                        <TextField name="artist_name" label="Ton nom d'artiste" className="conditional"
                            placeholder="Ton blase, ton nom de scène, de groupe…" />
                    )}
                </fieldset>

                <fieldset className="group">
                    <legend className="group-title">Ton domaine</legend>
                    <ChoiceList name="disciplines" type="checkbox" options={DISCIPLINES}
                        onChange={(event) => onOtherToggle(event, setIsDisciplineOtherChecked)} />
                    {isDisciplineOtherChecked && (
                        <TextField name="disciplines_other" label="Précise ton domaine" isLabelHidden
                            className="conditional" placeholder="Précise ton domaine" />
                    )}
                    <TextField name="work_link" label="Un lien vers ton travail" type="url" className="field-link"
                        placeholder="Site, portfolio, Linktree, Spotify…"
                        hint="Pas tes réseaux&nbsp;: un lien pour découvrir ce que tu fais." />
                </fieldset>

                <fieldset className="group">
                    <legend className="group-title">Ton statut de membre *</legend>
                    <StatusChoices onChange={(event) => setStatus(event.target.value)} />
                    <small className="hint">Tu pourras changer de statut plus tard. Un doute&nbsp;? Touche le « i ».</small>
                </fieldset>

                {status === "active_member" && (
                    <div className="conditional">
                        <fieldset className="group">
                            <legend className="group-title">Où tu pourrais donner un coup de main</legend>
                            <ChoiceList name="help_areas" type="checkbox" options={HELP_AREAS}
                                onChange={(event) => onOtherToggle(event, setIsHelpAreaOtherChecked)} />
                            {isHelpAreaOtherChecked && (
                                <TextField name="help_areas_other" label="Précise où tu pourrais aider" isLabelHidden
                                    className="conditional" placeholder="Précise où tu pourrais aider" />
                            )}
                        </fieldset>
                        <fieldset className="group">
                            <legend className="group-title">Tes disponibilités</legend>
                            <ChoiceList name="availability" type="radio" options={AVAILABILITIES} />
                        </fieldset>
                    </div>
                )}

                <div className="field-grid group">
                    <TextAreaField name="about" label="Parle-nous un peu de toi" isRequired
                        placeholder="Ce que tu fais, ce que tu sais faire, ce que tu aimerais apprendre ou monter avec nous…"
                        hint="Par exemple&nbsp;: je fais du beatmaking depuis 3 ans, je filme les concerts de mes potes, et j'aimerais apprendre à organiser des événements." />
                    <TextAreaField name="motivation" label="Pourquoi tu veux rejoindre Conex&nbsp;?"
                        placeholder="Ce qui t'amène, ce que tu attends de nous…" />
                </div>

                <fieldset className="group">
                    <legend className="group-title">Comment tu nous as connus&nbsp;?</legend>
                    <ChoiceList name="referral_source" type="radio" options={REFERRAL_SOURCES}
                        onChange={(event) => setReferralSource(event.target.value)} />
                    {referralSource === "other" && (
                        <TextField name="referral_source_other" label="Dis-nous comment" isLabelHidden
                            className="conditional" placeholder="Dis-nous comment" />
                    )}
                </fieldset>

                <fieldset className="group">
                    <legend className="group-title">Droit à l&apos;image</legend>
                    <label className="consent">
                        <input type="checkbox" name="image_consent_requested" value="true"
                            onChange={(event) => setIsImageConsentChecked(event.target.checked)} />
                        <span>
                            J&apos;accepte d&apos;apparaître sur les photos et vidéos de Conex. Nous t&apos;enverrons
                            par e-mail un document à signer.
                        </span>
                    </label>
                    <small className="hint">Facultatif&nbsp;: ton adhésion n&apos;en dépend pas.</small>
                </fieldset>

                <p className="t-note privacy-note">
                    Tes infos servent uniquement à étudier ta demande et à te recontacter. Seuls les fondateurs de
                    Conex y ont accès. Nous les gardons tant que tu es membre, puis 3 ans. Tu peux les consulter, les
                    corriger ou les faire supprimer à tout moment en écrivant à {CONTACT_EMAIL}. Plus de
                    détails&nbsp;: Données personnelles.
                </p>

                <div className="submit-row">
                    {/* v0: disabled until memberships open (v1 plan, task 8 connects it to the API) */}
                    <button className="btn btn-dark" type="submit" disabled>
                        Envoyer ma demande <span className="arrow" aria-hidden="true">→</span>
                    </button>
                    <small className="t-note">Les adhésions ouvrent le 6 janvier.</small>
                </div>
            </form>
        </div>
    );
}

/** Keeps an "Autre" checkbox's state in sync, so its "Précise…" field shows. */
function onOtherToggle(event: ChangeEvent<HTMLInputElement>, setIsOtherChecked: (isChecked: boolean) => void) {
    if (event.target.value === "other") {
        setIsOtherChecked(event.target.checked);
    }
}

type TextFieldProps = {
    name: string;
    label: string;
    type?: "text" | "email" | "tel" | "url" | "date";
    placeholder?: string;
    autoComplete?: string;
    hint?: string;
    isRequired?: boolean;
    /** Spans the two columns of the field grid. */
    isFull?: boolean;
    /** For the "Précise…" fields: the label is read by screen readers but not shown (as in the mockup). */
    isLabelHidden?: boolean;
    className?: string;
    onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
};

/** A labelled text input. The input's id is its name: there is one form per page. */
function TextField({
    name, label, type = "text", placeholder, autoComplete, hint,
    isRequired = false, isFull = false, isLabelHidden = false, className, onChange,
}: TextFieldProps) {
    const hintId = hint ? `${name}-hint` : undefined;
    const classes = ["field", isFull && "full", className].filter(Boolean).join(" ");
    return (
        <div className={classes}>
            {isLabelHidden ? null : <label htmlFor={name}>{label}{isRequired && " *"}</label>}
            <input id={name} name={name} type={type} placeholder={placeholder} autoComplete={autoComplete}
                required={isRequired} aria-label={isLabelHidden ? label : undefined}
                aria-describedby={hintId} onChange={onChange} />
            {hint && <small id={hintId} className="hint">{hint}</small>}
        </div>
    );
}

type TextAreaFieldProps = {
    name: string;
    label: string;
    placeholder?: string;
    /** Shown under the field, always visible (a placeholder disappears as soon as you type). */
    hint?: string;
    isRequired?: boolean;
};

/** A labelled multi-line field, always on the full width. */
function TextAreaField({ name, label, placeholder, hint, isRequired = false }: TextAreaFieldProps) {
    const hintId = hint ? `${name}-hint` : undefined;
    return (
        <div className="field full">
            <label htmlFor={name}>{label}{isRequired && " *"}</label>
            <textarea id={name} name={name} placeholder={placeholder} required={isRequired}
                aria-describedby={hintId} />
            {hint && <small id={hintId} className="hint">{hint}</small>}
        </div>
    );
}

type ChoiceListProps = {
    name: string;
    type: "radio" | "checkbox";
    options: readonly Option[];
    isRequired?: boolean;
    onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
};

/**
 * Choices drawn as pills: a real input (hidden by the CSS, still reachable with the keyboard)
 * followed by its label. Checkboxes share one name, so the server receives a list.
 */
function ChoiceList({ name, type, options, isRequired = false, onChange }: ChoiceListProps) {
    return (
        <div className="choices">
            {options.map((option) => {
                const id = `${name}-${option.value}`;
                return (
                    <span key={option.value}>
                        <input type={type} id={id} name={name} value={option.value}
                            required={isRequired} onChange={onChange} />
                        <label htmlFor={id}>{option.label}</label>
                    </span>
                );
            })}
        </div>
    );
}

/**
 * The two member statuses, as large cards with an "i" button that shows a one-line explanation.
 * The button sits next to the label, not inside it: a button inside a label is invalid HTML,
 * and tapping it would also tick the status.
 */
function StatusChoices({ onChange }: { onChange: (event: ChangeEvent<HTMLInputElement>) => void }) {
    const [openHint, setOpenHint] = useState<string | null>(null);

    return (
        <div className="status-choices">
            {MEMBER_STATUSES.map((option) => {
                const id = `requested_status-${option.value}`;
                const hintId = `${id}-hint`;
                const isHintOpen = openHint === option.value;
                return (
                    <div key={option.value} className={isHintOpen ? "status-option bubble-open" : "status-option"}>
                        <input type="radio" id={id} name="requested_status" value={option.value} required
                            aria-describedby={hintId} onChange={onChange} />
                        <label htmlFor={id}>
                            <strong>{option.label}</strong>
                            <span id={hintId} className="bubble">{option.hint}</span>
                        </label>
                        <button type="button" className="info" aria-label={`C'est quoi, ${option.label.toLowerCase()} ?`}
                            aria-expanded={isHintOpen} aria-controls={hintId}
                            onClick={() => setOpenHint(isHintOpen ? null : option.value)}>
                            i
                        </button>
                    </div>
                );
            })}
        </div>
    );
}
