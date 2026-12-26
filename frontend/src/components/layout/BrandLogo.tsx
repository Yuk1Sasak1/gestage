export function BrandLogo({ className }: { className?: string }) {
    return (
        <img
            src={`${import.meta.env.BASE_URL}gestage-logo.svg`}
            alt="Gestage"
            width={635}
            height={202}
            className={className}
        />
    )
}
