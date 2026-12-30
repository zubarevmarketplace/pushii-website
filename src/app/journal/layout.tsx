import { Logo } from '@/components/ui/Brand';
import { TelegramLink } from '@/components/TelegramLink';
import { supportUrl } from '@/config/site';
import styles from './journal.module.css';

export default function JournalLayout({ children }: { children: React.ReactNode }) {
  return <>
    <a className="skip-link" href="#main">Перейти к содержимому</a>
    <header className={`container ${styles.nav}`}>
      <a href="/" aria-label="PUSHII на главную"><Logo width={120}/></a>
      <nav aria-label="Навигация по журналу">
        <a href="/journal/">Журнал</a>
        <a href="/#care">Средства</a>
      </nav>
      <TelegramLink/>
    </header>
    <main id="main" className={styles.main}>{children}</main>
    <footer className={styles.footer}>
      <div className={`container ${styles.nav}`}>
        <a href="/" aria-label="PUSHII на главную"><Logo width={100}/></a>
        <a href={supportUrl()}>Написать в Telegram</a>
        <a href="/privacy/">Конфиденциальность и cookie</a>
      </div>
    </footer>
  </>;
}
