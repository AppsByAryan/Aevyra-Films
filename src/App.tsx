import { MotionConfig } from 'motion/react';
import { AevyraAiProvider } from './components/AevyraAiContext';
import { AevyraAiWidget } from './components/AevyraAiWidget';
import { Layout } from './components/Layout';
import { PageTransition } from './components/MotionPrimitives';
import { RouterProvider, useRouter } from './components/RouterContext';
import { AboutPage } from './pages/AboutPage';
import { AiConciergePage } from './pages/AiConciergePage';
import { ContactPage } from './pages/ContactPage';
import { FilmDetailPage } from './pages/FilmDetailPage';
import { FilmsPage } from './pages/FilmsPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { StoriesPage } from './pages/StoriesPage';
import { WatchPage } from './pages/WatchPage';

function RouteView() {
  const { route, pathname } = useRouter();

  const renderPage = () => {
    switch (route.name) {
      case 'home':
        return <HomePage />;
      case 'films':
        return <FilmsPage selectedGenre={route.genre} />;
      case 'film-detail':
        return <FilmDetailPage slug={route.slug} />;
      case 'watch':
        return <WatchPage />;
      case 'stories':
        return <StoriesPage initialEntrySlug={route.entrySlug} />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      case 'ai':
        return <AiConciergePage />;
      case 'not-found':
      default:
        return <NotFoundPage />;
    }
  };

  return <PageTransition routeKey={pathname}>{renderPage()}</PageTransition>;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider>
        <AevyraAiProvider>
          <Layout>
            <RouteView />
          </Layout>
          <AevyraAiWidget />
        </AevyraAiProvider>
      </RouterProvider>
    </MotionConfig>
  );
}
