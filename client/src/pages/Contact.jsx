import { Link } from 'react-router-dom';
import { BRAND, OPERATOR } from '../brand';
import { useDocumentTitle } from './Home';
import { STATIC_PAGES } from '../seoRoutes';

// The publisher's contact page. Google Play's News policy requires one on the
// website and in the app (mobile/lib/screens/contact_screen.dart mirrors it).
export default function Contact() {
  useDocumentTitle(STATIC_PAGES['/contact'].title, { description: STATIC_PAGES['/contact'].description });
  const mail = `mailto:${BRAND.supportEmail}`;
  return (
    <div className="shell legal">
      <h1>Contact us</h1>
      <p>
        {BRAND.name} is published by {OPERATOR.name}, doing business as {OPERATOR.dba}. Write to us
        any time; every message reaches the editors.
      </p>

      <h2>Email</h2>
      <p style={{ fontSize: '1.15em' }}>
        <a href={mail}>{BRAND.supportEmail}</a>
      </p>

      <h2>Write to us about</h2>
      <ul>
        <li>A correction or an error in a story or summary</li>
        <li>Attribution, source or takedown requests from publishers</li>
        <li>Help with your account, the Daily Brief email or app alerts</li>
        <li>Feedback, tips and everything else</li>
      </ul>

      <h2>Publisher</h2>
      <p>
        {OPERATOR.name} d/b/a {OPERATOR.dba}
        <br />
        <a href={OPERATOR.website} target="_blank" rel="noopener noreferrer">{OPERATOR.website.replace('https://', '')}</a>
      </p>

      <p className="muted">
        Every story credits and links its original publisher. See <Link to="/about">how stories are graded</Link>,
        our <Link to="/privacy">Privacy Policy</Link> and <Link to="/terms">Terms</Link>.
      </p>
    </div>
  );
}
