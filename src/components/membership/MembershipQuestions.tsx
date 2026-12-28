import Link from "next/link";
import { useState, type ChangeEvent } from "react";
import { CONTACT_EMAIL } from "@/lib/contact";
import { isMinor } from "@/lib/membership/age";
import { AVAILABILITIES, DISCIPLINES, HELP_AREAS, PROFILES, REFERRAL_SOURCES } from "@/lib/membership/options";
import { ROUTES } from "@/lib/routes";
import { ChoiceGroup, StatusGroup, TextAreaField, TextField } from "./fields";

const ABOUT_PLACEHOLDER =
    "Ce que tu fais, ce que tu sais faire, ce que tu aimerais apprendre ou monter avec nous…";
const ABOUT_HINT =
    "Par exemple\u00a0: je fais du beatmaking depuis 3 ans, je filme les concerts de mes potes, " +
    "et j'aimerais apprendre à organiser des événements.";

/**
 * The questions of the membership form, in the order of the page.
 * Field `name`s are the columns of the membership_requests table.
 * It only remembers the answers that make other questions appear (age, profile, status, "Autre"):
 * the browser keeps the rest, and MembershipForm reads everything on sending.
 */
export default function MembershipQuestions() {
    const [birthDate, setBirthDate] = useState("");
    const [profile, setProfile] = useState("");
    const [status, setStatus] = useState("");
    const [isDisciplineOtherChecked, setIsDisciplineOtherChecked] = useState(false);
    const [isHelpAreaOtherChecked, setIsHelpAreaOtherChecked] = useState(false);
    const [referralSource, setReferralSource] = useState("");
    const [isImageConsentChecked, setIsImageConsentChecked] = useState(false);

    return (
        <>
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

            {isMinor(birthDate) && (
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

            <ChoiceGroup name="profile" title="Tu es…" type="radio" options={PROFILES} isRequired
                onChange={(event) => setProfile(event.target.value)}>
                {profile === "artist" && (
                    <TextField name="artist_name" label="Ton nom d'artiste" className="conditional"
                        placeholder="Ton blase, ton nom de scène, de groupe…" />
                )}
            </ChoiceGroup>

            <ChoiceGroup name="disciplines" title="Ton domaine" type="checkbox" options={DISCIPLINES}
                onChange={(event) => onOtherToggle(event, setIsDisciplineOtherChecked)}>
                {isDisciplineOtherChecked && (
                    <TextField name="disciplines_other" label="Précise ton domaine" isLabelHidden
                        className="conditional" placeholder="Précise ton domaine" />
                )}
                <TextField name="work_link" label="Un lien vers ton travail" type="url" className="field-link"
                    placeholder="Site, portfolio, Linktree, Spotify…"
                    hint="Pas tes réseaux&nbsp;: un lien pour découvrir ce que tu fais." />
            </ChoiceGroup>

            <StatusGroup onChange={(event) => setStatus(event.target.value)} />

            {status === "active_member" && (
                <div className="conditional">
                    <ChoiceGroup name="help_areas" title="Où tu pourrais donner un coup de main" type="checkbox"
                        options={HELP_AREAS}
                        onChange={(event) => onOtherToggle(event, setIsHelpAreaOtherChecked)}>
                        {isHelpAreaOtherChecked && (
                            <TextField name="help_areas_other" label="Précise où tu pourrais aider" isLabelHidden
                                className="conditional" placeholder="Précise où tu pourrais aider" />
                        )}
                    </ChoiceGroup>
                    <ChoiceGroup name="availability" title="Tes disponibilités" type="radio"
                        options={AVAILABILITIES} />
                </div>
            )}

            <div className="field-grid group">
                <TextAreaField name="about" label="Parle-nous un peu de toi" isRequired
                    placeholder={ABOUT_PLACEHOLDER} hint={ABOUT_HINT} />
                <TextAreaField name="motivation" label="Pourquoi tu veux rejoindre Conex&nbsp;?"
                    placeholder="Ce qui t'amène, ce que tu attends de nous…" />
            </div>

            <ChoiceGroup name="referral_source" title={"Comment tu nous as connus\u00a0?"} type="radio"
                options={REFERRAL_SOURCES} onChange={(event) => setReferralSource(event.target.value)}>
                {referralSource === "other" && (
                    <TextField name="referral_source_other" label="Dis-nous comment" isLabelHidden
                        className="conditional" placeholder="Dis-nous comment" />
                )}
            </ChoiceGroup>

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
                détails&nbsp;: <Link href={ROUTES.privacy}>Données personnelles</Link>.
            </p>
        </>
    );
}

/** Keeps an "Autre" checkbox's state in sync, so its "Précise…" field shows. */
function onOtherToggle(event: ChangeEvent<HTMLInputElement>, setIsOtherChecked: (isChecked: boolean) => void) {
    if (event.target.value === "other") {
        setIsOtherChecked(event.target.checked);
    }
}
