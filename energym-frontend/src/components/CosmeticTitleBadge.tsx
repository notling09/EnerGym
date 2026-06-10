import { CSSProperties } from 'react';
import { getCosmeticItem } from '../features/cosmetics';
import styles from './CosmeticTitleBadge.module.css';

type Props = {
  titleId?: string | null;
  size?: 'small' | 'medium';
};

export function CosmeticTitleBadge({ titleId, size = 'medium' }: Props) {
  const item = getCosmeticItem(titleId);

  if (!item || item.kind !== 'title') {
    return null;
  }

  return (
    <span
      className={`${styles.badge} ${size === 'small' ? styles.small : styles.medium}`}
      style={
        {
          ['--title-gradient' as string]: item.gradient,
          ['--title-glow' as string]: item.glow,
        } as CSSProperties
      }
    >
      {item.title}
    </span>
  );
}
