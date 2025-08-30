import styles from './InputWrapper.module.css';

export interface InputWrapperPropsI {
  label?: string
  children?: React.ReactNode
}

export function InputWrapper(props: InputWrapperPropsI) {
  const { label, children } = props;

  return (
    <div className={styles.wrapperContentContainer}>
      <div className={styles.container}>
        <div className={styles.label}>{label}</div>
        <div>{children}</div>
      </div>
    </div>
  );
}
