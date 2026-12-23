import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { LogOut, Menu, X } from 'lucide-react';

export type WorkshopTab = 'slides' | 'sort' | 'notebook' | 'speech' | 'teacher';

interface TopBarProps {
  activeTab: WorkshopTab;
  onSelectTab: (tab: WorkshopTab) => void;
  user: User | null;
  isTeacher: boolean;
  hasGmailToken: boolean;
  isSigningIn: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

const NAV_ITEMS: { id: WorkshopTab; label: string }[] = [
  { id: 'slides', label: 'Story Slides' },
  { id: 'sort', label: 'Sort Studio' },
  { id: 'notebook', label: 'Hook Diary' },
  { id: 'speech', label: 'Speech Studio' },
  { id: 'teacher', label: 'Teacher Desk' },
];

export const GoogleLogoSvg: React.FC = () => (
  <svg
    version="1.1"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 48 48"
    className="w-4 h-4 shrink-0"
    aria-hidden="true"
  >
    <path
      fill="#EA4335"
      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
    />
    <path
      fill="#4285F4"
      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
    />
    <path
      fill="#FBBC05"
      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
    />
    <path
      fill="#34A853"
      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
    />
    <path fill="none" d="M0 0h48v48H0z" />
  </svg>
);

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onSelectTab,
  user,
  isTeacher,
  hasGmailToken,
  isSigningIn,
  onSignIn,
  onSignOut,
}) => {
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (tab: WorkshopTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 bg-[#FFFDF8]/95 backdrop-blur-md border-b-2 border-[#2A1B47]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 lg:gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('slides')}
          className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#D92662] hover:text-[#2845C7] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D92662]"
        >
          PixelPop
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Workshop sections"
          className="hidden lg:flex items-center gap-7 text-sm font-semibold"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D92662] ${
                  isActive
                    ? 'border-[#D92662] text-[#2A1B47] font-bold'
                    : 'border-transparent text-[#524270] hover:text-[#2A1B47] hover:border-[#2A1B47]/40'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action (Google Sign-In / Signed-in Account) + Mobile Menu Trigger */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0 relative">
          {!user ? (
            <button
              type="button"
              onClick={onSignIn}
              disabled={isSigningIn}
              className="gsi-material-button !px-3 sm:!px-4"
            >
              <GoogleLogoSvg />
              <span className="sm:hidden">{isSigningIn ? 'Signing in...' : 'Sign in'}</span>
              <span className="hidden sm:inline">
                {isSigningIn ? 'Signing in...' : 'Sign in with Google'}
              </span>
            </button>
          ) : (
            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountOpen((prev) => !prev)}
                aria-expanded={accountOpen}
                aria-label="Account menu"
                className="inline-flex items-center gap-2.5 h-10 px-3.5 rounded-lg bg-[#FFFFFF] border-2 border-[#2A1B47] shadow-[2px_2px_0_#2A1B47] hover:bg-[#FFF0F5] text-sm font-semibold text-[#2A1B47] transition-colors whitespace-nowrap shrink-0"
              >
                <span className="w-6 h-6 rounded bg-[#D92662] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {(user.displayName || user.email || 'S').charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[120px] truncate hidden sm:inline">
                  {user.displayName || user.email?.split('@')[0]}
                </span>
              </button>

              {accountOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-lg pixel-card p-4 z-40">
                  <p className="text-sm font-bold text-[#2A1B47] truncate">
                    {user.displayName || 'Workshop Member'}
                  </p>
                  <p className="text-xs text-[#524270] truncate mt-0.5">{user.email}</p>
                  <p className="text-xs text-[#D92662] font-bold mt-2">
                    {isTeacher ? 'Teacher Account · Full Desk Access' : 'Grade 5 Student Account'}
                  </p>
                  <p className="text-xs text-[#6B5A8C] mt-1">
                    {hasGmailToken
                      ? 'Gmail send ready for this session'
                      : 'Sign in again when ready to email audio'}
                  </p>
                  <div className="mt-4 pt-3 border-t-2 border-[#EFE6D8] flex items-center justify-between gap-2">
                    {!hasGmailToken && (
                      <button
                        type="button"
                        onClick={() => {
                          setAccountOpen(false);
                          onSignIn();
                        }}
                        className="text-xs font-bold text-[#2845C7] hover:underline whitespace-nowrap"
                      >
                        Reconnect Gmail
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        onSignOut();
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D92662] hover:underline ml-auto whitespace-nowrap"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border-2 border-[#2A1B47] bg-[#FFF5E4] shadow-[2px_2px_0_#2A1B47] text-[#2A1B47] hover:bg-[#FFEAC9]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile workshop sections"
          className="lg:hidden border-t-2 border-[#2A1B47] bg-[#FFFDF8] px-4 py-3 flex flex-col gap-1.5"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#FFF0F5] border-2 border-[#2A1B47] text-[#D92662] font-bold'
                    : 'text-[#4F3D6E] hover:bg-[#FFF5E4]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
};
