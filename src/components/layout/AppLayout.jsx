import Sidebar from "./Sidebar.jsx";
import Topbar from "./Topbar.jsx";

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
  primaryColor,
  children,
}) {
  return (
    <div
      className="app-shell"
      style={{
        "--color-primary": primaryColor,
        "--color-primary-hover": `color-mix(in srgb, ${primaryColor} 85%, black)`,
        "--color-primary-light": `color-mix(in srgb, ${primaryColor} 70%, white)`,
        "--color-primary-soft": `color-mix(in srgb, ${primaryColor} 8%, white)`,
        "--color-primary-glow": `color-mix(in srgb, ${primaryColor} 18%, transparent)`,
      }}
    >
      <Sidebar
        mobileMenuOpen={mobileMenuOpen}
        onClose={onCloseMobileMenu}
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
    </div>
  );
}

export default AppLayout;