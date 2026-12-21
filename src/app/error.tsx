"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
    return (
        <div role="alert" className="rounded-lg border border-line bg-surface p-5">
            <h1 className="mb-1 text-lg font-semibold">This view could not be shown</h1>
            <p className="mb-3 text-sm text-muted">Try again. If it keeps failing, reload the page.</p>
            <button className="rounded bg-brand px-4 py-2 text-sm text-white" onClick={reset}>
                Try again
            </button>
        </div>
    );
}