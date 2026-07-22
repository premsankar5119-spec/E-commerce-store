/**
 * AuraMart UI Components Engine
 * Toast notifications, Modal Manager, Skeleton Loaders, Counter Animations
 */

window.AuraUI = {
  // Toast notifications engine
  showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    let iconClass = 'fa-info-circle';
    if (type === 'success') iconClass = 'fa-circle-check';
    if (type === 'error') iconClass = 'fa-circle-exclamation';

    toast.innerHTML = `
      <i class="fa-solid ${iconClass}"></i>
      <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(50px)';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  },

  // Modal open / close helper
  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  },

  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    }
  },

  // Skeleton loading placeholder
  getSkeletonCardHTML() {
    return `
      <div class="glass-panel product-card" style="height: 380px; padding: 20px; display: flex; flex-direction: column; justify-content: space-between;">
        <div style="background: var(--bg-tertiary); height: 200px; border-radius: var(--radius-md); animation: pulse 1.5s infinite;"></div>
        <div style="background: var(--bg-tertiary); height: 20px; width: 60%; border-radius: 4px; margin-top: 12px; animation: pulse 1.5s infinite;"></div>
        <div style="background: var(--bg-tertiary); height: 16px; width: 90%; border-radius: 4px; animation: pulse 1.5s infinite;"></div>
        <div style="background: var(--bg-tertiary); height: 36px; border-radius: var(--radius-full); animation: pulse 1.5s infinite;"></div>
      </div>
    `;
  },

  // Animated number counters
  animateCounter(element, target, duration = 1500) {
    let start = 0;
    const increment = target / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        element.innerText = target;
        clearInterval(timer);
      } else {
        element.innerText = Math.floor(start);
      }
    }, 16);
  },

  // Back to top scroll handler
  initBackToTop() {
    const btn = document.getElementById('backToTopBtn');
    if (!btn) return;

    window.addEventListener('scroll', () => {
      if (window.scrollY > 400) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
};
