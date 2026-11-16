
import Sidebar from "./Sidebar.jsx";
import Topbar from "./Topbar.jsx";
import PWAUpdatePrompt from "../ui/PWAUpdatePrompt.jsx";

function AppLayout({
  activePage,
  search,
  onSearchChange,
  onClearSearch,
  mobileMenuOpen,
  onCloseMobileMenu,
  onOpenMobileMenu,
  onNotification,
  notice,
  onDismissNotice,
  userEmail,
  onSignOut,
  children,
}) {
  return (
    <div className="app-shell">
      <Sidebar
        mobileMenuOpen={mobileMenuOpen}
        onClose={onCloseMobileMenu}
        userEmail={userEmail}
        onSignOut={onSignOut}
      />

      {mobileMenuOpen && (
        <button
          className="mobile-overlay"
          aria-label="Cerrar menú"
          onClick={onCloseMobileMenu}
        />
      )}

      <main className="main-content">
        <Topbar
          activePage={activePage}
          search={search}
          onSearchChange={onSearchChange}
          onClearSearch={onClearSearch}
          onOpenMobileMenu={onOpenMobileMenu}
          onNotification={onNotification}
        />

        <div className="page-content">
          {notice && (
            <div className="notice">
              <span>{notice}</span>
              <button
                onClick={onDismissNotice}
                aria-label="Cerrar aviso"
              >
                ×
              </button>
            </div>
          )}

          {children}
        </div>
      </main>

      <PWAUpdatePrompt />
    </div>
  );
}

export default AppLayout;
