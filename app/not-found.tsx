import Link from "next/link";

// Custom 404 (spec section 7). Copy is from the spec.
export default function NotFound() {
  return (
    <section className="surface-dark flex min-h-svh items-center">
      <div className="container-x">
        <p className="label text-brass-400">404</p>
        <h1 className="mt-6 max-w-[16ch]">This path leads nowhere.</h1>
        <p className="mt-6">
          <Link href="/" className="body-link font-display text-3xl italic">
            Return to the grove.
          </Link>
        </p>
      </div>
    </section>
  );
}
