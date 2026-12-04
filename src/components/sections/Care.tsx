import { audience, products } from '@/data/products';
import { ProductLinks } from '../ProductLinks';
import styles from './Landing.module.css';

export function Care() {
  return <section id="care" tabIndex={-1} className={`container section ${styles.care}`} aria-labelledby="care-heading">
    <div className={styles.sectionHeading}><h2 id="care-heading">Средства PUSHII</h2><p>Выберите средство, чтобы посмотреть инструкцию, компоненты и советы по уходу.</p></div>
    <div className={styles.catalog}>
      {(['cat', 'dog'] as const).map(pet => <section key={pet} id={`care-${pet}`} aria-labelledby={`title-${pet}`}>
        <h3 id={`title-${pet}`}>{audience[pet]}</h3>
        <ProductLinks items={products.filter(product => product.pet === pet)}/>
      </section>)}
    </div>
  </section>;
}
