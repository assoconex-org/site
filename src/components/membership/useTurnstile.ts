import { useCallback, useEffect, useRef, type RefObject } from "react";

/** The part of Turnstile's script that we use. */
type TurnstileApi = {
    render: (container: HTMLElement, options: Record<string, unknown>) => string;
    reset: (widgetId: string) => void;
    remove: (widgetId: string) => void;
};

declare global {
    interface Window {
        turnstile?: TurnstileApi;
    }
}

const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const TOKEN_TIMEOUT_MS = 10_000;

let scriptLoading: Promise<TurnstileApi> | null = null;

/** Adds Turnstile's script to the page, once. */
function loadTurnstile(): Promise<TurnstileApi> {
    scriptLoading ??= new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = SCRIPT_URL;
        script.async = true;
        script.onload = () => {
            if (window.turnstile) {
                resolve(window.turnstile);
            } else {
                reject(new Error("Turnstile is missing"));
            }
        };
        script.onerror = () => {
            script.remove();
            scriptLoading = null; // the next visit to the page tries again
            reject(new Error("Turnstile did not load"));
        };
        document.head.append(script);
    });
    return scriptLoading;
}

type Turnstile = {
    /** The element where the widget goes. It stays empty unless Cloudflare wants the visitor to click. */
    containerRef: RefObject<HTMLDivElement | null>;
    /** The token to send with the form. Waits for it if needed; null if it does not come (10 s). */
    getToken: () => Promise<string | null>;
    /** A token works once: asks for a new one after a failed send. */
    reset: () => void;
};

/** Cloudflare's anti-robot check, which gives a token that the server verifies (lib/security/turnstile.ts). */
export function useTurnstile(): Turnstile {
    const containerRef = useRef<HTMLDivElement>(null);
    const tokenRef = useRef<string | null>(null);
    const onTokenRef = useRef<((token: string) => void) | null>(null); // set while getToken is waiting
    const resetRef = useRef<() => void>(() => {});

    useEffect(() => {
        let isUnmounted = false;
        let removeWidget = () => {};

        loadTurnstile()
            .then((turnstile) => {
                if (isUnmounted || !containerRef.current) {
                    return;
                }
                const widgetId = turnstile.render(containerRef.current, {
                    sitekey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
                    language: "fr",
                    theme: "light",
                    size: "flexible",
                    appearance: "interaction-only",
                    "response-field": false,
                    callback: (token: string) => {
                        tokenRef.current = token;
                        onTokenRef.current?.(token);
                    },
                    // Turnstile then asks for a new token by itself.
                    "expired-callback": () => {
                        tokenRef.current = null;
                    },
                });
                resetRef.current = () => turnstile.reset(widgetId);
                removeWidget = () => turnstile.remove(widgetId);
            })
            .catch(() => {
                // Blocked or offline: getToken gives null, and the form explains it.
            });

        return () => {
            isUnmounted = true;
            tokenRef.current = null;
            resetRef.current = () => {};
            removeWidget();
        };
    }, []);

    const getToken = useCallback(async () => {
        if (tokenRef.current) {
            return tokenRef.current;
        }
        return new Promise<string | null>((resolve) => {
            const timeout = setTimeout(() => {
                onTokenRef.current = null;
                resolve(null);
            }, TOKEN_TIMEOUT_MS);
            onTokenRef.current = (token) => {
                clearTimeout(timeout);
                onTokenRef.current = null;
                resolve(token);
            };
        });
    }, []);

    const reset = useCallback(() => {
        tokenRef.current = null;
        resetRef.current();
    }, []);

    return { containerRef, getToken, reset };
}
