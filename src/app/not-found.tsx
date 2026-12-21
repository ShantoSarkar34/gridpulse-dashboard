import Link from "next/link";

export default function NotFound() {
    return (
        <div className="rounded-lg border border-line bg-surface p-5">
            <h1 className="mb-1 text-lg font-semibold">Page not found</h1>
            <Link href="/" className="text-sm text-watch underline">Go to the overview</Link>
        </div>
    );
}