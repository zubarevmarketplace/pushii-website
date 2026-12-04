import Image from '../ui/ResponsiveImage';
import { Arrow } from '../ui/Brand';
import styles from './Landing.module.css';

export function PetWorld() {
  return <section className={`container ${styles.petWorld}`} aria-label="Для кого мы создаём PUSHII">
    <a href="#care-dog" className={`${styles.petTile} ${styles.dogTile}`}><div><span className={styles.tileEyebrow}>Вся нежность — им</span><h2>Для собак</h2><span className={styles.tileLink}>Средства для собак <Arrow/></span></div><Image src="/visuals/dog-v2.webp" width={900} height={600} alt="Радостный джек-рассел-терьер" sizes="(max-width: 767px) 310px, (max-width: 1023px) 285px, (max-width: 1199px) 325px, 380px"/></a>
    <a href="#care-cat" className={`${styles.petTile} ${styles.catTile}`}><div><span className={styles.tileEyebrow}>И их независимых друзей</span><h2>Для кошек</h2><span className={styles.tileLink}>Средства для кошек <Arrow/></span></div><Image src="/visuals/cat-v2.webp" width={900} height={600} alt="Любопытный полосатый кот поднимает лапу" sizes="(max-width: 767px) 255px, (max-width: 900px) 235px, (max-width: 1023px) 285px, (max-width: 1199px) 325px, 380px"/></a>
  </section>;
}
