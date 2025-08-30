import styles from './FieldComponent.module.css';
import {ReactNode} from "react";

export interface FieldComponentPropsI {
  label?: ReactNode;
  value?: ReactNode;
}

export function FieldComponent(props: FieldComponentPropsI) {
  const { label, value } = props;

  return (
    <div className={styles.container}>
      <div className={styles.label}>{label}</div>
      <div className={styles.value}>{value}</div>
    </div>
  );
}