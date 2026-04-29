const { useState, useEffect, useContext, createContext, useCallback, memo } = React;
const { HashRouter, Routes, Route, NavLink, useNavigate, useLocation, Navigate } = ReactRouterDOM;
const { motion, AnimatePresence } = window.framerMotion || {};

const AuthContext = createContext();
const ThemeContext = createContext();

function useAuth() {
  return useContext(AuthContext);
}

function useTheme() {
  return useContext(ThemeContext);
}

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem('edurank_user');
    if (stored) {
      setUser(JSON.parse(stored));
    }
  }, []);

  useEffect(() => {
    if (user) {
      localStorage.setItem('edurank_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('edurank_user');
    }
  }, [user]);

  const signIn = (payload) => setUser(payload);
  const signOut = () => {
    setUser(null);
    sessionStorage.removeItem('edurank_last_route');
  };

  return <AuthContext.Provider value={{ user, signIn, signOut }}>{children}</AuthContext.Provider>;
}

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('night');

  useEffect(() => {
    const saved = localStorage.getItem('edurank_theme');
    if (saved) {
      setTheme(saved);
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('light-theme', theme === 'day');
    document.documentElement.classList.toggle('dark-theme', theme === 'night');
    localStorage.setItem('edurank_theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((current) => (current === 'day' ? 'night' : 'day'));

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
}

function CircleButton({ icon, label, onClick }) {
  return (
    <button className="theme-circle" onClick={onClick} type="button" title={label}>
      {icon}
    </button>
  );
}

function Card({ title, children, className = '' }) {
  return (
    <div className={`card ${className}`}>
      {title && <div className="card-title">{title}</div>}
      {children}
    </div>
  );
}

const FeatureCard = memo(function FeatureCard({ icon, title, desc }) {
  return (
    <motion.article className="feature-card" whileHover={{ y: -6 }} whileTap={{ scale: 0.99 }} transition={{ duration: 0.25 }}>
      <div className="feature-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{desc}</p>
    </motion.article>
  );
});

function LoadingSpinner() {
  return <div className="spinner" aria-label="Loading"></div>;
}

const LeaderboardRow = memo(function LeaderboardRow({ rank, name, elo, accuracy, tier, highlight }) {
  return (
    <motion.div className={`lb-row ${highlight ? 'highlight' : ''}`} whileHover={{ x: 12 }} transition={{ duration: 0.2 }}>
      <div className="lb-rank">{rank}</div>
      <div className="lb-name">
        <strong>{name}</strong>
        <small>{tier} · {accuracy}% accuracy</small>
      </div>
      <div className="lb-elo">{elo}</div>
    </motion.div>
  );
});

function PageTracker() {
  const location = useLocation();

  useEffect(() => {
    sessionStorage.setItem('edurank_last_route', location.pathname);
  }, [location]);

  return null;
}

function RequireAuth({ children }) {
  const auth = useAuth();
  return auth.user ? children : <Navigate to="/auth" replace />;
}

function Header() {
  const auth = useAuth();
  const theme = useTheme();
  const navigate = useNavigate();

  return (
    <motion.header className="app-header" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <div className="nav-logo">Edu<span>Rank</span></div>
      <nav className="nav-links">
        <NavLink to="/" end className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>Home</NavLink>
        <NavLink to="/about" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>About</NavLink>
        <NavLink to="/dashboard" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>Dashboard</NavLink>
      </nav>
      <div className="header-actions">
        <CircleButton icon={theme.theme === 'day' ? '☀️' : '🌙'} label={`Switch to ${theme.theme === 'day' ? 'night' : 'day'} mode`} onClick={theme.toggleTheme} />
        {auth.user ? (
          <button className="btn-secondary" type="button" onClick={auth.signOut}>Logout</button>
        ) : (
          <button className="btn-primary" type="button" onClick={() => navigate('/auth')}>Sign In</button>
        )}
      </div>
    </motion.header>
  );
}

function Footer() {
  return (
    <footer className="app-footer">
      <div>
        <div className="footer-logo">EduRank</div>
        <p>Chess.com for Students · BCA AI & Data Science</p>
      </div>
      <div className="footer-meta">Unofficial React prototype</div>
    </footer>
  );
}

const STUDENTS = [
  { name: 'Aman', elo: 1842, tier: 'Gold', accuracy: 94, streak: 12 },
  { name: 'Rohit', elo: 1720, tier: 'Gold', accuracy: 75, streak: 5 },
  { name: 'Dev', elo: 1650, tier: 'Silver', accuracy: 60, streak: 3 },
  { name: 'Vansh', elo: 1500, tier: 'Silver', accuracy: 45, streak: 1 },
  { name: 'Dhruv', elo: 1300, tier: 'Bronze', accuracy: 30, streak: 0 },
];

const FEATURES = [
  { icon: '♟', title: 'Live ELO Ranking', desc: 'Dynamic ratings that rise and fall with every quiz. Five tiers give students a living, honest grade.' },
  { icon: '⚡', title: 'Daily Challenges', desc: 'One question every day keeps your streak alive and unlocks bonus rewards.' },
  { icon: '🤖', title: 'AI Prediction', desc: 'Smart forecasting uses accuracy, streaks, and speed to estimate your next performance tier.' },
  { icon: '🔬', title: 'Match Review', desc: 'Review every match with insights on mistakes, speed, and accuracy.' },
  { icon: '⚔', title: 'Head-to-Head', desc: 'Play classmates directly and watch your rating change with each match.' },
  { icon: '📊', title: 'Teacher Dashboard', desc: 'Educators get analytics, at-risk alerts, and class performance summaries.' },
];

const pageMotion = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
  transition: { duration: 0.35, ease: 'easeOut' },
};

const PageShell = memo(({ children }) => (
  <motion.main className="page-shell" initial="initial" animate="animate" exit="exit" variants={pageMotion}>
    {children}
  </motion.main>
));

function HomePage() {
  const auth = useAuth();
  const navigate = useNavigate();

  return (
    <main className="page-shell">
      <section className="hero-section">
        <div className="hero-copy">
          <span className="hero-label">Learn. Compete. Improve.</span>
          <h1>EduRank turns quizzes into ranked matches.</h1>
          <p>Join the gamified academic platform with live ELO, daily challenges, and teacher analytics.</p>
          <div className="hero-actions">
            <button className="btn-primary" onClick={() => navigate(auth.user ? '/dashboard' : '/auth')}>Start Now</button>
            <button className="btn-secondary" onClick={() => navigate('/about')}>Learn More</button>
          </div>
        </div>
        <Card className="hero-card" title="Fast facts">
          <div className="stat-grid">
            <div><strong>94%</strong><span>Average accuracy</span></div>
            <div><strong>5</strong><span>Daily quizzes</span></div>
            <div><strong>24/7</strong><span>Live rankings</span></div>
          </div>
        </Card>
      </section>
      <section className="section feature-grid-section">
        <div className="section-heading">
          <span className="section-small">// Core Features</span>
          <h2>Everything students and teachers need</h2>
        </div>
        <div className="feature-grid">
          {FEATURES.map((feature) => <FeatureCard key={feature.title} {...feature} />)}
        </div>
      </section>
    </main>
  );
}

function AboutPage() {
  return (
    <main className="page-shell">
      <section className="section about-page">
        <div>
          <span className="section-small">// About EduRank</span>
          <h2>Gamified learning for modern classrooms.</h2>
          <p>EduRank helps learners build momentum with badges, ranks, and AI-guided feedback. Teachers receive visibility into class progress and early warning signs.</p>
        </div>
        <div className="about-grid">
          <Card title="Real-time feedback"><p>Students receive immediate insights after every quiz.</p></Card>
          <Card title="Teacher dashboards"><p>Educators monitor class progress and at-risk learners.</p></Card>
          <Card title="Peer competition"><p>Compete in safe head-to-head quiz challenges.</p></Card>
        </div>
      </section>
    </main>
  );
}

function DashboardPage() {
  const auth = useAuth();

  return (
    <main className="page-shell">
      <section className="section dashboard-hero">
        <div>
          <span className="section-small">// Dashboard</span>
          <h2>Welcome back, {auth.user?.name || 'Learner'}.</h2>
          <p>Track your current ELO, streak, and daily insights in one place.</p>
        </div>
        <div className="dashboard-meta">
          <div><strong>Last page:</strong> {sessionStorage.getItem('edurank_last_route') || '/'}</div>
          <div><strong>Saved email:</strong> {auth.user?.email || 'N/A'}</div>
        </div>
      </section>
      <section className="section dashboard-grid">
        <Card title="Current standing" className="small-card">
          <div className="stat-grid">
            <div><strong>1,842</strong><span>ELO</span></div>
            <div><strong>Gold</strong><span>Tier</span></div>
            <div><strong>12</strong><span>Streak</span></div>
          </div>
        </Card>
        <DailyInsight />
      </section>
      <section className="section leaderboard-section">
        <div className="section-heading">
          <span className="section-small">// Leaderboard</span>
          <h2>Top students this week</h2>
        </div>
        <div>
          {STUDENTS.map((student, index) => (
            <LeaderboardRow key={student.name} rank={index + 1} {...student} highlight={index === 0} />
          ))}
        </div>
      </section>
    </main>
  );
}

function AuthPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = useCallback((event) => {
    event.preventDefault();
    setError('');
    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim();

    if (!trimmedName || !trimmedEmail.includes('@') || form.password.length < 6) {
      setError('Please provide a valid name, email, and password (min 6 characters).');
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      auth.signIn({ name: trimmedName, email: trimmedEmail, elo: 1000, tier: 'Bronze' });
      navigate('/dashboard');
    }, 600);
  }, [auth, form, navigate]);

  return (
    <main className="page-shell auth-page">
      <Card className="auth-card" title="Create your EduRank account">
        <form className="auth-form" onSubmit={handleSubmit}>
          <input className="auth-field" name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" />
          <input className="auth-field" name="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email address" />
          <input className="auth-field" name="password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Password" />
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? 'Submitting …' : 'Continue'}
          </button>
          {error && <p className="error-text">{error}</p>}
        </form>
      </Card>
    </main>
  );
}

