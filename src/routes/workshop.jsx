import { createFileRoute, Link } from '@tanstack/react-router'
import { LjusrumHeader } from '../components/LjusrumHeader'
import './workshop.css'

export const Route = createFileRoute('/workshop')({
  component: Workshop,
  head: () => ({ meta: [{ title: 'Workshops · Ljusrum' }] }),
})

const details = [
  { icon: 'level.svg', label: 'Nivå:', value: 'Nybörjare' },
  { icon: 'clock.svg', label: 'Tid:', value: 'Kl. 10–15.' },
  { icon: 'price.svg', label: 'Pris:', value: '1 200 kr inklusive moms.' },
  { icon: 'location.svg', label: 'Plats:', value: 'Ljusrum fotostudio på Södermalm i Stockholm och utomhus i närheten.' },
  { icon: 'group.svg', label: 'Gruppstorlek:', value: 'Högst 10 deltagare.' },
]

const included = ['Handledning', 'Övningsmaterial', 'Fika']

function InfoItem({ icon, label, value }) {
  return (
    <div className="workshop-info-item">
      <img src={`/assets/ljusrum/${icon}`} alt="" />
      <div>
        <strong>{label}</strong>
        <p>{value}</p>
      </div>
    </div>
  )
}

function Workshop() {
  return (
    <div className="workshop-page">
      <div className="workshop-header-block">
        <LjusrumHeader showBrand={false} />
        <nav className="workshop-back-nav" aria-label="Tillbaka">
          <Link to="/">
            <img src="/assets/ljusrum/chevron-left.svg" alt="" />
            <span>Tillbaka</span>
          </Link>
        </nav>
        <p className="workshop-breadcrumb">Workshops</p>
      </div>

      <article className="workshop-card">
        <div className="workshop-top">
          <div className="workshop-hero">
            <img src="/assets/ljusrum/workshop.jpg" alt="Fotoutrustning uppställd på en ljus studioyta" />
          </div>
          <section className="workshop-about" aria-labelledby="workshop-title">
            <h1 id="workshop-title">Ta kontroll över din kamera</h1>
            <div className="workshop-divider" aria-hidden="true" />
            <p>En workshop för vuxna nybörjare som vill komma vidare från autoläget.</p>
            <p>Dagen innehåller korta genomgångar och praktiska fotoövningar, både inne och ute.</p>
            <p>Deltagarna kommer att få öva på bländare, slutartid, ISO, fokus, ljus och komposition.</p>
            <p>Inga tidigare fotokunskaper behövs.</p>
          </section>
        </div>

        <div className="workshop-divider" aria-hidden="true" />

        <div className="workshop-details">
          <div className="workshop-info-list">
            {details.map((item) => <InfoItem key={item.label} {...item} />)}
          </div>
          <section className="workshop-included" aria-labelledby="included-title">
            <h2 id="included-title">Vad ingår?</h2>
            {included.map((item) => (
              <div className="workshop-included-item" key={item}>
                <img src="/assets/ljusrum/check.svg" alt="" />
                <span>{item}</span>
              </div>
            ))}
          </section>
        </div>

        <div className="workshop-divider" aria-hidden="true" />
        <Link className="workshop-book-button" to="/bokning">Boka din plats</Link>
      </article>
    </div>
  )
}
