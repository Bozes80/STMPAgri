import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, Search, ChevronDown, MoreHorizontal } from "lucide-react";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import SearchDialog from "@/components/SearchDialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Sheet, SheetContent, SheetTrigger, SheetClose, SheetTitle,
} from "@/components/ui/sheet";
import { NAV_LINKS_SECONDARY } from "@/lib/constants";
import { useMenu } from "@/hooks/useMenu";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { resolveImageUrl } from "@/lib/media";

function toTestId(label) {
  return label
    .normalize("NFD").replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}

const linkClass =
  "px-3 py-2 text-sm font-medium text-foreground/80 rounded-md transition-colors hover:text-[#0E7A3A] dark:hover:text-[#A8D45A] hover:bg-[#0E7A3A]/5";

// Détecte les liens externes (http/https)
const isExternal = (url) => /^https?:\/\//i.test(url || "");

function NavLink({ to, label, target }) {
  if (isExternal(to)) {
    return (
      <a href={to} target={target || "_self"} rel="noreferrer"
         data-testid={`nav-${toTestId(label)}`} className={linkClass}>{label}</a>
    );
  }
  return (
    <Link to={to || "/"} target={target || "_self"}
      data-testid={`nav-${toTestId(label)}`} className={linkClass}>{label}</Link>
  );
}

// Au-delà de 7 rubriques, les suivantes sont rangées dans « Plus » pour ne pas surcharger l'en-tête.
const MAX_INLINE_NAV = 7;

