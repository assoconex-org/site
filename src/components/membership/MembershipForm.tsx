"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FocusEvent, type SubmitEvent } from "react";
import { CONTACT_EMAIL } from "@/lib/contact";
import { toRequestPayload } from "@/lib/membership/payload";
import { parseMembershipRequest, type FieldErrors } from "@/lib/membership/schema";
import { FieldErrorsContext } from "./fields";
import MembershipQuestions from "./MembershipQuestions";
import { sendRequest } from "./send-request";
import { useTurnstile } from "./useTurnstile";

const NO_TOKEN_MESSAGE = `La vérification anti-robot n'a pas abouti. Réessaie, ou écris-nous à ${CONTACT_EMAIL}.`;

/**
 * The membership request form: checks the answers, sends them, says how it went.
 * The questions themselves are in MembershipQuestions.
 * A field is checked when the visitor leaves it, everything is checked again on sending,
 * and once more by the server: always with the same rules (lib/membership/schema.ts).
 */
export default function MembershipForm() {
    const [errors, setErrors] = useState<FieldErrors>({});
    /** The last error found on leaving a field: the focus is already elsewhere, so it has to be announced. */
    const [announcement, setAnnouncement] = useState("");
    const [sendError, setSendError] = useState("");
    const [isSending, setIsSending] = useState(false);
    const [isSent, setIsSent] = useState(false);
    const isPressingSubmitRef = useRef(false);
    const { containerRef, getToken, reset } = useTurnstile();

    /** Leaving a field shows its error. A field left empty is only reported on sending. */
    function handleBlur(event: FocusEvent<HTMLFormElement>) {
        // An error appearing now would push the button away from under the finger. Sending checks everything anyway.
        if (isPressingSubmitRef.current) {
            isPressingSubmitRef.current = false;
            return;
        }
        const field: Element = event.target;
        const isTextField = field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement;
        if (!isTextField || field.value.trim() === "") {
            return;
        }
        const fieldErrors = findErrors(event.currentTarget)[field.name];
        if (fieldErrors) {
            setErrors({ ...errors, [field.name]: fieldErrors });
            setAnnouncement(fieldErrors[0]);
        }
    }

    /** While the visitor corrects, the errors on screen are updated and disappear; no new one appears. */
    function handleChange(event: ChangeEvent<HTMLFormElement>) {
        const shownNames = Object.keys(errors);
        if (shownNames.length === 0) {
            return;
        }
        const currentErrors = findErrors(event.currentTarget);
        setErrors(Object.fromEntries(
            shownNames.filter((name) => currentErrors[name]).map((name) => [name, currentErrors[name]]),
        ));
        setAnnouncement("");
    }

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = event.currentTarget;
        isPressingSubmitRef.current = false;
        setSendError("");
        setAnnouncement("");

        const result = parseMembershipRequest(toRequestPayload(new FormData(form)));
        if (!result.success) {
            setErrors(result.fieldErrors);
            focusFirstError(form, result.fieldErrors);
            return;
        }

        setErrors({});
        setIsSending(true);
        const token = await getToken();
        const outcome = token
            ? await sendRequest(result.data, token)
            : { status: "failed" as const, message: NO_TOKEN_MESSAGE };
        setIsSending(false);

        if (outcome.status === "sent") {
            setIsSent(true);
            return;
        }
        reset();
        if (outcome.status === "invalid") {
            setErrors(outcome.fieldErrors);
            focusFirstError(form, outcome.fieldErrors);
        } else {
            setSendError(outcome.message);
        }
    }

    if (isSent) {
        return <ThankYou />;
    }

    return (
        <div className="form-card">
            {/* noValidate: our messages, in French and under the fields, instead of the browser's bubbles */}
            <form noValidate onSubmit={handleSubmit} onBlur={handleBlur} onChange={handleChange}>
                <FieldErrorsContext value={errors}>
                    <MembershipQuestions />
                </FieldErrorsContext>

                <div ref={containerRef} className="turnstile" />

                <div className="submit-row">
                    <button className="btn btn-dark" type="submit" disabled={isSending}
                        onPointerDown={() => { isPressingSubmitRef.current = true; }}>
                        {isSending ? "Envoi en cours…" : (
                            <>Envoyer ma demande <span className="arrow" aria-hidden="true">→</span></>
                        )}
                    </button>
                    <small className="t-note">Réponse par e-mail, en deux mois maximum.</small>
                </div>
                {sendError && <p className="send-error" role="alert">{sendError}</p>}
                <p className="visually-hidden" role="status">{announcement}</p>
            </form>
        </div>
    );
}

/** Takes the place of the form once the request is recorded. */
function ThankYou() {
    const titleRef = useRef<HTMLHeadingElement>(null);

    // The button that had the focus is gone: moves it to the title, which screen readers then read.
    useEffect(() => titleRef.current?.focus(), []);

    return (
        <div className="form-card thanks">
            <div className="script">Here to connect.</div>
            <h2 ref={titleRef} tabIndex={-1} className="t-subtitle">Demande reçue</h2>
            <p>
                Merci&nbsp;! Nous allons étudier ta demande et te répondre par e-mail. En attendant, suis-nous sur
                Instagram (@conex.events et @conex.culture) et sur TikTok (@conex.event).
            </p>
        </div>
    );
}

/** All the errors of the form as it is now, by field name. */
function findErrors(form: HTMLFormElement): FieldErrors {
    const result = parseMembershipRequest(toRequestPayload(new FormData(form)));
    return result.success ? {} : result.fieldErrors;
}

/** Puts the cursor in the first field in error, in the order of the page. */
function focusFirstError(form: HTMLFormElement, errors: FieldErrors) {
    for (const element of form.elements) {
        const isField = element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement;
        if (isField && errors[element.name]) {
            element.focus();
            return;
        }
    }
}
