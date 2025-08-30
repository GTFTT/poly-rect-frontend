import { Spinner } from 'react-bootstrap';
import styles from './LoadingScreen.module.css';

export function LoadingScreen() {
  return (
    <div className={styles.container}>
      <Spinner animation="border" role="status" />
    </div>
  );
}
