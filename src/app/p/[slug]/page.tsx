import { outlets, feedback } from '@/data/outlets';
import { Botanicals } from '@/components/Botanicals';
import { BathTimer } from '@/components/BathTimer';
import { Turntable } from '@/components/Turntable';
import { articles, journalPath } from '@/data/journal';
import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Logo, Paw } from '@/components/ui/Brand';
import { ProductLinks } from '@/components/ProductLinks';
import { site } from '@/config/site';
import { audience, bottle, exposure, instructions, searchTitle, volume, productImage, productPath, products, productTitle } from '@/data/products';
import { formulaGuide } from '@/data/formulaGuide';
import { TelegramLink } from '@/components/TelegramLink';
import { supportUrl } from '@/config/site';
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
  const title = searchTitle(product) + ' | PUSHII';
  const description = product.intro;
  const images = [{ url: bottle(product), width: volume(product) === 250 ? 388 : 529, height: 1100, alt: productTitle(product) }];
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
  const toilet = p.pet === 'cat' ? 'Лоток или пелёнка' : 'Пелёнка или лоток';
  const outlet = outlets[p.sku];
  const reviews = feedback.filter(review => review.sku === p.sku);
  const guide = formulaGuide(p);
  const [story, extra] = articles.filter(item => item.sku === p.sku);
  const heading = p.kind === 'train'
    ? (p.pet === 'cat' ? 'Спрей для приучения котят к лотку' : 'Спрей для приучения щенков к пелёнке')
    : p.kind === 'parasite' ? 'Шампунь для отпугивания блох и клещей' : p.name;
  const article = `${p.sku}-${volume(p)}`;
  const schema = {
    '@context': 'https://schema.org', '@type': 'Product',
    name: searchTitle(p), sku: article, gtin13: p.gtin, description: p.intro,
    brand: { '@type': 'Brand', name: 'PUSHII' },
    image: site.url + bottle(p), url: site.url + productPath(p),
  };
  const related = products.filter(other => other.pet === p.pet && other.sku !== p.sku);
  return <div className={styles.page} data-kind={p.kind}>
    <a className="skip-link" href="#main">Перейти к содержимому</a>
    <header className={styles.header}><div className={`container ${styles.bar}`}>
      <a href="/" aria-label="PUSHII — на главную"><Logo width={128}/></a>
      <a href="/#care" className={styles.catalogLink}>Все средства</a>
      <TelegramLink sku={p.sku}/>
    </div></header>
    <main id="main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}/>
      <section className={styles.hero} aria-labelledby="title">
        <div className={`container ${styles.heroInner}`}>
          <div className={styles.heroCopy}>
            <p className={styles.pet}><Paw/>{audience[p.pet]}</p>
            <h1 id="title">{heading}{(p.kind === 'daily' || p.kind === 'deter') && <span className="sr-only"> {audience[p.pet].toLowerCase()}</span>}</h1>
            <p className={styles.intro}>{p.intro}</p>
            <nav aria-label="На странице средства" className={styles.shortcuts}>
              <a className="button button-dark" href="#how">Как применять</a>
              <a className={styles.mobileCatalog} href="/#care">Все средства</a><a href="#turntable">Флакон в 3D</a><a href="#formula">Что внутри</a><a href="#questions">Вопросы</a><a href="#details">Состав</a>
              {outlet?.available && <a href={`https://www.ozon.ru/product/${outlet.id}/`} target="_blank" rel="noopener noreferrer">Купить на Ozon</a>}
            </nav>
          </div>
          <div className={styles.stage}>
            <div className={styles.halo}/>
            <Image className={styles.character} src={productImage(p)} width={600} height={600} alt=""/>
            <Image className={styles.bottle} src={bottle(p)} width={spray ? 529 : 388} height={1100} alt={`Флакон PUSHII. ${productTitle(p)}`} priority/>
            <div className={styles.measure}><strong>{volume(p)} мл</strong>
              {spray ? <span>3–5 нажатий<br/>{p.kind === 'train' ? 'на лоток или пелёнку' : 'на место метки'}</span>
                : <span>С 3 месяцев<br/>{p.kind === 'parasite' ? <>Оставить на <span className={styles.time}>{exposure(p)}</span></> : 'Смыть после вспенивания'}</span>}
            </div>
          </div>
        </div>
      </section>
      <Turntable sku={p.sku}/>
      <div className={`container ${styles.guide}`}>
        <section id="how" className={styles.how}><h2>Как применять</h2>
          {spray && <div className={styles.target}>
            <span>Куда нанести</span>
            <strong>{p.kind === 'train' ? toilet : 'Очищенное место метки'}</strong>
          </div>}
          {p.kind === 'deter' && <p className={styles.test}>Сначала проверьте спрей на незаметном участке поверхности.</p>}
          <ol>{instructions(p).map(step => <li key={step}>{step}</li>)}</ol>
          {p.kind === 'deter' && <div className={styles.extra}>
            <h3>{p.pet === 'cat' ? 'Если кошка царапает мебель или трогает растения' : 'Если собака грызёт обувь или мебель'}</h3>
            <p>{p.pet === 'cat' ? 'Сделайте 3–4 нажатия на выбранный участок обивки или стены. Для защиты растений направьте распылитель на край горшка или кашпо и сделайте 3–4 нажатия.' : 'Обработайте участок, который собака грызёт. Достаточно 2–3 нажатий на распылитель.'}</p>
          </div>}
          {p.kind === 'parasite' && <BathTimer min={p.pet === 'cat' ? 2 : 3}/>}
          <div className={styles.caution}><strong>Обратите внимание</strong><p>{spray
            ? 'Не распыляйте средство на питомца. Избегайте попадания в глаза. При первом использовании учитывайте возможную индивидуальную чувствительность к компонентам.'
            : 'Только для наружного применения. Применяйте с трёх месяцев. Избегайте попадания в глаза и на слизистые.'}</p>
            {p.kind === 'parasite' && <p>Шампунь не является лекарственным средством.</p>}
            {spray && <p>Если питомец промахнулся, спокойно уберите за ним. Наказание может его напугать.</p>}
          </div>
        </section>
        <div className={styles.side}>
          <div><h3>Видеоинструкция · 16 секунд</h3>
            <video aria-label={`Видеоинструкция без звука. ${productTitle(p)}`} poster={`/how/${p.sku.toLowerCase()}.jpg`} controls playsInline preload="none" width="960" height="600" src={`/how/${p.sku.toLowerCase()}.mp4`}/>
          </div>
        <aside className={styles.note}>
          <Image src={`/visuals/guides/${illustration}.webp`} width={640} height={426} alt="" className={styles.scene}/>
          <div className={styles.noteCopy}><h2>{p.tip.title}</h2><p>{p.tip.text}</p></div>
        </aside>
        </div>
      </div>
      <section className={styles.formula} id="formula" aria-labelledby="formula-title">
        <div className={`container ${styles.spread}`}>
          <Botanicals sku={p.sku} src={bottle(p)}/>
          <div className={styles.chapter}>
            <p className={styles.kicker}>Энциклопедия PUSHII</p>
            <h2 id="formula-title">{guide.title}</h2>
            {guide.parts.map(([label, copy], i) => <details key={label} open={i === 0}>
              <summary>{label}</summary><p>{copy}</p>
            </details>)}
            <a href="#details">Посмотреть полный состав</a>
          </div>
        </div>
        <div className={`container ${styles.study}`}>
          <div><p className={styles.kicker}>Что выяснили учёные</p><h3>{guide.question}</h3></div>
          <div><p>{guide.finding}</p><p>{guide.limit}</p>
            <a href={guide.url} referrerPolicy="no-referrer">{guide.source}</a>
          </div>
        </div>
      </section>
      <section id="questions" className={styles.questions} aria-labelledby="questions-title">
        <div className={`container ${styles.questionsInner}`}>
          <div><h2 id="questions-title">{spray ? 'Вопросы о спрее' : 'Вопросы о шампуне'}</h2>
            <a className={styles.ask} href={supportUrl(p.sku)}>Задать вопрос в Telegram</a>
          </div>
          <div className={styles.answers}>{p.questions.map(({ question, answer }, index) =>
            <details key={question} open={index === 0}><summary>{question}</summary><p>{answer}</p></details>
          )}</div>
        </div>
      </section>
      {reviews.length > 0 && <section className="container section"><h2>Отзывы владельцев</h2>
        {reviews.map((review,i) => <figure key={i}>
          {review.photo && <Image src={review.photo} alt={review.alt ?? ''} width={480} height={480}/>}
          <blockquote>{review.text}</blockquote><figcaption>{review.author}</figcaption>
        </figure>)}
      </section>}
      {story && <div className="container"><a href={journalPath(story.slug)} className={styles.article}>
        <Image src={story.image} width={640} height={426} alt={story.alt}/>
        <div><strong>Журнал PUSHII</strong><h2>{story.title}</h2><p>{story.intro}</p><span className="text-link">Читать статью</span></div>
      </a>
        {extra && <p><a className="text-link" href={journalPath(extra.slug)}>{extra.title}</a></p>}
      </div>}
      <div className={`container ${styles.bottom}`}>
        <section id="details" className={styles.details}><h2>О средстве</h2>
          <dl className={styles.facts}>
            <div><dt>Объём</dt><dd>{volume(p)} мл</dd></div>
            <div><dt>Артикул</dt><dd>{article}</dd></div>
            <div><dt>Страна производства</dt><dd>Россия</dd></div>
            <div><dt>Срок годности</dt><dd>36 месяцев</dd></div>
          </dl>
          <details open><summary>Полный состав</summary><p>{p.ingredients}</p></details>
          <details><summary>Как хранить</summary><p>Храните при температуре от +2 до +30 °C в защищённом от света и недоступном для детей месте. Дату окончания срока годности смотрите на флаконе.</p></details>
          <details><summary>Как задать вопрос о флаконе</summary><p><a href={supportUrl(p.sku)}>Напишите в Telegram</a> и расскажите, что случилось. Можно приложить фото флакона. Название средства мы уже увидим.</p></details>
        </section>
        <section className={styles.related}><h2>Ещё для {p.pet === 'cat' ? 'кошек' : 'собак'}</h2><ProductLinks items={related}/></section>
      </div>
    </main>
    <footer className={styles.footer}><div className={`container ${styles.bar}`}><a href="/" aria-label="PUSHII — на главную"><Logo width={110}/></a><a href={supportUrl(p.sku)}>Написать в Telegram</a><a href="/privacy/">Конфиденциальность и cookie</a></div></footer>
  </div>;
}
