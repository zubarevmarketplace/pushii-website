import { TelegramLink } from '@/components/TelegramLink';
import { Paw } from '../ui/Brand';
import { SoftWave } from '../ui/SoftWave';
import styles from './Landing.module.css';

export function Contact() {
  return <section id="contacts" tabIndex={-1} className={styles.contact} aria-labelledby="contact-heading">
    <SoftWave id="contact" lilac className={styles.contactWave}/>
    <div className={`container ${styles.contactInner}`}>
      <div className={styles.contactCopy}><p className="eyebrow">С любовью, PUSHII</p><h2 id="contact-heading">Есть вопрос?</h2><p>Нужна помощь с выбором или что-то не так со средством? Напишите нам в Telegram. Можно приложить фото или видео. Ответим в том же чате.</p>
        <TelegramLink/>
      </div>
      <div className={styles.brandSculpture} aria-hidden="true"><div className={styles.sculptureBase}/><div className={styles.sculptureHeart}>♡</div><div className={styles.sculpturePaw}><Paw/></div><p>Больше заботы.<br/>Больше счастливых хвостов.</p></div>
    </div>
  </section>;
}

