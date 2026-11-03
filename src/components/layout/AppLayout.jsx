import Sidebar from "./Sidebar.jsx";
import Topbar from "./Topbar.jsx";

function AppLayout({
  activePage,
  search,
  onSearchChange,
  onClearSearch,
  onNavigate,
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
        "--color-primary-hover": primaryColor,
        "--color-primary-light": primaryColor,
      }}
    >
      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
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