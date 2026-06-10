import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import styles from './AuthPage.module.css';

export function RegisterPage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [birthdate, setBirthdate] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);

    try {
      const { token } = await api.auth.register({
        username,
        email,
        password,
        birthdate: birthdate || undefined,
        height_cm: height ? Number(height) : null,
        weight_kg: weight ? Number(weight) : null,
      });

      await login(token);
      showToast('Willkommen bei EnerGym!', 'success');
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
            <h1 className={styles.heroTitle}>Dein Startpunkt</h1>
            <p className={styles.heroText}>
              Erstelle dein Konto und hinterlege gleich die wichtigsten Basisdaten für Training,
              Ernährung und Fortschritt.
            </p>
          </div>

          <div className={styles.statRow}>
            <span className={styles.statPill}>Gewicht</span>
            <span className={styles.statPill}>Grösse</span>
            <span className={styles.statPill}>Geburtsdatum</span>
          </div>
        </div>

        <div className={styles.formPanel}>
          <h2 className={styles.title}>Konto erstellen</h2>
          <p className={styles.sub}>Nur die Daten, die für einen guten Start Sinn machen.</p>

          <form className={styles.form} onSubmit={submit}>
            <div className={styles.fieldGrid}>
              <label className={styles.field}>
                <span>Benutzername</span>
                <input
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="z. B. Gabriel"
                  required
                />
              </label>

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
            </div>

            <label className={styles.field}>
              <span>Passwort</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Mindestens 6 Zeichen"
                minLength={6}
                required
              />
            </label>

            <div className={styles.fieldGrid}>
              <label className={styles.field}>
                <span>Geburtsdatum</span>
                <input type="date" value={birthdate} onChange={(event) => setBirthdate(event.target.value)} />
              </label>

              <label className={styles.field}>
                <span>Grösse in cm</span>
                <input
                  type="number"
                  value={height}
                  onChange={(event) => setHeight(event.target.value)}
                  placeholder="180"
                />
              </label>
            </div>

            <label className={styles.field}>
              <span>Gewicht in kg</span>
              <input
                type="number"
                step="0.1"
                value={weight}
                onChange={(event) => setWeight(event.target.value)}
                placeholder="78"
              />
            </label>

            <p className={styles.hint}>
              Diese Werte sind optional, helfen dir aber direkt bei Makros, Ernährung und Empfehlungen.
            </p>

            <button type="submit" className={`btn btn-primary ${styles.submit}`} disabled={loading}>
              {loading ? 'Lädt…' : 'Account erstellen'}
            </button>
          </form>

          <p className={styles.switch}>
            Schon ein Konto? <Link to="/login">Einloggen</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
