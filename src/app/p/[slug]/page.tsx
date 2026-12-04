import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Logo, Paw } from '@/components/ui/Brand';
import { ProductLinks } from '@/components/ProductLinks';
import { site } from '@/config/site';
import { audience, instructions, productImage, productPath, products, productTitle } from '@/data/products';
import styles from './product.module.css';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return products.map(product => ({ slug: product.sku.toLowerCase() }));
}

async function getProduct({ params }: Props) {
  const { slug } = await params;
  return products.find(product => product.sku.toLowerCase() === slug) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const product = await getProduct(props);
  const title = productTitle(product) + ' | PUSHII';
  const description = product.intro;
  const images = [{ url: productImage(product), width: 600, height: 600, alt: productTitle(product) }];
  return {
    title, description, alternates: { canonical: productPath(product) },
    openGraph: { type: 'website', siteName: 'PUSHII', locale: 'ru_RU', title, description, url: productPath(product), images },
    twitter: { card: 'summary', title, description, images },
  };
}

export default async function ProductPage(props: Props) {
  const p = await getProduct(props);
  const spray = p.kind === 'train' || p.kind === 'deter';
  const detailsTitle = p.formula?.title ?? 'Состав';
  const related = products.filter(other => other.pet === p.pet && other.sku !== p.sku);
  return <div className={styles.page} data-kind={p.kind}>
    <a className="skip-link" href="#main">Перейти к содержимому</a>
    <header className={styles.header}><div className={`container ${styles.bar}`}>
      <a href="/" aria-label="PUSHII — на главную"><Logo width={128}/></a>
      <a href="/#care" className={styles.catalogLink}>Все средства</a>
    </div></header>
    <main id="main">
      <section className={styles.hero} aria-labelledby="title">
        <div className={`container ${styles.heroInner}`}>
          <div className={styles.heroCopy}>
            <p className={styles.pet}><Paw/>{audience[p.pet]}</p>
            <h1 id="title">{p.name}<span className="sr-only"> {audience[p.pet].toLowerCase()}</span></h1>
            <p className={styles.intro}>{p.intro}</p>
            <a className="button button-dark" href="#how">Как применять</a>
          </div>
          <div className={styles.stage} aria-hidden="true"><div className={styles.halo}/><Image className={styles.character} src={productImage(p)} width={600} height={600} alt="" priority/></div>
        </div>
      </section>
      <div className={`container ${styles.guide}`}>
        <section id="how" className={styles.how}><h2>Как применять</h2>
          <ol>{instructions(p).map(step => <li key={step}>{step}</li>)}</ol>
          <div className={styles.caution}><strong>Обратите внимание</strong><p>{spray
            ? 'Не распыляйте средство на питомца. Избегайте попадания в глаза. При первом использовании учитывайте возможную индивидуальную чувствительность к компонентам.'
            : 'Только для наружного применения. Возрастные ограничения и частоту применения проверьте на этикетке вашего флакона.'}</p>
            {p.kind === 'parasite' && <p>Шампунь не является лекарственным средством.</p>}
            {spray && <p>Если питомец промахнулся, спокойно уберите за ним. Наказание может его напугать.</p>}
          </div>
        </section>
        <aside className={styles.note}><Paw/><h2>{p.tip.title}</h2><p>{p.tip.text}</p></aside>
      </div>
      <div className={`container ${styles.bottom}`}>
        <section className={styles.details}><h2>О средстве</h2>
          <details open><summary>{detailsTitle}</summary><p>{p.formula?.text ?? 'Полный состав указан на этикетке приучающего спрея для собак.'}</p>
            {p.formula?.title === 'Активные компоненты' && <p>Полный состав смотрите на этикетке.</p>}
          </details>
          <details><summary>Как хранить</summary><p>{p.kind === 'deter'
            ? 'Храните в защищённом от света месте, недоступном для детей. Срок годности — 36 месяцев с даты изготовления. Температура хранения указана на флаконе.'
            : p.sku === 'SP-CAT-YES' ? 'Храните при температуре от +2 до +30 °C в защищённом от света месте, недоступном для детей.'
            : 'Условия хранения, срок годности и номер партии смотрите на упаковке.'}</p></details>
        </section>
        <section className={styles.related}><h2>Ещё для {p.pet === 'cat' ? 'кошек' : 'собак'}</h2><ProductLinks items={related}/></section>
      </div>
    </main>
    <footer className={styles.footer}><div className={`container ${styles.bar}`}><a href="/" aria-label="PUSHII — на главную"><Logo width={110}/></a><a href={`mailto:${site.email}`}>Написать PUSHII</a><a href="/privacy/">Конфиденциальность и cookie</a></div></footer>
  </div>;
}
