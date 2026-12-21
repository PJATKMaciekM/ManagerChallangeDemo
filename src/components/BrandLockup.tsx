import logoMark from '../assets/logo-solution-mark.png'

/** Logo Solution + nazwa produktu (nagłówek ciemnego pulpitu). */
export function BrandLockup() {
    return (
        <div className="flex min-w-0 items-center gap-4">
            <img
              src={logoMark}
              alt="Solution"
              className="h-11 w-auto shrink-0 rounded-md"
            />
            <div className="min-w-0">
                <p className="font-[family-name:var(--font-display)] text-lg leading-none font-semibold">
                    AI Manager Challenge
                </p>
                <p className="mt-2 text-sm text-[var(--desk-text-secoundary)]">
                    Przestrzeń pracy managera
                </p>
            </div>
        </div>
    )
}