/* =====================================================
   VoteManager Pro – Main JavaScript
   ===================================================== */

// ── Navbar scroll effect
const navbar = document.getElementById('navbar');
if (navbar) {
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  });
}

// ── Mobile hamburger
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('navMenu');
if (hamburger && navMenu) {
  hamburger.addEventListener('click', () => {
    navMenu.classList.toggle('open');
  });
}

// ── Animate on scroll
const observer = new IntersectionObserver((entries) => {
  entries.forEach((e, i) => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));

// ── Counter animation
function animateCounter(el) {
  const target = parseInt(el.dataset.target);
  const duration = 2000;
  const step = target / (duration / 16);
  let current = 0;
  const timer = setInterval(() => {
    current += step;
    if (current >= target) { current = target; clearInterval(timer); }
    el.textContent = Math.floor(current).toLocaleString();
  }, 16);
}
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      animateCounter(e.target);
      counterObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.5 });
document.querySelectorAll('.stat-num[data-target]').forEach(el => counterObserver.observe(el));

// ── Toast notifications
function showToast(type, title, message) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const icons = { success: 'fa-circle-check', error: 'fa-circle-xmark', warning: 'fa-triangle-exclamation', info: 'fa-circle-info' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i><div class="toast-msg"><div class="toast-title">${title}</div><div>${message}</div></div>`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}
window.showToast = showToast;

// ── Modal helpers
function openModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.add('open');
}
function closeModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.remove('open');
}
window.openModal = openModal;
window.closeModal = closeModal;
document.querySelectorAll('.modal-overlay').forEach(m => {
  m.addEventListener('click', e => { if (e.target === m) m.classList.remove('open'); });
});

// ── Search/filter table rows
function filterTable(inputId, tableId) {
  const input = document.getElementById(inputId);
  const table = document.getElementById(tableId);
  if (!input || !table) return;
  input.addEventListener('input', () => {
    const q = input.value.toLowerCase();
    table.querySelectorAll('tbody tr').forEach(row => {
      row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
  });
}

// ── Ballot selection
document.querySelectorAll('.ballot-option').forEach(opt => {
  opt.addEventListener('click', () => {
    document.querySelectorAll('.ballot-option').forEach(o => o.classList.remove('selected'));
    opt.classList.add('selected');
    const radio = opt.querySelector('input[type="radio"]');
    if (radio) radio.checked = true;
  });
});

// ── Confirm vote
const voteForm = document.getElementById('voteForm');
if (voteForm) {
  voteForm.addEventListener('submit', e => {
    e.preventDefault();
    const sel = document.querySelector('.ballot-option.selected');
    if (!sel) { showToast('warning', 'No Selection', 'Please select a candidate before submitting.'); return; }
    const name = sel.querySelector('.ballot-option-name')?.textContent || 'your candidate';
    if (confirm(`Confirm your vote for ${name}? This action cannot be undone.`)) {
      showToast('success', 'Vote Submitted!', `Your vote for ${name} has been recorded securely.`);
      setTimeout(() => { window.location.href = 'results.html'; }, 2000);
    }
  });
}

// ── Candidate filter by election
const electionFilter = document.getElementById('electionFilter');
if (electionFilter) {
  electionFilter.addEventListener('change', () => {
    filterTable('candidateSearch', 'candidatesTable');
  });
}

// ── Active nav link
document.querySelectorAll('.nav-link').forEach(link => {
  if (link.href === window.location.href) link.classList.add('active');
  else link.classList.remove('active');
});

// ── Sidebar toggle (dashboard)
const sidebarToggle = document.getElementById('sidebarToggle');
const sidebar = document.querySelector('.sidebar');
if (sidebarToggle && sidebar) {
  sidebarToggle.addEventListener('click', () => sidebar.classList.toggle('open'));
}

// ── Progress bar animation
document.querySelectorAll('.progress-fill').forEach(bar => {
  const target = bar.dataset.width || bar.style.width;
  bar.style.width = '0';
  setTimeout(() => { bar.style.width = target; }, 300);
});

// ── Universal CSV Export Engine with UTF-8 BOM & Excel Support
function downloadCSVFile(headers, dataRows, filename) {
  if (!headers || !dataRows || !dataRows.length) {
    showToast('warning', 'No Data', 'No records found to export.');
    return;
  }

  const escapeCSV = (val) => {
    if (val === null || val === undefined) return '""';
    let str = String(val).trim();
    // Clean up html tags if any
    str = str.replace(/<[^>]*>?/gm, '');
    return `"${str.replace(/"/g, '""')}"`;
  };

  const csvRows = [];
  // Header row
  csvRows.push(headers.map(h => escapeCSV(h)).join(','));

  // Data rows
  dataRows.forEach(row => {
    if (Array.isArray(row)) {
      csvRows.push(row.map(c => escapeCSV(c)).join(','));
    } else if (typeof row === 'object') {
      csvRows.push(headers.map(h => escapeCSV(row[h] !== undefined ? row[h] : '')).join(','));
    }
  });

  // UTF-8 BOM for Microsoft Excel compatibility
  const csvContent = '\uFEFF' + csvRows.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  
  const fname = filename || ('export_' + new Date().toISOString().slice(0, 10) + '.csv');
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', fname);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('success', 'CSV Downloaded!', `Exported ${dataRows.length} records to ${fname}`);
  }
}
window.downloadCSVFile = downloadCSVFile;

