import { createContext, useContext, type ChangeEvent, type ReactNode } from "react";
import { MEMBER_STATUSES, type Option } from "@/lib/membership/options";
import type { FieldErrors } from "@/lib/membership/schema";

/**
 * The building blocks of the membership form. Each one shows its own error, found by its name
 * in FieldErrorsContext, and links it to the field so that screen readers read it.
 */

/** The errors to show, by field name. Filled in by MembershipForm. */
export const FieldErrorsContext = createContext<FieldErrors>({});

type InputChangeHandler = (event: ChangeEvent<HTMLInputElement>) => void;

/** What a field needs to show its error and its hint, and to announce them. */
function useFieldMessages(name: string, hint?: string) {
    const error = useContext(FieldErrorsContext)[name]?.[0];
    const hintId = hint ? `${name}-hint` : undefined;
    const errorId = error ? `${name}-error` : undefined;
    return {
        messages: (
            <>
                {hint && <small id={hintId} className="hint">{hint}</small>}
                {error && <p id={errorId} className="field-error">{error}</p>}
            </>
        ),
        ariaProps: {
            "aria-invalid": error ? true : undefined,
            "aria-describedby": [hintId, errorId].filter(Boolean).join(" ") || undefined,
        },
    };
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
    onChange?: InputChangeHandler;
};

/** A labelled text input. The input's id is its name: there is one form per page. */
export function TextField({
    name, label, type = "text", placeholder, autoComplete, hint,
    isRequired = false, isFull = false, isLabelHidden = false, className, onChange,
}: TextFieldProps) {
    const { messages, ariaProps } = useFieldMessages(name, hint);
    const classes = ["field", isFull && "full", className].filter(Boolean).join(" ");
    return (
        <div className={classes}>
            {isLabelHidden ? null : <label htmlFor={name}>{label}{isRequired && " *"}</label>}
            <input id={name} name={name} type={type} placeholder={placeholder} autoComplete={autoComplete}
                required={isRequired} aria-label={isLabelHidden ? label : undefined}
                onChange={onChange} {...ariaProps} />
            {messages}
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
export function TextAreaField({ name, label, placeholder, hint, isRequired = false }: TextAreaFieldProps) {
    const { messages, ariaProps } = useFieldMessages(name, hint);
    return (
        <div className="field full">
            <label htmlFor={name}>{label}{isRequired && " *"}</label>
            <textarea id={name} name={name} placeholder={placeholder} required={isRequired} {...ariaProps} />
            {messages}
        </div>
    );
}

type ChoiceGroupProps = {
    name: string;
    title: string;
    /** "radio" = one answer, "checkbox" = several (they share one name, so the form gives a list). */
    type: "radio" | "checkbox";
    options: readonly Option[];
    isRequired?: boolean;
    onChange?: InputChangeHandler;
    /** What depends on this question, shown under the choices. */
    children?: ReactNode;
};

/**
 * A question with its choices drawn as pills: a real input (hidden by the CSS,
 * still reachable with the keyboard) followed by its label.
 */
export function ChoiceGroup({
    name, title, type, options, isRequired = false, onChange, children,
}: ChoiceGroupProps) {
    return (
        <Question name={name} title={title} type={type} isRequired={isRequired}
            choices={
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
            }>
            {children}
        </Question>
    );
}

/** The two member statuses, as large cards that each show a one-line explanation. */
export function StatusGroup({ onChange }: { onChange: InputChangeHandler }) {
    const name = "requested_status";
    return (
        <Question name={name} title="Ton statut de membre" type="radio" isRequired
            choices={
                <div className="status-choices">
                    {MEMBER_STATUSES.map((option) => {
                        const id = `${name}-${option.value}`;
                        return (
                            <span key={option.value}>
                                <input type="radio" id={id} name={name} value={option.value} required
                                    onChange={onChange} />
                                <label htmlFor={id}>
                                    <strong>{option.label}</strong>
                                    <span className="status-hint">{option.hint}</span>
                                </label>
                            </span>
                        );
                    })}
                </div>
            }>
            <small className="hint">Tu pourras changer de statut plus tard.</small>
        </Question>
    );
}

type QuestionProps = Pick<ChoiceGroupProps, "name" | "title" | "type" | "isRequired" | "children"> & {
    choices: ReactNode;
};

/** The frame of a question: its title, its choices, its error. */
function Question({ name, title, type, isRequired = false, choices, children }: QuestionProps) {
    const { messages, ariaProps } = useFieldMessages(name);
    const titleId = `${name}-title`;
    // "aria-invalid" and "aria-required" are only allowed on a group of radio buttons.
    const radioProps = type === "radio"
        ? { role: "radiogroup", "aria-required": isRequired, "aria-invalid": ariaProps["aria-invalid"] }
        : {};
    return (
        <fieldset className="group" aria-labelledby={titleId} aria-describedby={ariaProps["aria-describedby"]}
            {...radioProps}>
            <legend id={titleId} className="group-title">{title}{isRequired && " *"}</legend>
            {choices}
            {messages}
            {children}
        </fieldset>
    );
}
