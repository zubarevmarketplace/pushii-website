import Image from 'next/image';
import { bottle, volume, productPath, productTitle, type Product } from '@/data/products';
import styles from './ProductLinks.module.css';

export function ProductLinks({ items }: { items: Product[] }) {
  return <ul className={styles.list}>
    {items.map(product => <li key={product.sku}>
      <a href={productPath(product)} aria-label={productTitle(product)} className={styles.link} data-kind={product.kind}>
        <span className={styles.portrait}><Image src={bottle(product)} alt="" width={volume(product) === 250 ? 388 : 529} height={1100} loading="lazy"/></span>
        <span>{product.name}<small>{volume(product)} мл</small></span>
      </a>
    </li>)}
  </ul>;
}
