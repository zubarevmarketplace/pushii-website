import Image from 'next/image';
import { Paw } from '../ui/Brand';
import { SoftWave } from '../ui/SoftWave';
import styles from './Landing.module.css';

export function About() {
  return <section id="about" tabIndex={-1} className={styles.about} aria-labelledby="about-heading"><SoftWave id="about" lilac className={styles.aboutWave}/><div className={`container ${styles.aboutInner}`}>
    <div className={styles.aboutHeading}><p className="eyebrow">О PUSHII</p><h2 id="about-heading">Как появились восемь флаконов</h2>
      <Image className={styles.bath} src="/visuals/after-bath.webp" width={1536} height={1024} alt="Корги отряхивается в ванне, а котёнок греется в полотенце"/>
    </div>
    <div className={styles.story}><p className={styles.storyLead}>Когда в одной руке мокрый пёс, а в другой шампунь, хочется сразу понять, тот ли флакон вы взяли.</p>
    <p>Мы начали с четырёх задач. Искупать питомца, подобрать шампунь для отпугивания паразитов, показать место для туалета или отучить оставлять метки. Для каждой задачи выбрали пару средств, по одному для кошек и собак.</p>
    <p>Мы примеряли этикетки на объёмные модели и проверяли, что видно на изогнутой поверхности. Так на лицевой стороне каждого флакона рядом с названием появился свой герой. Даже у двух похожих шампуней легко различить кота и пса.</p>
    <p>А то, что трудно прочитать на мокром флаконе, вынесли на сайт. Наведите камеру на QR-код, чтобы открыть короткую инструкцию, рассмотреть состав или задать вопрос о своём средстве.</p>
    <a className="text-link" href="/journal/">Читать журнал PUSHII</a></div>
  </div></section>;
}

export function Principles() {
  return <section className={`container ${styles.principles}`} aria-labelledby="principles-heading"><h2 id="principles-heading">Наш подход</h2><div className={styles.principleGrid}>
    <div><span className={styles.principleIcon} aria-hidden="true">♡</span><h3>Доступный уход</h3><p>Стремимся сделать средства для обычной заботы о питомце доступной покупкой.</p></div>
    <div><span className={styles.principleIcon}><Paw/></span><h3>Опыт производителя</h3><p>Работаем с командой, которая специализируется на косметике для животных.</p></div>
    <div><span className={styles.principleIcon} aria-hidden="true">✓</span><h3>Понятный выбор</h3><p>Объясняем назначение средств и способ применения простым языком.</p></div>
  </div></section>;
}
