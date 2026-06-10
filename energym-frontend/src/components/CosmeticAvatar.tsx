import { CSSProperties } from 'react';
import { getCosmeticItem } from '../features/cosmetics';
import styles from './CosmeticAvatar.module.css';

type Props = {
  imageUrl?: string | null;
  name: string;
  size?: number;
  shape?: 'circle' | 'rounded';
  frameId?: string | null;
  crownId?: string | null;
  className?: string;
};

function getInitials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function CosmeticAvatar({
  imageUrl,
  name,
  size = 44,
  shape = 'circle',
  frameId,
  crownId,
  className = '',
}: Props) {
  const frameItem = getCosmeticItem(frameId);
  const crownItem = getCosmeticItem(crownId);
  const style = {
    ['--avatar-size' as string]: `${size}px`,
    ['--avatar-radius' as string]: shape === 'circle' ? '50%' : `${Math.max(16, Math.round(size * 0.28))}px`,
    ['--avatar-frame' as string]: frameItem?.gradient ?? 'linear-gradient(135deg, #1e293b, #0f172a)',
    ['--avatar-glow' as string]: frameItem?.glow ?? 'rgba(37, 99, 235, 0.16)',
    ['--avatar-accent' as string]: frameItem?.accent ?? 'var(--accent)',
    ['--crown-gradient' as string]: crownItem?.gradient ?? 'linear-gradient(135deg, #f8fafc, #cbd5e1)',
    ['--crown-glow' as string]: crownItem?.glow ?? 'rgba(255, 255, 255, 0.2)',
  } as CSSProperties;

  return (
    <span
      className={`${styles.shell} ${shape === 'circle' ? styles.round : styles.rounded} ${className}`}
      style={style}
    >
      <span className={styles.inner}>
        {imageUrl ? (
          <img className={styles.image} src={imageUrl} alt={name} />
        ) : (
          <span
            className={styles.fallback}
            style={{ fontSize: `${Math.max(12, Math.round(size * 0.28))}px` }}
          >
            {getInitials(name)}
          </span>
        )}
      </span>
      {frameItem ? <span className={styles.spark} /> : null}
      {crownItem?.kind === 'crown' ? (
        <span className={styles.crown} title={crownItem.title}>
          {crownItem.icon ?? '👑'}
        </span>
      ) : null}
    </span>
  );
}
