function SignOutIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 5H5v14h5" />
      <path d="m14 8 4 4-4 4m4-4H9" />
    </svg>
  );
}

export default function Header({ onSignOut, currentSection, onNavigate }) {
  return (
    <header className="border-b border-[#e1ded6] bg-[#f8f7f3]">
      <div className="mx-auto flex h-[76px] max-w-[1348px] items-center justify-between px-5 sm:px-8">
        <a href="#products" className="inline-flex items-center gap-2.5 text-lg font-semibold tracking-tight text-[#191916]" aria-label="Fieldstore admin home">
          <span className="size-[27px] rotate-45 border border-[#191916]" aria-hidden="true" />
          <span>Fieldstore</span>
          <span className="ml-1 bg-[#191916] px-2 py-1 text-[10px] font-semibold tracking-[0.08em] text-white">ADMIN</span>
        </a>
        <div className="flex items-center gap-3">
          <nav className="mr-2 flex items-center gap-1 sm:gap-3" aria-label="Admin sections">
            {[
              ["products", "Products"],
              ["orders", "Orders"],
              ["customers", "Customers"],
            ].map(([section, label]) => (
              <button key={section} type="button" onClick={() => onNavigate(section)} aria-current={currentSection === section ? "page" : undefined} className={"border-b px-2 py-2 text-xs transition sm:text-sm " + (currentSection === section ? "border-[#191916] font-medium text-[#191916]" : "border-transparent text-[#77746e] hover:text-[#191916]")}>{label}</button>
            ))}
          </nav>
          <button type="button" onClick={onSignOut} className="inline-flex h-[42px] items-center gap-2 border border-[#e1ded6] bg-transparent px-3 text-sm transition hover:bg-white sm:px-4">
            <SignOutIcon />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
