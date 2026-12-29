'use client';
import Image from 'next/image';
import { useState } from 'react';
import styles from './Botanicals.module.css';

type Spot = [number, number, string, string];
const gardens: Record<string, Spot[]> = {
  'SH-CAT-DAILY': [[20,62,'Алоэ вера','В шампуне используется экстракт алоэ вера.'],[80,26,'Календула','Второй растительный экстракт в этой паре.']],
  'SH-DOG-DAILY': [[20,52,'Пижма','Экстракт пижмы входит в собачью формулу вместе с таурином.'],[78,22,'Лиственница','На этикетке указан экстракт лиственницы без уточнения части дерева.']],
  'SH-CAT-PAR': [[18,56,'Эвкалипт','В шампунь входит эфирное масло эвкалипта.'],[81,25,'Далматская ромашка','В этой формуле используется экстракт пиретрума.']],
  'SH-DOG-PAR': [[16,31,'Лаванда','Входит в пару эфирных масел с чайным деревом.'],[22,71,'Хризантема','В составе указан экстракт корейской хризантемы.']],
  'SP-CAT-YES': [[20,59,'Кошачья мята','В спрее используется экстракт растения. Дайте питомцу спокойно познакомиться с запахом.']],
  'SP-DOG-YES': [[81,25,'Кошачья мята','Этот экстракт входит в оба приучающих спрея PUSHII, включая средство для собак.']],
  'SP-CAT-NO': [[18,61,'Лимон','Эфирное масло лимона входит в спрей для кошек.'],[80,25,'Корица','В этом спрее используется экстракт корицы.']],
  'SP-DOG-NO': [[18,56,'Лимонграсс','Эфирное масло получают из душистой травы.'],[82,22,'Корица','В собачьей формуле используется эфирное масло корицы.']],
};

export function Botanicals({ sku, src }: { sku:string; src:string }) {
  const [active, select] = useState<Spot | null>(null);
  return <div className={styles.wrap}>
    <div className={styles.art} style={{backgroundImage:`url(/visuals/flora/${sku.toLowerCase()}.webp)`}}>
      <Image src={src} alt="" width={sku.startsWith('SP') ? 529 : 388} height={1100}/>
      {gardens[sku].map(spot => <button key={spot[2]} type="button" aria-label={spot[2]} aria-pressed={active===spot} style={{left:spot[0]+'%',top:spot[1]+'%'}} onClick={()=>select(active===spot?null:spot)}>{active===spot?'−':'+'}</button>)}
    </div>
    <p aria-live="polite">{active ? <><b>{active[2]}. </b>{active[3]}</> : 'Нажмите на плюс, чтобы узнать о растении.'}</p>
  </div>;
}