function DesktopNav({ tree }) {
  const inline = tree.slice(0, MAX_INLINE_NAV);
  const overflow = tree.slice(MAX_INLINE_NAV);
  return (
    <nav className="hidden lg:flex items-center gap-1" data-testid="main-nav">
      {inline.map((item) => (
        item.children?.length ? (
          <DropdownMenu key={item.id}>
            <DropdownMenuTrigger asChild>
              <button data-testid={`nav-${toTestId(item.label)}`}
                className={`${linkClass} inline-flex items-center gap-1`}>
                {item.label}
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-72">
              <DropdownMenuLabel>{item.label}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {item.url && (
                <>
                  <DropdownMenuItem asChild>
                    <Link to={item.url} data-testid={`nav-${toTestId(item.label)}-all`} className="cursor-pointer font-medium">
                      Voir tout
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              )}
              {item.children.map((child) => (
                <DropdownMenuItem key={child.id} asChild>
                  {isExternal(child.url) ? (
                    <a href={child.url} target={child.target || "_self"} rel="noreferrer"
                      data-testid={`nav-child-${toTestId(child.label)}`} className="cursor-pointer">
                      {child.label}
                    </a>
                  ) : (
                    <Link to={child.url || "/"} target={child.target || "_self"}
                      data-testid={`nav-child-${toTestId(child.label)}`} className="cursor-pointer">
                      {child.label}
                    </Link>
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <NavLink key={item.id} to={item.url} label={item.label} target={item.target} />
        )
      ))}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button aria-label="Plus" data-testid="nav-plus"
            className={`${linkClass} inline-flex items-center gap-1 text-foreground/60`}>
            <MoreHorizontal className="h-4 w-4" />
            <span className="hidden xl:inline text-xs">Plus</span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          {overflow.map((item) => (
            <DropdownMenuItem key={item.id} asChild>
              {isExternal(item.url) ? (
                <a href={item.url} target={item.target || "_self"} rel="noreferrer"
                  data-testid={`nav-plus-${toTestId(item.label)}`} className="cursor-pointer">{item.label}</a>
              ) : (
                <Link to={item.url || "/"} target={item.target || "_self"}
                  data-testid={`nav-plus-${toTestId(item.label)}`} className="cursor-pointer">{item.label}</Link>
              )}
            </DropdownMenuItem>
          ))}
          {overflow.length > 0 && <DropdownMenuSeparator />}
          {NAV_LINKS_SECONDARY.map((l) => (
            <DropdownMenuItem key={l.to} asChild>
              <Link to={l.to} data-testid={`nav-plus-${toTestId(l.label)}`} className="cursor-pointer">
                {l.label}
              </Link>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </nav>
  );
}

export default function Header() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { tree } = useMenu("main");
  const { settings } = useSiteSettings();
  const headerCfg = settings?.header || {};
  const hasBgImage = !!headerCfg.background_image;
  const hasBgColor = !!headerCfg.background_color;
  const headerStyle = {
    ...(hasBgColor ? { backgroundColor: headerCfg.background_color } : {}),
    ...(hasBgImage ? {
      backgroundImage: `url(${resolveImageUrl(headerCfg.background_image)})`,
      backgroundSize: "cover", backgroundPosition: "center",
    } : {}),
  };
  const headerClasses = `sticky top-0 z-50 border-b border-border${hasBgImage || hasBgColor ? "" : " glass-header bg-background/80"}`;

  return (
    <header className={headerClasses} style={headerStyle} data-testid="site-header">
      <div className="container-stmp flex items-center justify-between h-16 md:h-20">
        <Link to="/" aria-label="Accueil STMP Agri" data-testid="header-home-link">
          <Logo size={40} src={headerCfg.logo_url} />
        </Link>

        <DesktopNav tree={tree} />

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" aria-label="Recherche" data-testid="search-open-btn"
            onClick={() => setSearchOpen(true)}>
            <Search className="h-5 w-5" />
          </Button>
          <ThemeToggle />
          <Button asChild data-testid="header-quote-cta"
            className="hidden md:inline-flex bg-[#F2D400] text-[#1F2937] font-bold hover:bg-[#d9be00]">
            <Link to="/devis">Demander un devis</Link>
          </Button>

          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Menu" data-testid="mobile-menu-btn">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[360px] overflow-y-auto">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <div className="mb-8 mt-2">
                <Logo size={38} src={headerCfg.logo_url} />
              </div>
              <nav className="flex flex-col gap-1">
                {tree.map((item) => (
                  <div key={item.id} className="py-0.5">
                    <SheetClose asChild>
                      {isExternal(item.url) ? (
                        <a href={item.url} target={item.target || "_self"} rel="noreferrer"
                          className="px-3 py-3 text-base font-medium rounded-md hover:bg-[#0E7A3A]/5 hover:text-[#0E7A3A] block">
                          {item.label}
                        </a>
                      ) : (
                        <Link to={item.url || "/"} target={item.target || "_self"}
                          className="px-3 py-3 text-base font-medium rounded-md hover:bg-[#0E7A3A]/5 hover:text-[#0E7A3A] block">
                          {item.label}
                        </Link>
                      )}
                    </SheetClose>
                    {item.children?.length > 0 && (
                      <div className="ml-3 border-l border-border pl-3 mt-1 space-y-0.5">
                        {item.children.map((c) => (
                          <SheetClose asChild key={c.id}>
                            {isExternal(c.url) ? (
                              <a href={c.url} target={c.target || "_self"} rel="noreferrer"
                                className="px-3 py-2 text-sm text-muted-foreground rounded-md hover:bg-[#0E7A3A]/5 hover:text-[#0E7A3A] block">
                                {c.label}
                              </a>
                            ) : (
                              <Link to={c.url || "/"} target={c.target || "_self"}
                                className="px-3 py-2 text-sm text-muted-foreground rounded-md hover:bg-[#0E7A3A]/5 hover:text-[#0E7A3A] block">
                                {c.label}
                              </Link>
                            )}
                          </SheetClose>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                <div className="mt-4 pt-4 border-t border-border">
                  <p className="px-3 text-xs uppercase tracking-widest text-muted-foreground mb-1">Plus</p>
                  {NAV_LINKS_SECONDARY.map((l) => (
                    <SheetClose asChild key={l.to}>
                      <Link to={l.to}
                        className="px-3 py-2 text-sm text-muted-foreground rounded-md hover:bg-[#0E7A3A]/5 hover:text-[#0E7A3A] block">
                        {l.label}
                      </Link>
                    </SheetClose>
                  ))}
                </div>

                <Button data-testid="mobile-quote-cta"
                  className="mt-6 bg-[#F2D400] text-[#1F2937] font-bold hover:bg-[#d9be00]"
                  onClick={() => { setMenuOpen(false); navigate("/devis"); }}>
                  Demander un devis
                </Button>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </header>
  );
}
