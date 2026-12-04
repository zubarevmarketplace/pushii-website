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
  const illustration = spray
    ? (p.pet === 'cat' ? 'cat-tray' : 'dog-pad')
    : (p.pet === 'cat' ? 'cat-towel' : 'dog-bath');
  const toilet = p.pet === 'cat' ? 'Лоток' : 'Пелёнка или лоток';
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
            <nav aria-label="На странице средства" className={styles.shortcuts}>
              <a className="button button-dark" href="#how">Как применять</a>
              <a href="#questions">Вопросы</a><a href="#details">Состав</a>
            </nav>
          </div>
          <div className={styles.stage} aria-hidden="true"><div className={styles.halo}/><Image className={styles.character} src={productImage(p)} width={600} height={600} alt="" priority/></div>
        </div>
      </section>
      <div className={`container ${styles.guide}`}>
        <section id="how" className={styles.how}><h2>Как применять</h2>
          {spray && <div className={styles.target}>
            <span>Куда нанести</span>
            <strong>{p.kind === 'train' ? toilet : 'Очищенное место метки'}</strong>
          </div>}
          <ol>{instructions(p).map(step => <li key={step}>{step}</li>)}</ol>
          <div className={styles.caution}><strong>Обратите внимание</strong><p>{spray
            ? 'Не распыляйте средство на питомца. Избегайте попадания в глаза. При первом использовании учитывайте возможную индивидуальную чувствительность к компонентам.'
            : 'Только для наружного применения. Возрастные ограничения и частоту применения проверьте на этикетке вашего флакона.'}</p>
            {p.kind === 'parasite' && <p>Шампунь не является лекарственным средством.</p>}
            {spray && <p>Если питомец промахнулся, спокойно уберите за ним. Наказание может его напугать.</p>}
          </div>
        </section>
        <aside className={styles.note}>
          <Image src={`/visuals/guides/${illustration}.webp`} width={640} height={426} alt="" className={styles.scene}/>
          <div className={styles.noteCopy}><h2>{p.tip.title}</h2><p>{p.tip.text}</p></div>
        </aside>
      </div>
      <section id="questions" className={styles.questions} aria-labelledby="questions-title">
        <div className={`container ${styles.questionsInner}`}>
          <div><h2 id="questions-title">{spray ? 'Вопросы о спрее' : 'Вопросы о шампуне'}</h2>
            <a className={styles.ask} href={`mailto:${site.email}?subject=${encodeURIComponent(productTitle(p) + ' · ' + p.sku)}`}>Задать свой вопрос PUSHII</a>
          </div>
          <div className={styles.answers}>{p.questions.map(({ question, answer }, index) =>
            <details key={question} open={index === 0}><summary>{question}</summary><p>{answer}</p></details>
          )}</div>
        </div>
      </section>
      <div className={`container ${styles.bottom}`}>
        <section id="details" className={styles.details}><h2>О средстве</h2>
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
