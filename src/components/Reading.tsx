import Image from 'next/image';
import { articles, journalPath } from '@/data/journal';
import styles from './Reading.module.css';

export function Reading() {
  return <section className={`container ${styles.journal}`} aria-labelledby="reading">
    <div className={styles.head}><h2 id="reading">Журнал PUSHII</h2><a className="text-link" href="/journal/">Все статьи</a></div>
    <div className={styles.stories}>
      {[articles[2],articles[0],articles[3]].map(article=><a key={article.slug} href={journalPath(article.slug)}>
        <Image src={article.image} alt={article.alt} width={640} height={426}/>
        <span>{article.category}</span><h3>{article.title}</h3>
      </a>)}
    </div>
  </section>;
}
