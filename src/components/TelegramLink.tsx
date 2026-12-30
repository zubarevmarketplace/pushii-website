import { supportUrl } from '@/config/site';

export function TelegramLink({ sku }: { sku?: string }) {
  return <a className="telegram-link" href={supportUrl(sku)} target="_blank" rel="noopener noreferrer">
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M21.7 3.2c.9-.3 1.5.3 1.3 1.4l-3.5 15.8c-.2 1.1-.9 1.4-1.8.8L12 17l-2.8 2.7c-.3.3-.5.4-1 .4l.5-5.8L19 5.9c.4-.4-.1-.5-.6-.2L5.7 13.6 1 12.1c-1-.3-1-1 .2-1.5z"/>
    </svg>
    Написать в Telegram
  </a>;
}
