import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { site } from '@/config/site';
import { articles, journalPath, topics } from '@/data/journal';
import { bottle, products, productPath, productTitle, volume } from '@/data/products';
import { Illustration, Teasers } from '../Teasers';
import styles from '../journal.module.css';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return articles.map(({ slug }) => ({ slug }));
}

async function getStory(props: Props) {
  const { slug } = await props.params;
  return articles.find(article => article.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const story = await getStory(props);
  const title = story.title + ' | Журнал PUSHII';
  const description = story.intro;
  const url = journalPath(story.slug);
  const images = [{ url: story.image, alt: story.alt }];
  return {
    title, description, alternates: { canonical: url },
    openGraph: { type: 'article', siteName: 'PUSHII', locale: 'ru_RU', title, description, url, images },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}

export default async function StoryPage(props: Props) {
  const story = await getStory(props);
  const product = products.find(p => p.sku === story.sku)!;
  const topic = topics.find(t => t.title === story.category)!;
  const related = articles.filter(a => a.slug !== story.slug && a.sku.includes(product.pet.toUpperCase()))
    .sort((a, b) => Number(b.sku.startsWith(product.sku.slice(0, 2))) - Number(a.sku.startsWith(product.sku.slice(0, 2))))
    .slice(0, 2);
  const schema = {
    '@context': 'https://schema.org', '@type': 'Article', inLanguage: 'ru',
    headline: story.title, description: story.intro, image: site.url + story.image,
    mainEntityOfPage: site.url + journalPath(story.slug), articleSection: topic.title,
    author: { '@type': 'Organization', name: 'PUSHII', url: site.url },
    citation: story.sources.map(([, url]) => url),
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}/>
    <article>
      <header className={styles.cover}>
        <div className={`container ${styles.lead}`}>
          <div>
            <a href={`/journal/#${topic.id}`}>{topic.title}</a>
            <h1>{story.title}</h1>
            <p>{story.intro}</p>
          </div>
          <Illustration story={story} priority/>
        </div>
      </header>
      <div className={`container ${styles.columns}`}>
        <nav className={styles.contents} aria-label="В этой статье">
          <strong>В этой статье</strong>
          {story.sections.map(({ title }, index) => <a key={title} href={`#part-${index + 1}`}>{title}</a>)}
          <a href="#sources">Источники</a>
        </nav>
        <div className={styles.prose}>
          {story.sections.map(({ title, paragraphs }, index) =>
            <section key={title}>
              <h2 id={`part-${index + 1}`}>{title}</h2>
              {paragraphs.map(p => <p key={p}>{p}</p>)}
            </section>
          )}
          <aside className={styles.takeaway}>{story.takeaway}</aside>
          <a className={styles.bottle} href={productPath(product)}>
            <Image src={bottle(product)} alt="" width={volume(product) === 250 ? 388 : 529} height={1100}/>
            <div><p>Средство из статьи</p>
              <strong>{productTitle(product)}, {volume(product)} мл</strong>
              <span>Состав и инструкция</span>
            </div>
          </a>
          <section className={styles.sources}>
            <h2 id="sources">Источники</h2>
            <ul>{story.sources.map(([label, url]) => <li key={url}>
              <a href={url} referrerPolicy="no-referrer">{label}</a>
            </li>)}</ul>
          </section>
        </div>
      </div>
    </article>
    <section className={`container ${styles.shelf}`}>
      <h2>Читайте дальше</h2>
      <Teasers stories={related}/>
      <a className="text-link" href="/journal/">Все статьи журнала</a>
    </section>
  </>;
}