// General exportCSV handler (supports table ID, keyword, or active page data)
function exportCSV(tableIdOrKeyword, filename) {
  // 1. Check if on voters page or keyword 'voters'
  if (tableIdOrKeyword === 'votersTable' || tableIdOrKeyword === 'voters') {
    if (typeof window.exportVotersCSV === 'function') {
      window.exportVotersCSV();
      return;
    }
  }

  // 2. Check if on candidates page or keyword 'candidates'
  if (tableIdOrKeyword === 'candidatesGrid' || tableIdOrKeyword === 'candidates') {
    if (typeof window.exportCandidatesCSV === 'function') {
      window.exportCandidatesCSV();
      return;
    }
  }

  // 3. Check if on results page or keyword 'results'
  if (tableIdOrKeyword === 'resultsTable' || tableIdOrKeyword === 'results') {
    if (typeof window.exportResultsCSV === 'function') {
      window.exportResultsCSV();
      return;
    }
  }

  // 4. Default DOM Table Scraper fallback
  const table = document.getElementById(tableIdOrKeyword);
  if (!table) {
    showToast('warning', 'Export Notice', 'Data source not found to export.');
    return;
  }

  const headerCells = [...table.querySelectorAll('thead th, tr:first-child th')];
  const headers = headerCells.length
    ? headerCells.map(th => th.textContent.trim().replace(/<[^>]*>?/gm, ''))
    : [];

  const rows = [];
  const bodyRows = table.querySelectorAll('tbody tr');
  const targetRows = bodyRows.length ? bodyRows : table.querySelectorAll('tr:not(:first-child)');

  targetRows.forEach(tr => {
    const cells = [...tr.querySelectorAll('td')];
    if (cells.length) {
      rows.push(cells.map(td => td.textContent.trim().replace(/\s+/g, ' ')));
    }
  });

  if (rows.length === 0) {
    showToast('warning', 'Empty Table', 'No data rows available in the table.');
    return;
  }

  const finalHeaders = headers.length ? headers : rows[0].map((_, i) => `Column ${i + 1}`);
  downloadCSVFile(finalHeaders, rows, filename || 'data_export.csv');
}
window.exportCSV = exportCSV;

// ── Chart drawing (canvas-based for results page)
function drawDonut(canvasId, data) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const cx = canvas.width / 2, cy = canvas.height / 2, r = 80, ir = 55;
  const total = data.reduce((s, d) => s + d.value, 0);
  let start = -Math.PI / 2;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  data.forEach(d => {
    const angle = (d.value / total) * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, start, start + angle);
    ctx.closePath(); ctx.fillStyle = d.color; ctx.fill();
    start += angle;
  });
  ctx.beginPath(); ctx.arc(cx, cy, ir, 0, Math.PI * 2);
  ctx.fillStyle = '#fff'; ctx.fill();
  ctx.fillStyle = '#1e293b'; ctx.font = 'bold 14px Poppins'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(total.toLocaleString(), cx, cy - 8);
  ctx.font = '11px Inter'; ctx.fillStyle = '#64748b';
  ctx.fillText('Total Votes', cx, cy + 10);
}
window.drawDonut = drawDonut;

