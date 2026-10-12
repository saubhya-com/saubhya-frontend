import { IG, TT } from "@/data/site";
import { Icon } from "./Pic";

// The parts every page shares: the icon sprite, the header and the footer. `home` = the one-page home, where the nav
// links are in-page anchors; on a kurti page the same links go back to that section of the home page.
export const ext = { target: "_blank", rel: "noopener" } as const;

// green WhatsApp badge on a photo, so it is clear before the tap that the photo opens WhatsApp
export const SoldOut = () => <span className="sold-out">Sold out</span>;
export const WaDot = () => <span className="wa-dot" aria-hidden="true"><Icon id="wa" /></span>;

export function Sprite() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <symbol id="wa" viewBox="0 0 24 24"><path fill="currentColor" d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.48.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.93.95-3.48-.22-.36a9.4 9.4 0 0 1-1.44-5.02c0-5.2 4.23-9.43 9.44-9.43 2.52 0 4.89.98 6.67 2.77a9.37 9.37 0 0 1 2.76 6.67c0 5.2-4.24 9.43-9.44 9.43m8.03-17.46A11.27 11.27 0 0 0 12.05.72C5.8.72.7 5.8.7 12.07c0 2 .52 3.95 1.52 5.67L.6 23.6l6-1.57a11.33 11.33 0 0 0 5.43 1.38h.01c6.26 0 11.35-5.09 11.35-11.35 0-3.03-1.18-5.88-3.32-8.03" /></symbol>
      <symbol id="user" viewBox="0 0 24 24"><path fill="currentColor" d="M12 12.2a4.6 4.6 0 1 0 0-9.2 4.6 4.6 0 0 0 0 9.2Zm0 2.1c-4.4 0-8.3 2.3-8.3 5.3V21h16.6v-1.4c0-3-3.9-5.3-8.3-5.3Z" /></symbol>
      <symbol id="ig" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" strokeWidth="2" d="M7 2.5h10A4.5 4.5 0 0 1 21.5 7v10a4.5 4.5 0 0 1-4.5 4.5H7A4.5 4.5 0 0 1 2.5 17V7A4.5 4.5 0 0 1 7 2.5Z" /><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="17.4" cy="6.6" r="1.3" fill="currentColor" /></symbol>
      <symbol id="tt" viewBox="0 0 24 24"><path fill="currentColor" d="M16.6 2h-3.4v13.4a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .9.1V9.1a6.4 6.4 0 1 0 5.4 6.3V8.6a8 8 0 0 0 4.7 1.5V6.7a4.7 4.7 0 0 1-4.7-4.7Z" /></symbol>
      <symbol id="arrow" viewBox="0 0 16 16"><path d="M1 8h13M9 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.4" /></symbol>
      <symbol id="heart" viewBox="0 0 24 24"><path fill="currentColor" d="M12 21s-7.5-4.6-9.6-9.2C.9 8.5 3 4.5 6.9 4.5c2.2 0 3.7 1.2 5.1 3 1.4-1.8 2.9-3 5.1-3 3.9 0 6 4 4.5 7.3C19.5 16.4 12 21 12 21Z" /></symbol>
      <symbol id="close" viewBox="0 0 16 16"><path d="M2 2l12 12M14 2L2 14" fill="none" stroke="currentColor" strokeWidth="1.4" /></symbol>
    </svg>
  );
}

export function SiteHeader({ home = true }: { home?: boolean }) {
  return (
    <header id="hdr" className="on-plum">
      <div className="wrap">
        <a className="brand" href="/" aria-label="Saubhya home"><img className="badge" src="/images/wordmark-gold.png" alt="Saubhya logo" width={240} height={92} /></a>
        <nav aria-label="Main">
          <a href={`${home ? "" : "/"}#collection`}>Shop</a>
          <a href={`${home ? "" : "/"}#lookbook`}>Lookbook</a>
          <a href={`${home ? "" : "/"}#faq`}>FAQ</a>
          <a className="wa-link" href={`${home ? "" : "/"}#contact`}><Icon id="wa" />Order now</a>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter({ home = true }: { home?: boolean }) {
  return (
    <footer className="on-dark">
      <div className="wrap">
        <div className="foot-top">
          <p className="display">Premium embroidery <span className="script">kurtis.</span></p>
          <div className="foot-links">
            <a href={IG} {...ext}>Instagram</a>
            <a href={TT} {...ext}>TikTok</a>
            <a href={`${home ? "" : "/"}#contact`}>WhatsApp</a>
          </div>
        </div>
        <div className="foot-bot">
          <img className="badge" src="/images/wordmark-gold.png" alt="Saubhya" width={240} height={92} loading="lazy" />
          <span>© {new Date().getFullYear()} Saubhya · Handpicked kurtis, delivered all over Nepal</span>
        </div>
      </div>
    </footer>
  );
}
