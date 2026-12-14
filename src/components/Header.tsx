import { useState } from 'react';
import { LogOut, Menu, Search, Settings, ShoppingCart, User, X } from 'lucide-react';

interface HeaderProps {
  cartCount: number;
  activeView: 'home' | 'product' | 'auth' | 'profile';
  customerName: string | null;
  onNavigateHome: (sectionId?: string) => void;
  onSearchClick: () => void;
  onOpenCart: () => void;
  onOpenAuthOrProfile: () => void;
  onOpenRegister: () => void;
  onLogout: () => void;
}

export function Header({
  cartCount,
  activeView,
  customerName,
  onNavigateHome,
  onSearchClick,
  onOpenCart,
  onOpenAuthOrProfile,
  onOpenRegister,
  onLogout,
}: HeaderProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const handleNav = (sectionId?: string) => {
    setMobileNavOpen(false);
    onNavigateHome(sectionId);
  };

  return (
    <header className="sticky top-0 z-30 bg-light-primary text-light-on-primary border-b border-light-primary-container">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 text-light-on-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary-container rounded-xs whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="w-7 h-7 md:w-8 md:h-8 rounded-sm bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
            <Settings className="w-[18px] h-[18px] md:w-5 md:h-5" aria-hidden="true" />
          </span>
          <span className="font-headline text-[18px] md:text-[24px] leading-none font-semibold tracking-tight text-light-on-primary">
            SPARES OUT
          </span>
        </button>

        {/* Zone 2: Primary Navigation Links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className={`text-[14px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer hover:text-light-secondary-container ${
              activeView === 'home' ? 'text-light-on-primary' : 'text-light-on-primary-container'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleNav('categories')}
            className={`text-[14px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer hover:text-light-secondary-container ${
              activeView === 'product' ? 'text-light-on-primary' : 'text-light-on-primary-container'
            }`}
          >
            Categories
          </button>
          <button
            type="button"
            onClick={() => handleNav('about')}
            className="text-[14px] font-semibold text-light-on-primary-container hover:text-light-on-primary whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => handleNav('contact')}
            className="text-[14px] font-semibold text-light-on-primary-container hover:text-light-on-primary whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer"
          >
            Contact
          </button>
        </nav>

        {/* Zone 3: Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileNavOpen(false);
              onSearchClick();
            }}
            aria-label="Search spare parts"
            className="inline-flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-sm bg-light-primary-container text-light-on-primary border border-light-outline-variant/25 hover:border-light-secondary-container transition-colors duration-150 cursor-pointer"
          >
            <Search className="w-[18px] h-[18px] md:w-5 md:h-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Shopping cart (${cartCount} items)`}
            className="relative inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 h-9 md:h-10 rounded-sm bg-light-primary-container text-light-on-primary border border-light-outline-variant/25 hover:border-light-secondary-container transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingCart className="w-[18px] h-[18px] md:w-5 md:h-5" aria-hidden="true" />
            <span className="text-[12px] font-medium hidden sm:inline">Cart</span>
            <span
              role="status"
              className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-mono text-[12px] font-bold tabular-nums"
            >
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileNavOpen(false);
              onOpenAuthOrProfile();
            }}
            aria-label={
              customerName ? `Customer profile for ${customerName}` : 'Sign in to your account'
            }
            className={`inline-flex items-center justify-center gap-2 px-2.5 md:px-3 h-9 md:h-10 rounded-sm bg-light-primary-container text-light-on-primary border transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'profile' || activeView === 'auth' || Boolean(customerName)
                ? 'border-light-secondary-container/75'
                : 'border-light-outline-variant/25 hover:border-light-secondary-container'
            }`}
          >
            <User className="w-[18px] h-[18px] md:w-5 md:h-5 shrink-0" aria-hidden="true" />
            <span className="text-[12px] font-medium hidden sm:inline max-w-[120px] truncate">
              {customerName ? customerName : 'Sign In'}
            </span>
          </button>

          {customerName && (
            <button
              type="button"
              onClick={onLogout}
              aria-label="Sign out"
              title="Sign out"
              className="hidden lg:inline-flex items-center justify-center w-10 h-10 rounded-sm bg-light-primary-container text-light-on-primary border border-light-outline-variant/25 hover:border-light-secondary-container transition-colors duration-150 cursor-pointer"
            >
              <LogOut className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileNavOpen}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-sm bg-light-primary-container text-light-on-primary border border-light-outline-variant/25 hover:border-light-secondary-container transition-colors duration-150 cursor-pointer"
          >
            {mobileNavOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Mobile Nav */}
      {mobileNavOpen && (
        <nav
          aria-label="Mobile navigation"
          className="px-4 pb-3 pt-1 flex flex-col gap-1 border-t border-light-primary-container bg-light-primary md:hidden"
        >
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="py-2.5 text-left text-[14px] font-semibold text-light-on-primary hover:text-light-secondary-container cursor-pointer"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleNav('categories')}
            className="py-2.5 text-left text-[14px] font-semibold text-light-on-primary-container hover:text-light-on-primary cursor-pointer"
          >
            Categories
          </button>
          <button
            type="button"
            onClick={() => handleNav('about')}
            className="py-2.5 text-left text-[14px] font-semibold text-light-on-primary-container hover:text-light-on-primary cursor-pointer"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => handleNav('contact')}
            className="py-2.5 text-left text-[14px] font-semibold text-light-on-primary-container hover:text-light-on-primary cursor-pointer"
          >
            Contact
          </button>
          <div className="mt-1 pt-2 border-t border-light-primary-container flex flex-col gap-1">
            {customerName ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    onOpenAuthOrProfile();
                  }}
                  className="py-2 text-left text-[14px] font-semibold text-light-secondary-container cursor-pointer"
                >
                  Profile ({customerName})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    onLogout();
                  }}
                  className="py-2 text-left text-[14px] font-semibold text-light-on-primary-container hover:text-light-on-primary cursor-pointer"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    onOpenAuthOrProfile();
                  }}
                  className="py-2 text-left text-[14px] font-semibold text-light-secondary-container cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    onOpenRegister();
                  }}
                  className="py-2 text-left text-[14px] font-semibold text-light-on-primary-container hover:text-light-on-primary cursor-pointer"
                >
                  Create Account
                </button>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
