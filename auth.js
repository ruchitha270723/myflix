const STORAGE_KEY = 'myflix_user';

export function getUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setUser(user) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

export function clearUser() {
  localStorage.removeItem(STORAGE_KEY);
}

export function redirectToLoginIfNeeded() {
  const user = getUser();
  if (!user) {
    window.location.href = './login.html';
  }
}

export function initNavAuth({ signInLinkId, userBadgeId, logoutBtnId } = {}) {
  const user = getUser();
  const signInLink = signInLinkId ? document.getElementById(signInLinkId) : null;
  const userBadge = userBadgeId ? document.getElementById(userBadgeId) : null;
  const logoutBtn = logoutBtnId ? document.getElementById(logoutBtnId) : null;

  if (user) {
    if (signInLink) signInLink.style.display = 'none';
    if (userBadge) {
      userBadge.style.display = 'flex';
      const initial =
        (user.name && user.name.trim()[0]) ||
        (user.email && user.email.trim()[0]) ||
        'U';
      userBadge.textContent = initial.toUpperCase();
      userBadge.title = user.email || user.name || 'User';
    }
    if (logoutBtn) logoutBtn.style.display = 'inline-flex';
  } else {
    if (signInLink) signInLink.style.display = 'inline-flex';
    if (userBadge) userBadge.style.display = 'none';
    if (logoutBtn) logoutBtn.style.display = 'none';
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      clearUser();
      window.location.reload();
    });
  }
}

export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

