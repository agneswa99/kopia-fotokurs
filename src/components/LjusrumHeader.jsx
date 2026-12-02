import './LjusrumHeader.css'

export function LjusrumHeader({ showBrand = true }) {
  return (
    <header className={`ljusrum-header${showBrand ? '' : ' ljusrum-header--without-brand'}`} aria-label="Ljusrum">
      <div className="ljusrum-topbar">
        <button className="ljusrum-icon-button ljusrum-menu-button" type="button" aria-label="Öppna meny">
          <img src="/assets/ljusrum/menu-mobile.svg" alt="" />
        </button>
        <button className="ljusrum-icon-button ljusrum-user-button" type="button" aria-label="Öppna användarmenyn">
          <img src="/assets/ljusrum/user-mobile.svg" alt="" />
        </button>
      </div>
      {showBrand && (
        <div className="ljusrum-brand" aria-label="Ljusrum">
          <div className="ljusrum-brand-mark" aria-hidden="true">
            <img className="ljusrum-logo-upper" src="/assets/ljusrum/logo-upper.svg" alt="" />
            <img className="ljusrum-logo-lower" src="/assets/ljusrum/logo-lower.svg" alt="" />
            <img className="ljusrum-logo-spark" src="/assets/ljusrum/logo-spark.svg" alt="" />
          </div>
          <span>LJUSRUM</span>
        </div>
      )}
    </header>
  )
}
