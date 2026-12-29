import styles from './Landing.module.css';

export function Production() {
  return <section id="production" tabIndex={-1} className={`container section ${styles.production}`} aria-labelledby="production-heading">
    <div className={styles.productionCopy}><p className="eyebrow">Сделано в России</p><h2 id="production-heading">Как делают<br/>PUSHII</h2><p>Наш российский партнёр выпускает косметику для животных больше 20 лет. На собственных линиях он готовит шампуни и спреи, разливает их по флаконам и наносит этикетки.</p><p>Мы собрали информацию с каждой этикетки на отдельной странице. Наведите камеру на QR-код флакона, чтобы открыть состав, инструкцию и советы по применению именно вашего средства.</p></div>
    <div className={styles.productionPanel}><p>Производство</p><div className={styles.productionMotto}>Больше<br/>20 лет</div><p className={styles.yearCaption}>опыта у нашего партнёра</p><div className={styles.productionSteps}><span>Изготовление</span><span>Розлив</span><span>Этикетирование</span></div></div>
  </section>;
}

