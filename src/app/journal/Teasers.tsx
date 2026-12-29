import Image from 'next/image';
import { journalPath, articles } from '@/data/journal';
import styles from './journal.module.css';

type Story = typeof articles[number];

export function Illustration({ story, priority = false }: { story: Story; priority?: boolean }) {
  const guide = story.image.includes('/guides/');
  const portrait = story.image.includes('/products/');
  return <div className={styles.art} data-pet={story.sku.includes('CAT') ? 'cat' : 'dog'}>
    <Image src={story.image} alt={story.alt} width={guide ? 640 : portrait ? 600 : 900}
      height={guide ? 426 : 600} priority={priority}/>
  </div>;
}

export function Teasers({ stories }: { stories: Story[] }) {
  return <div className={styles.teasers}>
    {stories.map(story =>
      <a className={styles.teaser} key={story.slug} href={journalPath(story.slug)}>
        <Illustration story={story}/>
        <div>
          <h3>{story.title}</h3>
          <p>{story.intro}</p>
        </div>
      </a>
    )}
  </div>;
}
