import { LuCheck } from 'react-icons/lu';

import styles from '@views/gostop/styles/story.module.css';

export function PassSeal() {
  return (
    <span className={styles.seal}>
      <LuCheck aria-hidden="true" strokeWidth={4} className="size-2.5" />
    </span>
  );
}
