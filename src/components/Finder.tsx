'use client';

import { useState } from 'react';
import Image from 'next/image';
import { products, audience, bottle, volume, productPath, productTitle, type Product } from '@/data/products';
import styles from './Finder.module.css';

export function Finder() {
  const [pet, setPet] = useState<Product['pet']>('dog');
  const [task, setTask] = useState<Product['kind']>('daily');
  const choices: Record<Product['kind'], string> = {
    daily: 'Искупать питомца',
    parasite: 'Подобрать шампунь от паразитов',
    train: pet === 'cat' ? 'Приучить к лотку' : 'Приучить к пелёнке',
    deter: 'Отучить оставлять метки',
  };
  const p = products.find(item => item.kind === task && item.pet === pet)!;
  return <section id="finder" tabIndex={-1} aria-labelledby="finder-title" className={`container ${styles.wrap}`}>
    <div>
      <h2 id="finder-title">Что подобрать?</h2>
      <div className={styles.pets} role="group" aria-label="Для кого">
        {(['dog','cat'] as const).map(key => <button key={key} type="button" aria-pressed={pet === key} onClick={() => setPet(key)}>{audience[key]}</button>)}
      </div>
      <div className={styles.tasks} role="group" aria-label="Что нужно сделать">
        {(Object.keys(choices) as Product['kind'][]).map(key => <button type="button" key={key} aria-pressed={key === task} onClick={() => setTask(key)}>{choices[key]}</button>)}
      </div>
    </div>
    <div className={styles.result} data-kind={task} aria-live="polite" aria-atomic="true">
      <div className={styles.photo} style={{backgroundImage:`url(/visuals/flora/${p.sku.toLowerCase()}.webp)`}}>
        <Image key={p.sku} src={bottle(p)} alt="" width={volume(p)===250?388:529} height={1100}/>
      </div>
      <div className={styles.summary}>
        <strong>{volume(p)} мл</strong>
        <h3>{productTitle(p)}</h3>
        <a className="button button-dark" href={productPath(p)}>О средстве</a>
        <a className="text-link" href={productPath(p)+'#turntable'}>Рассмотреть в 3D</a>
      </div>
    </div>
  </section>;
}
