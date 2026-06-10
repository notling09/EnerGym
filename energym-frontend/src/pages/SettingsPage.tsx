import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import styles from './SettingsPage.module.css';

function getInitials(name?: string) {
  if (!name) {
    return 'EG';
  }

  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Bild konnte nicht gelesen werden.'));
    reader.readAsDataURL(file);
  });
}

export function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [birthdate, setBirthdate] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) {
      return;
    }

    setUsername(user.username);
    setEmail(user.email);
    setBirthdate(user.birthdate ?? '');
    setHeight(user.height_cm ? String(user.height_cm) : '');
    setWeight(user.weight_kg ? String(user.weight_kg) : '');
    setProfileImage(user.profile_image ?? null);
  }, [user]);

  if (!user) {
    return null;
  }

  const handleImageChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    try {
      const dataUrl = await fileToDataUrl(file);
      setProfileImage(dataUrl);
    } catch (error: any) {
      showToast(error.message, 'error');
    }
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);

    try {
      await api.users.update({
        username,
        email,
        birthdate: birthdate || null,
        height_cm: height ? Number(height) : null,
        weight_kg: weight ? Number(weight) : null,
        profile_image: profileImage,
      });
      await refreshUser();
      showToast('Einstellungen wurden gespeichert.', 'success');
    } catch (error: any) {
      showToast(error.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page">
      <section className={`${styles.hero} fade-up`}>
        <div>
          <span className={styles.eyebrow}>Einstellungen</span>
          <h1 className="page-title">Profil und persönliche Daten</h1>
          <p className={`page-subtitle ${styles.heroSubtitle}`}>
            Hier bearbeitest du Bild, Gewicht, Grösse und Basisdaten für eine sauberere Fitness-App.
          </p>
        </div>

        <div className={styles.heroCard}>
          {profileImage ? (
            <img className={styles.heroAvatar} src={profileImage} alt={username} />
          ) : (
            <span className={styles.heroAvatarFallback}>{getInitials(username)}</span>
          )}
          <div>
            <strong>{username}</strong>
            <p>{email}</p>
          </div>
        </div>
      </section>

      <section className={`${styles.layout} fade-up-2`}>
        <div className={`card ${styles.sideCard}`}>
          <div className={styles.previewCard}>
            {profileImage ? (
              <img className={styles.previewAvatar} src={profileImage} alt={username} />
            ) : (
              <span className={styles.previewFallback}>{getInitials(username)}</span>
            )}
            <div>
              <h2>{username}</h2>
              <p>Level {user.level} · {user.points} Punkte</p>
            </div>
          </div>

          <div className={styles.sideMetric}>
            <div>
              <strong>{user.stats.workoutsThisWeek}</strong>
              <span>Workouts diese Woche</span>
            </div>
          </div>
          <div className={styles.sideMetric}>
            <div>
              <strong>{user.stats.pointsThisWeek}</strong>
              <span>Punkte diese Woche</span>
            </div>
          </div>

          <button type="button" className={`btn btn-ghost ${styles.themeAction}`} onClick={toggleTheme}>
            {theme === 'dark' ? 'Light Mode aktivieren' : 'Dark Mode aktivieren'}
          </button>
        </div>

        <form className={`card ${styles.formCard}`} onSubmit={handleSave}>
          <div className={styles.formHeader}>
            <div>
              <span className={styles.eyebrow}>Bearbeiten</span>
              <h2 className={styles.formTitle}>Persönliche Daten</h2>
            </div>

            <label className={styles.uploadButton}>
              Profilbild hochladen
              <input type="file" accept="image/*" onChange={handleImageChange} />
            </label>
          </div>

          <div className={styles.grid}>
            <label className={styles.field}>
              <span>Benutzername</span>
              <input value={username} onChange={(event) => setUsername(event.target.value)} required />
            </label>

            <label className={styles.field}>
              <span>E-Mail</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>

            <label className={styles.field}>
              <span>Geburtsdatum</span>
              <input
                type="date"
                value={birthdate}
                onChange={(event) => setBirthdate(event.target.value)}
              />
            </label>

            <label className={styles.field}>
              <span>Grösse in cm</span>
              <input
                type="number"
                min="120"
                max="240"
                value={height}
                onChange={(event) => setHeight(event.target.value)}
              />
            </label>

            <label className={styles.field}>
              <span>Gewicht in kg</span>
              <input
                type="number"
                min="35"
                max="220"
                step="0.1"
                value={weight}
                onChange={(event) => setWeight(event.target.value)}
              />
            </label>
          </div>

          <p className={styles.helperText}>
            Diese Angaben helfen später bei Ernährung, Kalorien und persönlicher Darstellung.
          </p>

          <div className={styles.actions}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Speichern…' : 'Änderungen speichern'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
