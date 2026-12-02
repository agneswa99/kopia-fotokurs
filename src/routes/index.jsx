import { createFileRoute } from '@tanstack/react-router'
import { LjusrumHeader } from '../components/LjusrumHeader'
import './index.css'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  return (
    <div className="ljusrum-home">
      <LjusrumHeader />
      <div className="ljusrum-main">
        <div className="ljusrum-hero">
          <picture>
            <source media="(min-width: 768px) and (max-width: 1099px)" srcSet="/assets/ljusrum/hero-tablet.jpg" />
            <img src="/assets/ljusrum/hero.png" alt="En hand som rör vid ljuset i en mörk bild" />
          </picture>
        </div>
        <section className="ljusrum-info-card" id="workshop" aria-labelledby="welcome-title">
          <div className="ljusrum-welcome">
            <h1 id="welcome-title">Välkommen till Ljusrum!</h1>
            <p>Vi erbjuder fotoworkshoppar för dig som vill utforska, utveckla och inspireras av fotografering.</p>
          </div>
          <div className="ljusrum-divider" aria-hidden="true" />
          <div className="ljusrum-workshop">
            <h2>Ta kontroll över din kamera</h2>
            <p>En fotoworkshop för nybörjare i Stockholm. Läs mer och hitta en ledig plats att boka.</p>
          </div>
          <div className="ljusrum-divider" aria-hidden="true" />
          <a className="ljusrum-book-button" href="/workshop">Läs mer och boka</a>
          <div className="ljusrum-social">
            <p>Följ oss på våra sociala medier</p>
            <div className="ljusrum-social-icons" aria-label="Sociala medier">
              <span aria-label="Instagram"><img src="/assets/ljusrum/instagram.svg" alt="" /></span>
              <span aria-label="Facebook"><img src="/assets/ljusrum/facebook.svg" alt="" /></span>
              <span aria-label="TikTok"><img src="/assets/ljusrum/tiktok.svg" alt="" /></span>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
