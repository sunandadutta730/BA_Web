const footerLinks = ["All", "Desk", "Kitchen", "Light", "Textile"];

export default function Footer({ onCategorySelect }) {
  return (
    <footer className="border-t border-[#e3e0d8] bg-[#f3f1eb]">
      <div className="mx-auto grid max-w-[1000px] gap-9 px-5 py-9 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr] lg:px-0 lg:py-11">
        <div>
          <a href="#catalog" className="inline-flex items-center gap-2 text-sm font-semibold tracking-tight text-[#191916]">
            <span className="size-[18px] rotate-45 border border-[#191916]" aria-hidden="true" />
            Fieldstore
          </a>
          <p className="mt-3 max-w-xs text-xs leading-5 text-[#77746e]">
            Thoughtful objects for slower, more considered everyday living.
          </p>
        </div>

        <div>
          <h2 className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#77746e]">Explore</h2>
          <ul className="mt-3 space-y-2">
            {footerLinks.map((link) => (
              <li key={link}>
                <button type="button" onClick={() => onCategorySelect(link)} className="text-xs text-[#34332f] transition hover:text-[#888174]">
                  {link === "All" ? "Shop all" : link === "Light" ? "Lighting" : link === "Textile" ? "Textiles" : link}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#77746e]">Need a hand?</h2>
          <p className="mt-3 text-xs leading-5 text-[#77746e]">Questions about an order or a product?</p>
          <p className="mt-1 text-xs text-[#191916]">Our team is here to help.</p>
        </div>
      </div>

      <div className="border-t border-[#e3e0d8]">
        <div className="mx-auto flex max-w-[1000px] flex-col gap-2 px-5 py-4 text-[10px] text-[#77746e] sm:flex-row sm:items-center sm:justify-between lg:px-0">
          <span>© {new Date().getFullYear()} Fieldstore. All rights reserved.</span>
          <span>Made by <a href="https://github.com/sunandadutta730" target="_blank" rel="noopener noreferrer" className="text-[#191916] hover:underline">sunandadutta730</a>.</span>
        </div>
      </div>
    </footer>
  );
}
