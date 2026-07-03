import { Link } from "@tanstack/react-router";
import logoWhite from "@/assets/gravitas-logo-white.svg";

export function GravitasHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 lg:px-10">
        <Link to="/" className="flex items-center gap-3">
          <img src={logoWhite} alt="Gravitas" className="h-7 w-auto" />
        </Link>
        <nav className="hidden items-center gap-8 md:flex">
          <Link
            to="/founding-members"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Founding Members
          </Link>
          <Link
            to="/affiliates"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Affiliates
          </Link>
          <Link
            to="/white-label"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            White Label
          </Link>
        </nav>
        <div className="flex items-center gap-3">
          <Link
            to="/auth"
            className="hidden text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
          >
            Sign in
          </Link>
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center rounded-md border border-primary/40 bg-primary/10 px-4 py-2 text-sm font-medium text-primary transition-all hover:bg-primary/20 hover:shadow-glow"
          >
            Partner Portal
          </Link>
        </div>
      </div>
    </header>
  );
}
