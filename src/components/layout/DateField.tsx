"use client";

import { useState } from "react";

interface Props {
    label: string;
    value: string;
    min: string;
    max: string;
    onPick: (date: string) => void;
}

/** Keeps what is being typed, and applies it only once it is a date in range. */
export function DateField({ label, value, min, max, onPick }: Props) {
    const [draft, setDraft] = useState(value);
    const [applied, setApplied] = useState(value);
    if (value !== applied) {
        setApplied(value);
        setDraft(value);
    }

    return (
        <label className="grid gap-1">
            {label}
            <input
                type="date"
                className="rounded border border-white/30 bg-white px-2 py-1.5 text-sm text-ink"
                value={draft}
                min={min}
                max={max}
                onBlur={() => setDraft(value)}
                onChange={(e) => {
                    const next = e.target.value;
                    setDraft(next);
                    if (next >= min && next <= max) onPick(next);
                }}
            />
        </label>
    );
}