function NotFound() {
  return (
    <main className="page-shell notfound-page">
      <h2>Page not found</h2>
      <p>The page you are looking for does not exist.</p>
      <NavLink to="/" className="btn-secondary">Back to Home</NavLink>
    </main>
  );
}

function DailyInsight() {
  const [tip, setTip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);

  const loadTip = useCallback(() => {
    setLoading(true);
    setError('');
    fetch('https://api.quotable.io/random')
      .then((res) => {
        if (!res.ok) {
          throw new Error('Network response was not ok');
        }
        return res.json();
      })
      .then((data) => {
        setTip(data);
        setLastUpdated(new Date().toLocaleDateString());
      })
      .catch(() => {
        setError('Unable to load the daily insight. Please try again.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadTip();
  }, [loadTip]);

  return (
    <Card title="Daily Learning Insight">
      {loading ? (
        <div className="loading-block">
          <LoadingSpinner />
          <p>Fetching today’s study insight …</p>
        </div>
      ) : error ? (
        <div className="error-block">
          <p>{error}</p>
          <button className="btn-secondary" type="button" onClick={loadTip}>Retry</button>
        </div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          <blockquote className="quote">
            “{tip.content}”
            <footer>— {tip.author}</footer>
          </blockquote>
          {lastUpdated && <div className="note-text">Updated {lastUpdated}</div>}
        </motion.div>
      )}
    </Card>
  );
}

function InnerApp() {
  const location = useLocation();

  return (
    <>
      <PageTracker />
      <Header />
      <AnimatePresence mode="wait" initial={false}>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/dashboard" element={<RequireAuth><DashboardPage /></RequireAuth>} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AnimatePresence>
      <Footer />
    </>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <HashRouter>
          <InnerApp />
        </HashRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

ReactDOM.createRoot(document.getElementById('react-root')).render(<App />);
