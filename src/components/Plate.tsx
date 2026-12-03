import styles from './Plate.module.css';

export interface PlateProps {
  Tleft: number;
  Tright: number;
  L: number;
}

export default function Plate({ Tleft, Tright, L }: PlateProps) {
  return (
    <div className={styles.container}>
      <div className={styles.plate}>
        <div className={styles.axis} />
      </div>

      <span className={styles.labelLeft}>
        T<sub>left</sub>={Tleft}°C
      </span>

      <span className={styles.labelRight}>
        T<sub>right</sub>={Tright}°C
      </span>

      <span className={styles.labelLength}>
        L={L}m
      </span>

      <span className={styles.labelOrigin}>0</span>

      <span className={styles.caption}>Fig. 1</span>
    </div>
  );
}
