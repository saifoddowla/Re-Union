import Navbar from './Navbar';
import Footer from './Footer';

// Wraps public-facing pages with the global nav + footer.
export default function SiteShell({ children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
