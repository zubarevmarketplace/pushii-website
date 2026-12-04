import Image from 'next/image';
import { productImage, productPath, productTitle, type Product } from '@/data/products';
import styles from './ProductLinks.module.css';

export function ProductLinks({ items }: { items: Product[] }) {
  return <ul className={styles.list}>
    {items.map(product => <li key={product.sku}>
      <a href={productPath(product)} aria-label={productTitle(product)} className={styles.link} data-kind={product.kind}>
        <span className={styles.portrait}><Image src={productImage(product)} alt="" width={100} height={100} loading="lazy"/></span>
        <span>{product.name}</span>
      </a>
    </li>)}
  </ul>;
}
