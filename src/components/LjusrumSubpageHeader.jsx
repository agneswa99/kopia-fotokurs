import { Link } from '@tanstack/react-router'
import { LjusrumHeader } from './LjusrumHeader'
import './LjusrumSubpageHeader.css'

export function LjusrumSubpageHeader({ backTo, breadcrumb }) {
  return (
    <header className="ljusrum-subpage-header">
      <LjusrumHeader showBrand={false} />
      <nav className="ljusrum-subpage-back" aria-label="Tillbaka">
        <Link to={backTo}>
          <img src="/assets/ljusrum/chevron-left.svg" alt="" />
          <span>Tillbaka</span>
        </Link>
      </nav>
      <p className="ljusrum-subpage-breadcrumb">{breadcrumb}</p>
    </header>
  )
}
