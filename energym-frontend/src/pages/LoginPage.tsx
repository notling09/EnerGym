import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import styles from './AuthPage.module.css';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);

    try {
      const { token } = await api.auth.login(email, password);
      await login(token);
      navigate('/');
    } catch (error: any) {
      showToast(error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.bg} />
      <div className={styles.card}>
        <div className={styles.intro}>
          <div>
            <div className={styles.logo}>
              <img className={styles.logoImage} src="/branding/energym-logo.png" alt="EnerGym Logo" />
              <div>
                <span className={styles.logoWord}>ENER</span>
                <span className={styles.logoAccent}>GYM</span>
              </div>
            </div>
            <p className={styles.tagline}>Train insane or stay the same</p>
          </div>

          <div>
            <h1 className={styles.heroTitle}>Zurück ins Training</h1>
            <p className={styles.heroText}>
              Log dich ein und mach genau dort weiter, wo du zuletzt Punkte, Workouts und Fortschritt
              gesammelt hast.
            </p>
          </div>

          <div className={styles.statRow}>
            <span className={styles.statPill}>Workout Builder</span>
            <span className={styles.statPill}>Video Fokus</span>
            <span className={styles.statPill}>Ernährung</span>
          </div>
        </div>

        <div className={styles.formPanel}>
          <h2 className={styles.title}>Willkommen zurück</h2>
          <p className={styles.sub}>Melde dich an, um weiterzumachen.</p>

          <form className={styles.form} onSubmit={submit}>
            <label className={styles.field}>
              <span>E-Mail</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="deine@email.ch"
                required
              />
            </label>

            <label className={styles.field}>
              <span>Passwort</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                required
              />
            </label>

            <button type="submit" className={`btn btn-primary ${styles.submit}`} disabled={loading}>
              {loading ? 'Lädt…' : 'Einloggen'}
            </button>
          </form>

          <p className={styles.switch}>
            Noch kein Konto? <Link to="/register">Registrieren</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
