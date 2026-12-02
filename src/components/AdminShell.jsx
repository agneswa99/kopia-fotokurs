import { useState } from 'react'

const navigationItems = [
  { key: 'overview', label: 'Översikt', icon: 'house', target: '#overview' },
  { key: 'bookings', label: 'Bokningar', icon: 'calendar-days', target: '#bookningar' },
  { key: 'workshops', label: 'Workshoppar', icon: 'camera', target: '#workshops' },
  { key: 'participants', label: 'Deltagare', icon: 'user-group', target: '#deltagare' },
  { key: 'settings', label: 'Inställningar', icon: 'settings', target: '#overview' },
]

const sidebarLogoImages = [
  { src: '/assets/admin/upper-left-corner.svg', className: 'admin-logo-upper' },
  { src: '/assets/admin/light-sparkle.svg', className: 'admin-logo-spark' },
  { src: '/assets/admin/lower-right-corner.svg', className: 'admin-logo-lower' },
]

export function AdminShell({ activeItem = null, children }) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="admin-page">
      <aside className="admin-sidebar">
        <AdminBrand />
        <AdminNavigation activeItem={activeItem} />
        <button className="admin-nav-item admin-logout" type="button" disabled>
          <img src="/assets/admin/logout.svg" alt="" />
          <span>Logga ut</span>
        </button>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-title">
            <button
              className="admin-menu-toggle"
              type="button"
              aria-label={menuOpen ? 'Stäng meny' : 'Öppna meny'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <img src="/assets/admin/menu.svg" alt="" />
            </button>
            <span>Admin</span>
          </div>
          <span className="admin-avatar" aria-hidden="true">AE</span>
          {menuOpen && (
            <div className="admin-mobile-menu">
              <AdminNavigation
                activeItem={activeItem}
                onNavigate={() => setMenuOpen(false)}
              />
            </div>
          )}
        </header>
        {children}
      </div>
    </div>
  )
}

function AdminBrand() {
  return (
    <div className="admin-brand" aria-label="Ljusrum">
      <span className="admin-brand-mark" aria-hidden="true">
        {sidebarLogoImages.map((image) => (
          <img key={image.src} src={image.src} className={image.className} alt="" />
        ))}
      </span>
      <span>LJUSRUM</span>
    </div>
  )
}

function AdminNavigation({ activeItem, onNavigate }) {
  return (
    <div className="admin-navigation" role="navigation" aria-label="Administratörsmeny">
      {navigationItems.map((item) => {
        const current = item.key === activeItem
        return (
          <a
            className={`admin-nav-item${current ? ' is-current' : ''}`}
            key={item.key}
            href={`/admin${item.target}`}
            aria-current={current ? 'page' : undefined}
            onClick={onNavigate}
          >
            <img src={`/assets/admin/${item.icon}.svg`} alt="" />
            <span>{item.label}</span>
          </a>
        )
      })}
    </div>
  )
}
