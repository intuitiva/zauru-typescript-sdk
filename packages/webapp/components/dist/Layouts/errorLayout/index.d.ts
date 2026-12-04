export declare const ErrorLayout: ({ from, isRootLevel, error: parentError, onError, reportErrors, title, message, }: {
    from?: string;
    isRootLevel?: boolean;
    error?: Error;
    onError?: (error: Error, meta: {
        from?: string;
    }) => void;
    /** Default true. POSTs to `/api/client-errors` unless `onError` is passed. */
    reportErrors?: boolean;
    /** Heading. Defaults to "¡Ups!". */
    title?: string;
    /** Replaces the message derived from the error. */
    message?: string;
}) => import("react/jsx-runtime").JSX.Element | null;