// Init donut chart on results page
if (document.getElementById('donutChart')) {
  drawDonut('donutChart', [
    { value: 2980, color: '#6366f1' },
    { value: 1350, color: '#06b6d4' },
    { value: 490,  color: '#f59e0b' }
  ]);
}

/* =====================================================
   VoteManager Pro – Authentication & Session Manager
   ===================================================== */
const AuthManager = {
  AUTH_KEY: 'votemanager_auth_session',

  // Get current logged-in user or null
  getCurrentUser: function() {
    try {
      const data = localStorage.getItem(this.AUTH_KEY);
      if (!data) return null;
      const user = JSON.parse(data);
      if (user && user.isLoggedIn) return user;
      return null;
    } catch (e) {
      return null;
    }
  },

  // Check if user is logged in
  isLoggedIn: function() {
    return this.getCurrentUser() !== null;
  },

  // Log in user and persist session
  login: function(userData) {
    const email = (userData.email || 'velansarath07@gmail.com').toLowerCase();
    let name = userData.name;
    if (!name) {
      const raw = email.split('@')[0];
      name = raw.charAt(0).toUpperCase() + raw.slice(1);
    }
    const initials = name.slice(0, 2).toUpperCase();
    const session = {
      email: email,
      name: name,
      role: userData.role || 'Administrator',
      initials: initials,
      isLoggedIn: true,
      loginAt: new Date().toISOString()
    };
    localStorage.setItem(this.AUTH_KEY, JSON.stringify(session));
    localStorage.setItem('isLoggedIn', 'true');
    return session;
  },

  // Log out user and redirect
  logout: function() {
    localStorage.removeItem(this.AUTH_KEY);
    localStorage.removeItem('isLoggedIn');
    showToast('info', 'Logged Out', 'You have been logged out successfully.');
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 800);
  },

  // Update navigation bar on any page based on login state
  updateNavAuth: function() {
    const navActionsList = document.querySelectorAll('.nav-actions');
    if (!navActionsList.length) return;

    const user = this.getCurrentUser();

    navActionsList.forEach(actionsContainer => {
      if (user) {
        // User IS logged in -> Show user badge, dashboard link, and logout button
        actionsContainer.innerHTML = `
          <div class="nav-user-profile" title="Signed in as ${user.email}">
            <div class="nav-user-avatar">${user.initials}</div>
            <div class="nav-user-info">
              <span class="nav-user-name">${user.name}</span>
              <span class="nav-user-role">${user.role}</span>
            </div>
          </div>
          <a href="dashboard.html" class="btn btn-sm btn-primary"><i class="fa-solid fa-gauge"></i> Dashboard</a>
          <button class="btn-logout" onclick="AuthManager.logout()" title="Logout from VoteManager Pro"><i class="fa-solid fa-right-from-bracket"></i> Logout</button>
        `;
      } else {
        // User is NOT logged in -> Show Login and Register buttons
        actionsContainer.innerHTML = `
          <a href="login.html" class="btn btn-outline">Login</a>
          <a href="register.html" class="btn btn-primary">Get Started</a>
        `;
      }
    });

    // Update dashboard specific user profile elements if present
    const topbarAvatar = document.querySelector('.topbar-avatar');
    if (topbarAvatar && user) {
      topbarAvatar.textContent = user.initials;
      topbarAvatar.title = `${user.name} (${user.email})`;
    }
    const welcomeHeading = document.querySelector('.dashboard-content h2');
    if (welcomeHeading && user && welcomeHeading.textContent.includes('Good morning')) {
      welcomeHeading.innerHTML = `Good morning, ${user.name} 👋`;
    }
  },

  // Protect sensitive pages like dashboard
  checkPageProtection: function() {
    const isDashboard = window.location.pathname.endsWith('dashboard.html') || window.location.href.includes('dashboard.html');
    if (isDashboard && !this.isLoggedIn()) {
      showToast('warning', 'Authentication Required', 'Please log in to access the Dashboard.');
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 1000);
    }
  }
};

window.AuthManager = AuthManager;
window.logoutUser = () => AuthManager.logout();

// Run immediately on script load
document.addEventListener('DOMContentLoaded', () => {
  AuthManager.updateNavAuth();
  AuthManager.checkPageProtection();
});

// Also run right away in case DOMContentLoaded has already fired
if (document.readyState === 'interactive' || document.readyState === 'complete') {
  AuthManager.updateNavAuth();
  AuthManager.checkPageProtection();
}

