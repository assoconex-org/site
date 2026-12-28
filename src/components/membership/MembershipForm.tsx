"use client";

import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FocusEvent, type SubmitEvent } from "react";
import { CONTACT_EMAIL } from "@/lib/contact";
import { findVisibleBlocks, toRequestPayload, type VisibleBlocks } from "@/lib/membership/payload";
import { parseMembershipRequest, type FieldErrors } from "@/lib/membership/schema";
import { FieldErrorsContext } from "./fields";
import MembershipQuestions from "./MembershipQuestions";
import { sendRequest } from "./send-request";
import { useTurnstile } from "./useTurnstile";

const HIDDEN_ERROR_MESSAGE =
    `Quelque chose ne va pas dans ta demande. Recharge la page et réessaie, ou écris-nous à ${CONTACT_EMAIL}.`;
const NO_TOKEN_MESSAGE = `La vérification anti-robot n'a pas abouti. Réessaie, ou écris-nous à ${CONTACT_EMAIL}.`;

/** Phones send the blur and the click a little after the finger is lifted. */
const CLICK_DELAY_MS = 300;

/**
 * The membership request form: checks the answers, sends them, says how it went.
 * The questions themselves are in MembershipQuestions.
 * A field is checked when the visitor leaves it, everything is checked again on sending,
 * and once more by the server: always with the same rules (lib/membership/schema.ts).
 */
export default function MembershipForm() {
    /** The questions to show. Null until the page is ready to send: the button stays disabled until then. */
    const [visibleBlocks, setVisibleBlocks] = useState<VisibleBlocks | null>(null);
    const [errors, setErrors] = useState<FieldErrors>({});
    /** The last error found on leaving a field: the focus is already elsewhere, so it has to be announced. */
    const [announcement, setAnnouncement] = useState("");
    const [sendError, setSendError] = useState("");
    const [isSending, setIsSending] = useState(false);
    const [isSent, setIsSent] = useState(false);
    const isPressingSubmitRef = useRef(false);
    /** The last answers sent and their id: the same answers sent again keep the same id. */
    const lastSentRef = useRef({ answers: "", id: "" });
    const { containerRef, needsClick, getToken, reset } = useTurnstile();

    // The form may already hold answers: typed before the page was ready, or put back by the browser on reload.
    const formRef = useCallback((form: HTMLFormElement) => {
        const readAnswers = () => setVisibleBlocks(findVisibleBlocks(new FormData(form)));
        readAnswers();
        window.addEventListener("pageshow", readAnswers);
        return () => window.removeEventListener("pageshow", readAnswers);
    }, []);

    /** Released: the click, if there is one, comes just after. */
    function handleSubmitRelease() {
        setTimeout(() => { isPressingSubmitRef.current = false; }, CLICK_DELAY_MS);
    }

    /** Shows the errors and goes to the first one. An error on a question that is not shown is said another way. */
    function showErrors(form: HTMLFormElement, fieldErrors: FieldErrors) {
        setErrors(fieldErrors);
        if (!focusFirstError(form, fieldErrors)) {
            setSendError(HIDDEN_ERROR_MESSAGE);
        }
    }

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

    /** Shows the questions that go with the answers, and updates the errors on screen; no new one appears. */
    function handleChange(event: ChangeEvent<HTMLFormElement>) {
        setVisibleBlocks(findVisibleBlocks(new FormData(event.currentTarget)));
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
            showErrors(form, result.fieldErrors);
            return;
        }

        setErrors({});
        setIsSending(true);
        const answers = JSON.stringify(result.data);
        if (answers !== lastSentRef.current.answers) {
            lastSentRef.current = { answers, id: crypto.randomUUID() };
        }
        const token = await getToken();
        const outcome = token
            ? await sendRequest(result.data, lastSentRef.current.id, token)
            : { status: "failed" as const, message: NO_TOKEN_MESSAGE };
        setIsSending(false);

        if (outcome.status === "sent") {
            setIsSent(true);
            return;
        }
        if (token) {
            reset(); // used: the next attempt needs another one
        }
        if (outcome.status === "invalid") {
            showErrors(form, outcome.fieldErrors);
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
            <form ref={formRef} noValidate onSubmit={handleSubmit} onBlur={handleBlur} onChange={handleChange}>
                <FieldErrorsContext value={errors}>
                    <MembershipQuestions visibleBlocks={visibleBlocks} />
                </FieldErrorsContext>

                {needsClick && (
                    <p className="hint" role="status">Une dernière vérification&nbsp;: coche la case ci-dessous.</p>
                )}
                <div ref={containerRef} className="turnstile" />

                <div className="submit-row">
                    <button className="btn btn-dark" type="submit" disabled={isSending || !visibleBlocks}
                        onPointerDown={() => { isPressingSubmitRef.current = true; }}
                        onPointerUp={handleSubmitRelease} onPointerCancel={handleSubmitRelease}>
                        {isSending ? "Envoi en cours…" : (
                            <>Envoyer ma demande <span className="arrow" aria-hidden="true">→</span></>
                        )}
                    </button>
                    <small className="t-note">Réponse par e-mail, en deux mois maximum.</small>
                </div>
                <noscript>
                    <p className="send-error">
                        Ce formulaire a besoin de JavaScript. Active-le, ou écris-nous à {CONTACT_EMAIL}.
                    </p>
                </noscript>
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

/** Puts the cursor in the first field in error, in the order of the page. False if none of them is shown. */
function focusFirstError(form: HTMLFormElement, errors: FieldErrors): boolean {
    for (const element of form.elements) {
        const isField = element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement;
        if (isField && errors[element.name]) {
            element.focus();
            return true;
        }
    }
    return false;
}
