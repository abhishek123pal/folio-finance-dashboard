import styles from './LoginPage.module.css';

export function LoginPage({ onSignIn, error, loading }) {
  return (
    <div className={styles.page}>
      <div className={styles.card}>

        <div className={styles.logo}>
          <div className={styles.logoMark}>F</div>
          <span className={styles.logoName}>Folio</span>
        </div>

        <h1 className={styles.heading}>Welcome back</h1>
        <p className={styles.sub}>Sign in to access your finance dashboard</p>

        <button
          className={styles.googleBtn}
          onClick={onSignIn}
          disabled={loading}
        >
          {loading ? (
            <span className={styles.spinner} />
          ) : (
            <GoogleIcon />
          )}
          <span>{loading ? 'Signing in...' : 'Continue with Google'}</span>
        </button>

        {error && (
          <p className={styles.error}>{error}</p>
        )}

        <p className={styles.terms}>
          By signing in you agree to our terms of service and privacy policy.
          Your data is stored locally on your device.
        </p>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
      <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/>
      <path d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.438 15.983 5.482 18 9 18z" fill="#34A853"/>
      <path d="M3.964 10.712A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.712V4.956H.957C.347 6.173 0 7.548 0 9s.348 2.827.957 4.044l3.007-2.332z" fill="#FBBC05"/>
      <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.482 0 2.438 2.017.957 4.956L3.964 7.288C4.672 5.162 6.656 3.58 9 3.58z" fill="#EA4335"/>
    </svg>
  );
}
