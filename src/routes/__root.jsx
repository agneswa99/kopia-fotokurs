import { createRootRoute, HeadContent, Outlet, useRouterState } from '@tanstack/react-router'

export const Route = createRootRoute({
  component: Layout,
  head: () => ({ meta: [{ title: 'Fotoworkshopen' }] }),
  notFoundComponent: () => <h1>Sidan finns inte</h1>,
})

function Layout() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const isLandingPage = pathname === '/' || pathname === '/workshop'
  const MainContent = isLandingPage ? 'main' : 'div'
  const contentClassName = isLandingPage
    ? 'participant-main'
    : pathname === '/admin'
      ? 'admin-route-main'
      : 'route-shell'

  return (
    <div className="site">
      <HeadContent />
      <MainContent className={contentClassName}>
        <Outlet />
      </MainContent>
    </div>
  )
}
