import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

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
const FLEXIBLE_MIN_WIDTH = 300; // under this width, only the "compact" widget fits

let scriptLoading: Promise<TurnstileApi> | null = null;

/** Adds Turnstile's script to the page, once. After a failure, the next call tries again. */
function loadTurnstile(): Promise<TurnstileApi> {
    scriptLoading ??= new Promise<TurnstileApi>((resolve, reject) => {
        const script = document.createElement("script");
        const fail = () => {
            script.remove();
            scriptLoading = null;
            reject(new Error("Turnstile did not load"));
        };
        script.src = SCRIPT_URL;
        script.async = true;
        script.onload = () => (window.turnstile ? resolve(window.turnstile) : fail());
        script.onerror = fail;
        document.head.append(script);
    });
    return scriptLoading;
}

type Turnstile = {
    /** The element where the widget goes. It stays empty unless Cloudflare wants the visitor to click. */
    containerRef: RefObject<HTMLDivElement | null>;
    /** True while Cloudflare waits for the visitor to tick its box. */
    needsClick: boolean;
    /** The token to send with the form. Waits for it if needed; null if it does not come (10 s). */
    getToken: () => Promise<string | null>;
    /** A token works once: asks for a new one after a failed send. */
    reset: () => void;
};

/** Cloudflare's anti-robot check, which gives a token that the server verifies (lib/security/turnstile.ts). */
export function useTurnstile(): Turnstile {
    const containerRef = useRef<HTMLDivElement>(null);
    const widgetRef = useRef<{ remove: () => void; reset: () => void } | null>(null);
    const tokenRef = useRef<string | null>(null);
    /** Set while getToken is waiting. No timeout while the visitor has a box to tick. */
    const waitingRef = useRef<{ resolve: (token: string | null) => void; timeout?: number } | null>(null);
    const needsClickRef = useRef(false);
    const [needsClick, setNeedsClick] = useState(false);

    const stopWaiting = useCallback((token: string | null) => {
        clearTimeout(waitingRef.current?.timeout);
        waitingRef.current?.resolve(token);
        waitingRef.current = null;
    }, []);

    const updateNeedsClick = useCallback((isNeeded: boolean) => {
        needsClickRef.current = isNeeded;
        setNeedsClick(isNeeded);
        if (isNeeded) {
            clearTimeout(waitingRef.current?.timeout);
        }
    }, []);

    const showWidget = useCallback(async () => {
        const turnstile = await loadTurnstile().catch(() => null); // blocked or offline: getToken will give null
        const container = containerRef.current;
        if (!turnstile || !container || widgetRef.current) {
            return;
        }
        const widgetId = turnstile.render(container, {
            sitekey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
            language: "fr",
            theme: "light",
            size: container.clientWidth < FLEXIBLE_MIN_WIDTH ? "compact" : "flexible",
            appearance: "interaction-only",
            "response-field": false,
            callback: (token: string) => {
                tokenRef.current = token;
                stopWaiting(token);
            },
            // Turnstile then asks for a new token by itself.
            "expired-callback": () => {
                tokenRef.current = null;
            },
            "before-interactive-callback": () => updateNeedsClick(true),
            "after-interactive-callback": () => updateNeedsClick(false),
        });
        widgetRef.current = {
            remove: () => turnstile.remove(widgetId),
            reset: () => turnstile.reset(widgetId),
        };
    }, [stopWaiting, updateNeedsClick]);

    useEffect(() => {
        void showWidget();
        return () => {
            widgetRef.current?.remove();
            widgetRef.current = null;
            tokenRef.current = null;
            stopWaiting(null);
        };
    }, [showWidget, stopWaiting]);

    const getToken = useCallback(() => {
        if (tokenRef.current) {
            return Promise.resolve(tokenRef.current);
        }
        void showWidget(); // does nothing if it is already there
        return new Promise<string | null>((resolve) => {
            const timeout = needsClickRef.current
                ? undefined
                : window.setTimeout(() => stopWaiting(null), TOKEN_TIMEOUT_MS);
            waitingRef.current = { resolve, timeout };
        });
    }, [showWidget, stopWaiting]);

    const reset = useCallback(() => {
        tokenRef.current = null;
        widgetRef.current?.reset();
    }, []);

    return { containerRef, needsClick, getToken, reset };
}
