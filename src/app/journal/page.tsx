import type { Metadata } from 'next';
import Image from 'next/image';
import { site } from '@/config/site';
import { articles, journalPath, topics } from '@/data/journal';
import { Teasers } from './Teasers';
import styles from './journal.module.css';

const title = 'Журнал PUSHII об уходе за кошками и собаками';
const description = 'Как приучить котёнка к лотку и щенка к пелёнке, чем мыть питомца и как читать состав шампуня. Пошаговые советы и разбор исследований.';
const url = '/journal/';
const images = [{ url: articles[0].image, alt: articles[0].alt }];

export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { type: 'website', siteName: 'PUSHII', locale: 'ru_RU', title, description, url, images },
  twitter: { card: 'summary_large_image', title, description, images },
};

export default function Journal() {
  const collection = {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, description, inLanguage: 'ru',
    url: site.url + url,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: articles.map((story, i) => ({
        '@type': 'ListItem', position: i + 1, name: story.title, url: site.url + journalPath(story.slug),
      })),
    },
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collection).replace(/</g, '\\u003c') }}/>
    <div className={styles.cover}>
      <div className={`container ${styles.spread}`}>
        <div>
          <h1>Журнал PUSHII</h1>
          <p>Как приучить котёнка к лотку, познакомить щенка с пелёнкой и выбрать шампунь для первого купания.</p>
        </div>
        <div className={styles.friends} aria-hidden="true">
          <Image src="/visuals/products/sh-dog-daily.webp" width={600} height={600} alt="" priority/>
          <Image src="/visuals/products/sh-cat-daily.webp" width={600} height={600} alt="" priority/>
        </div>
      </div>
    </div>
    <nav aria-label="Рубрики" className={`container ${styles.topics}`}>
      {topics.map(topic => <a href={`#${topic.id}`} key={topic.id}>{topic.title}</a>)}
    </nav>
    <div className="container">
      {topics.map(topic =>
        <section key={topic.id} className={styles.shelf} aria-labelledby={topic.id}>
          <h2 id={topic.id}>{topic.title}</h2>
          <Teasers stories={articles.filter(story => story.category === topic.title)}/>
        </section>
      )}
    </div>
  </>;
}
