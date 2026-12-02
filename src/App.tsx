import { Layout } from './components/Layout';
import { RouterProvider, useRouter } from './components/RouterContext';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { FilmDetailPage } from './pages/FilmDetailPage';
import { FilmsPage } from './pages/FilmsPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { StoriesPage } from './pages/StoriesPage';
import { WatchPage } from './pages/WatchPage';

function RouteView() {
  const { route } = useRouter();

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
    case 'not-found':
    default:
      return <NotFoundPage />;
  }
}

export default function App() {
  return (
    <RouterProvider>
      <Layout>
        <RouteView />
      </Layout>
    </RouterProvider>
  );
}
