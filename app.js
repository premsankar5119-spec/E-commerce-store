// ==========================================================================
// STATE MANAGEMENT & LOCALSTORAGE INIT
// ==========================================================================

// Initial Mock Data to populate the dashboard on first visit
const mockStudents = [
  {
    id: "s-1",
    name: "Alice Johnson",
    rollNumber: "CS2024001",
    department: "Computer Science",
    year: "4",
    email: "alice.j@example.com",
    phone: "9876543210",
    createdAt: "2026-06-20T10:30:00.000Z"
  },
  {
    id: "s-2",
    name: "Bob Smith",
    rollNumber: "EE2025012",
    department: "Electrical Engineering",
    year: "3",
    email: "bob.smith@example.com",
    phone: "9822334455",
    createdAt: "2026-06-21T14:45:00.000Z"
  },
  {
    id: "s-3",
    name: "Charlie Brown",
    rollNumber: "ME2026045",
    department: "Mechanical Engineering",
    year: "1",
    email: "charlie.b@example.com",
    phone: "9011223344",
    createdAt: "2026-06-22T09:15:00.000Z"
  },
  {
    id: "s-4",
    name: "Diana Prince",
    rollNumber: "CS2025022",
    department: "Computer Science",
    year: "2",
    email: "diana.p@example.com",
    phone: "9555666777",
    createdAt: "2026-06-23T11:20:00.000Z"
  },
  {
    id: "s-5",
    name: "Evan Wright",
    rollNumber: "CE2024008",
    department: "Civil Engineering",
    year: "4",
    email: "evan.w@example.com",
    phone: "9123456789",
    createdAt: "2026-06-24T08:00:00.000Z"
  }
];

// Load from LocalStorage or initialize with mock data
let students = JSON.parse(localStorage.getItem('edureg_students'));
if (!students || students.length === 0) {
  students = mockStudents;
  localStorage.setItem('edureg_students', JSON.stringify(students));
}

// Active Filter States
let filters = {
  search: '',
  department: '',
  year: ''
};

// Table Sorting States
let sortState = {
  column: 'name',
  direction: 'asc' // or 'desc'
};

// Pagination States
let pagination = {
  currentPage: 1,
  pageSize: 5
};

// Current editing ID
let editingStudentId = null;

// ==========================================================================
// SPA VIEW ROUTER & NAVIGATION
// ==========================================================================

const views = {
  DASHBOARD: 'dashboard',
  LIST: 'list',
  FORM: 'form'
};

function switchView(viewName) {
  // Hide all views, display target view
  document.querySelectorAll('.content-view').forEach(view => {
    view.classList.remove('active');
  });
  
  const targetView = document.getElementById(`view-${viewName}`);
  if (targetView) {
    targetView.classList.add('active');
  }

  // Update navbar links active status
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('data-view') === viewName) {
      link.classList.add('active');
    }
  });

  // Update top header title
  const pageTitle = document.getElementById('page-title');
  if (pageTitle) {
    if (viewName === 'dashboard') pageTitle.innerText = 'Dashboard Overview';
    else if (viewName === 'list') pageTitle.innerText = 'Student Directory';
    else if (viewName === 'form') {
      pageTitle.innerText = editingStudentId ? 'Edit Student Details' : 'Student Registration';
    }
  }

  // If entering dashboard, update dashboard components
  if (viewName === views.DASHBOARD) {
    renderDashboard();
  }

  // If entering list, render table
  if (viewName === views.LIST) {
    renderStudentsTable();
  }
  
  // Reset window scroll
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Toggle Mobile Sidebar Drawer
const sidebar = document.getElementById('sidebar');
const sidebarOverlay = document.getElementById('sidebar-overlay');

function openMobileSidebar() {
  sidebar.classList.add('open');
  sidebarOverlay.classList.add('open');
}

function closeMobileSidebar() {
  sidebar.classList.remove('open');
  sidebarOverlay.classList.remove('open');
}

// ==========================================================================
// TOAST NOTIFICATIONS
// ==========================================================================

function showToast(message, type = 'success', title = '') {
  const wrapper = document.getElementById('toast-wrapper');
  if (!wrapper) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let iconName = 'check-circle-2';
  let defaultTitle = 'Success';
  if (type === 'error') {
    iconName = 'alert-octagon';
    defaultTitle = 'Error';
  } else if (type === 'info') {
    iconName = 'info';
    defaultTitle = 'Information';
  }

  toast.innerHTML = `
    <div class="toast-icon">
      <i data-lucide="${iconName}"></i>
    </div>
    <div class="toast-content">
      <div class="toast-title">${title || defaultTitle}</div>
      <div class="toast-msg">${message}</div>
    </div>
    <button class="toast-close-btn" aria-label="Dismiss notification">
      <i data-lucide="x"></i>
    </button>
  `;

  wrapper.appendChild(toast);
  
  // Re-run Lucide on the newly injected toast icons
  lucide.createIcons();

  // Close event
  const closeBtn = toast.querySelector('.toast-close-btn');
  closeBtn.addEventListener('click', () => {
    toast.style.animation = 'fadeOut 0.3s ease forwards';
    setTimeout(() => toast.remove(), 300);
  });

  // Auto remove after 5 seconds
  setTimeout(() => {
    if (toast.parentNode) {
      toast.style.animation = 'fadeOut 0.3s ease forwards';
      setTimeout(() => toast.remove(), 300);
    }
  }, 5000);
}

// ==========================================================================
// LIGHT/DARK MODE TOGGLE
// ==========================================================================

const themeToggle = document.getElementById('theme-toggle');
const themeText = themeToggle.querySelector('.theme-text');

function initTheme() {
  const savedTheme = localStorage.getItem('edureg_theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeUI(savedTheme);
}

function updateThemeUI(theme) {
  if (theme === 'dark') {
    themeText.innerText = 'Light Mode';
  } else {
    themeText.innerText = 'Dark Mode';
  }
}

themeToggle.addEventListener('click', () => {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('edureg_theme', newTheme);
  updateThemeUI(newTheme);
  showToast(`Switched to ${newTheme} mode!`, 'info', 'Theme Updated');
});

// ==========================================================================
// LOCAL STORAGE WRITER
// ==========================================================================

function saveToLocalStorage() {
  localStorage.setItem('edureg_students', JSON.stringify(students));
}

// ==========================================================================
// DASHBOARD VIEW LOGIC & COMPUTATIONS
// ==========================================================================

function renderDashboard() {
  const totalCount = students.length;
  document.getElementById('stat-total-count').innerText = totalCount;

  // Senior class count (Year 4) & Percentage
  const seniors = students.filter(s => s.year === '4');
  const seniorCount = seniors.length;
  document.getElementById('stat-seniors-count').innerText = seniorCount;
  
  const seniorPercent = totalCount > 0 ? Math.round((seniorCount / totalCount) * 100) : 0;
  document.getElementById('stat-seniors-percent').innerText = `${seniorPercent}% of total students`;

  // Compute Department Distribution and identify Featured Department
  const deptCounts = {};
  students.forEach(s => {
    deptCounts[s.department] = (deptCounts[s.department] || 0) + 1;
  });

  let topDept = '-';
  let topCount = 0;
  Object.keys(deptCounts).forEach(dept => {
    if (deptCounts[dept] > topCount) {
      topCount = deptCounts[dept];
      topDept = dept;
    }
  });

  const statTopDept = document.getElementById('stat-top-dept');
  const statTopDeptSub = document.getElementById('stat-top-dept-sub');
  if (totalCount > 0 && topCount > 0) {
    statTopDept.innerText = topDept;
    statTopDeptSub.innerText = `${topCount} registered ${topCount === 1 ? 'student' : 'students'}`;
  } else {
    statTopDept.innerText = 'No Data';
    statTopDeptSub.innerText = 'Add student records first';
  }

  // Render Department distribution charts
  const deptContainer = document.getElementById('dept-chart-container');
  if (totalCount === 0) {
    deptContainer.innerHTML = `
      <div class="empty-state-small">
        <p>No student data available to display distribution.</p>
      </div>
    `;
  } else {
    deptContainer.innerHTML = '';
    // Sort departments by student count descending
    const sortedDepts = Object.keys(deptCounts).sort((a, b) => deptCounts[b] - deptCounts[a]);
    
    sortedDepts.forEach(dept => {
      const count = deptCounts[dept];
      const percent = Math.round((count / totalCount) * 100);
      
      const item = document.createElement('div');
      item.className = 'chart-bar-item';
      item.innerHTML = `
        <div class="chart-bar-label">
          <span class="bar-name">${dept}</span>
          <span class="bar-val">${count} (${percent}%)</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width: 0%"></div>
        </div>
      `;
      deptContainer.appendChild(item);
      
      // Trigger animation frame for bar fill transition
      setTimeout(() => {
        item.querySelector('.bar-fill').style.width = `${percent}%`;
      }, 50);
    });
  }

  // Render Year distribution progress
  const yearContainer = document.getElementById('year-chart-container');
  if (totalCount === 0) {
    yearContainer.innerHTML = `
      <div class="empty-state-small">
        <p>No student data available to display distribution.</p>
      </div>
    `;
  } else {
    yearContainer.innerHTML = '';
    const years = [
      { num: '1', label: '1st Year' },
      { num: '2', label: '2nd Year' },
      { num: '3', label: '3rd Year' },
      { num: '4', label: '4th Year' }
    ];

    years.forEach(yearObj => {
      const yearCount = students.filter(s => s.year === yearObj.num).length;
      const yearPercent = totalCount > 0 ? Math.round((yearCount / totalCount) * 100) : 0;
      
      const card = document.createElement('div');
      card.className = 'year-bar-card';
      card.innerHTML = `
        <span class="year-bar-title">${yearObj.label}</span>
        <span class="year-bar-value">${yearCount}</span>
        <div class="year-bar-fill-track">
          <div class="year-bar-fill-bar" style="width: 0%"></div>
        </div>
      `;
      yearContainer.appendChild(card);

      setTimeout(() => {
        card.querySelector('.year-bar-fill-bar').style.width = `${yearPercent}%`;
      }, 50);
    });
  }

  // Render Recent Registrations
  const recentContainer = document.getElementById('recent-students-list');
  if (totalCount === 0) {
    recentContainer.innerHTML = `
      <div class="empty-state-small">
        <p>No recently registered students.</p>
      </div>
    `;
  } else {
    recentContainer.innerHTML = '';
    // Sort students by createdAt (or ID if createdAt is missing) descending, take top 5
    const sortedRecent = [...students].sort((a, b) => {
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    }).slice(0, 5);

    sortedRecent.forEach(student => {
      const initials = student.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
      const item = document.createElement('div');
      item.className = 'recent-item';
      item.innerHTML = `
        <div class="recent-left">
          <div class="recent-avatar">${initials}</div>
          <div class="recent-meta">
            <span class="recent-name">${student.name}</span>
            <span class="recent-sub">Roll No: ${student.rollNumber} | Year ${student.year}</span>
          </div>
        </div>
        <div class="recent-right">
          <span class="recent-dept-tag">${student.department}</span>
          <button class="recent-action-btn edit-btn-recent" data-id="${student.id}" title="Edit Student">
            <i data-lucide="edit-3"></i>
          </button>
        </div>
      `;
      recentContainer.appendChild(item);
    });
    
    // Add Click listeners for recent item edits
    recentContainer.querySelectorAll('.edit-btn-recent').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = btn.getAttribute('data-id');
        startEditStudent(id);
      });
    });

    lucide.createIcons();
  }
}

// ==========================================================================
// STUDENT DIRECTORY (TABLE & FILTERING) LOGIC
// ==========================================================================

function getFilteredStudents() {
  let result = [...students];

  // 1. Search Query filter (matches name, rollNumber, email)
  if (filters.search) {
    const q = filters.search.toLowerCase();
    result = result.filter(s => 
      s.name.toLowerCase().includes(q) ||
      s.rollNumber.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q)
    );
  }

  // 2. Department filter
  if (filters.department) {
    result = result.filter(s => s.department === filters.department);
  }

  // 3. Year filter
  if (filters.year) {
    result = result.filter(s => s.year === filters.year);
  }

  // 4. Table Sorting
  result.sort((a, b) => {
    let valA = a[sortState.column] ? a[sortState.column].toString().toLowerCase() : '';
    let valB = b[sortState.column] ? b[sortState.column].toString().toLowerCase() : '';
    
    // Handle year comparison as numeric sorting
    if (sortState.column === 'year') {
      valA = parseInt(a.year) || 0;
      valB = parseInt(b.year) || 0;
    }

    if (valA < valB) return sortState.direction === 'asc' ? -1 : 1;
    if (valA > valB) return sortState.direction === 'asc' ? 1 : -1;
    return 0;
  });

  return result;
}

function renderStudentsTable() {
  const filtered = getFilteredStudents();
  const tbody = document.getElementById('students-table-body');
  const emptyState = document.getElementById('table-empty-state');
  const tableEl = document.getElementById('students-table');
  const paginationContainer = document.getElementById('table-pagination-container');

  // If no students
  if (filtered.length === 0) {
    tbody.innerHTML = '';
    tableEl.classList.add('hidden');
    emptyState.classList.remove('hidden');
    paginationContainer.classList.add('hidden');
    return;
  }

  tableEl.classList.remove('hidden');
  emptyState.classList.add('hidden');
  paginationContainer.classList.remove('hidden');

  // Math for Pagination
  const totalCount = filtered.length;
  const totalPages = Math.ceil(totalCount / pagination.pageSize);
  
  // Safe-guard current page
  if (pagination.currentPage > totalPages) {
    pagination.currentPage = Math.max(1, totalPages);
  }

  const startIdx = (pagination.currentPage - 1) * pagination.pageSize;
  const endIdx = Math.min(startIdx + pagination.pageSize, totalCount);
  const slicedStudents = filtered.slice(startIdx, endIdx);

  tbody.innerHTML = '';
  slicedStudents.forEach(student => {
    const tr = document.createElement('tr');
    const initials = student.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    
    tr.innerHTML = `
      <td>
        <div class="table-name-cell">
          <div class="table-avatar">${initials}</div>
          <span class="table-student-name">${student.name}</span>
        </div>
      </td>
      <td><code>${student.rollNumber}</code></td>
      <td><span class="table-dept-tag">${student.department}</span></td>
      <td>Year ${student.year}</td>
      <td><a href="mailto:${student.email}" class="btn-text" style="padding:0; font-weight:normal;">${student.email}</a></td>
      <td>${student.phone}</td>
      <td>
        <div class="table-actions-cell">
          <button class="action-btn edit edit-student-btn" data-id="${student.id}" title="Edit Student">
            <i data-lucide="edit-3"></i>
          </button>
          <button class="action-btn delete delete-student-btn" data-id="${student.id}" title="Delete Student">
            <i data-lucide="trash-2"></i>
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  // Update Footer text
  document.getElementById('paginated-start').innerText = totalCount > 0 ? startIdx + 1 : 0;
  document.getElementById('paginated-end').innerText = endIdx;
  document.getElementById('paginated-total').innerText = totalCount;

  // Render Page buttons
  renderPaginationButtons(totalPages);

  // Set action button listeners
  tbody.querySelectorAll('.edit-student-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      startEditStudent(id);
    });
  });

  tbody.querySelectorAll('.delete-student-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      deleteStudent(id);
    });
  });

  // Sync sorting icons in table headers
  syncTableHeaderIcons();

  // Re-run icons
  lucide.createIcons();
}

function renderPaginationButtons(totalPages) {
  const container = document.getElementById('pagination-pages');
  container.innerHTML = '';

  const maxButtons = 5; // Max page buttons to display
  let startPage = Math.max(1, pagination.currentPage - 2);
  let endPage = Math.min(totalPages, startPage + maxButtons - 1);

  if (endPage - startPage + 1 < maxButtons) {
    startPage = Math.max(1, endPage - maxButtons + 1);
  }

  // Previous Page Button handler
  const prevBtn = document.getElementById('pagination-prev');
  prevBtn.disabled = pagination.currentPage === 1;

  // Next Page Button handler
  const nextBtn = document.getElementById('pagination-next');
  nextBtn.disabled = pagination.currentPage === totalPages || totalPages === 0;

  for (let i = startPage; i <= endPage; i++) {
    const btn = document.createElement('button');
    btn.className = `pagination-btn ${pagination.currentPage === i ? 'active' : ''}`;
    btn.innerText = i;
    btn.addEventListener('click', () => {
      pagination.currentPage = i;
      renderStudentsTable();
    });
    container.appendChild(btn);
  }
}

function syncTableHeaderIcons() {
  document.querySelectorAll('.students-table th.sortable').forEach(th => {
    const col = th.getAttribute('data-sort');
    const cell = th.querySelector('.header-cell-content');
    
    if (col === sortState.column) {
      const icon = sortState.direction === 'asc' ? 'chevron-up' : 'chevron-down';
      cell.innerHTML = `${th.innerText} <i data-lucide="${icon}"></i>`;
      th.style.color = 'var(--primary)';
    } else {
      cell.innerHTML = `${th.innerText} <i data-lucide="chevrons-up-down"></i>`;
      th.style.color = '';
    }
  });
}

// Handle sorting trigger
document.querySelectorAll('.students-table th.sortable').forEach(th => {
  th.addEventListener('click', () => {
    const column = th.getAttribute('data-sort');
    if (sortState.column === column) {
      // Toggle direction
      sortState.direction = sortState.direction === 'asc' ? 'desc' : 'asc';
    } else {
      sortState.column = column;
      sortState.direction = 'asc';
    }
    renderStudentsTable();
  });
});

// Clear Filters trigger
const btnClearFilters = document.getElementById('btn-clear-filters');
function checkFiltersActive() {
  const hasFilters = filters.search !== '' || filters.department !== '' || filters.year !== '';
  btnClearFilters.disabled = !hasFilters;
}

// Bind search and filter events
document.getElementById('search-input').addEventListener('input', (e) => {
  filters.search = e.target.value;
  pagination.currentPage = 1;
  checkFiltersActive();
  renderStudentsTable();
});

document.getElementById('filter-department').addEventListener('change', (e) => {
  filters.department = e.target.value;
  pagination.currentPage = 1;
  checkFiltersActive();
  renderStudentsTable();
});

document.getElementById('filter-year').addEventListener('change', (e) => {
  filters.year = e.target.value;
  pagination.currentPage = 1;
  checkFiltersActive();
  renderStudentsTable();
});

btnClearFilters.addEventListener('click', () => {
  document.getElementById('search-input').value = '';
  document.getElementById('filter-department').value = '';
  document.getElementById('filter-year').value = '';
  filters.search = '';
  filters.department = '';
  filters.year = '';
  pagination.currentPage = 1;
  checkFiltersActive();
  renderStudentsTable();
  showToast('Filters cleared successfully', 'info', 'Filters Reset');
});

document.getElementById('btn-reset-filters').addEventListener('click', () => {
  btnClearFilters.click();
});

document.getElementById('pagination-prev').addEventListener('click', () => {
  if (pagination.currentPage > 1) {
    pagination.currentPage--;
    renderStudentsTable();
  }
});

document.getElementById('pagination-next').addEventListener('click', () => {
  const filtered = getFilteredStudents();
  const totalPages = Math.ceil(filtered.length / pagination.pageSize);
  if (pagination.currentPage < totalPages) {
    pagination.currentPage++;
    renderStudentsTable();
  }
});

// ==========================================================================
// CRUD OPERATIONS - DELETE STUDENT
// ==========================================================================

function deleteStudent(id) {
  const student = students.find(s => s.id === id);
  if (!student) return;

  const confirmed = window.confirm(`Are you sure you want to permanently delete the student record for "${student.name}" (Roll No: ${student.rollNumber})?`);
  
  if (confirmed) {
    students = students.filter(s => s.id !== id);
    saveToLocalStorage();
    showToast(`Deleted student record for "${student.name}"`, 'success', 'Record Deleted');
    
    // Refresh table and dashboard counts
    renderStudentsTable();
    renderDashboard();
  }
}

// ==========================================================================
// FORM HANDLING, REAL-TIME VALIDATION, ADD/EDIT STUDENT
// ==========================================================================

const form = document.getElementById('student-form');
const inputName = document.getElementById('student-name');
const inputRoll = document.getElementById('student-roll');
const selectDept = document.getElementById('student-department');
const selectYear = document.getElementById('student-year');
const inputEmail = document.getElementById('student-email');
const inputPhone = document.getElementById('student-phone');

// Validation Regex patterns
const regexName = /^[a-zA-Z\s]{2,50}$/;
const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const regexPhone = /^[0-9]{10}$/; // Requires exactly 10 digits

// Helper validation markers
function markFieldStatus(groupEl, isValid, customErrorMsg = '') {
  if (isValid) {
    groupEl.classList.remove('error');
    groupEl.classList.add('success');
  } else {
    groupEl.classList.remove('success');
    groupEl.classList.add('error');
    if (customErrorMsg) {
      const errorTextEl = groupEl.querySelector('.error-text');
      if (errorTextEl) errorTextEl.innerText = customErrorMsg;
    }
  }
  return isValid;
}

// Clear individual visual form classes
function clearFieldStatus(groupEl) {
  groupEl.classList.remove('error', 'success');
}

// Check Roll Number Uniqueness
function isRollNumberUnique(roll, skipId) {
  return !students.some(s => s.rollNumber.toLowerCase() === roll.trim().toLowerCase() && s.id !== skipId);
}

// Field validators
function validateName() {
  const val = inputName.value.trim();
  const isValid = regexName.test(val);
  return markFieldStatus(document.getElementById('group-name'), isValid);
}

function validateRoll() {
  const val = inputRoll.value.trim();
  const group = document.getElementById('group-roll');
  
  if (!val) {
    return markFieldStatus(group, false, 'Roll number is required.');
  }

  // Formatting check (avoid spaces/special chars)
  const rollFormat = /^[a-zA-Z0-9-]{3,15}$/;
  if (!rollFormat.test(val)) {
    return markFieldStatus(group, false, 'Roll number should contain only letters, numbers, hyphens (3-15 characters).');
  }

  // Uniqueness check
  const isUnique = isRollNumberUnique(val, editingStudentId);
  if (!isUnique) {
    return markFieldStatus(group, false, `Roll number "${val}" already exists in the database.`);
  }

  return markFieldStatus(group, true);
}

function validateDepartment() {
  const val = selectDept.value;
  return markFieldStatus(document.getElementById('group-department'), val !== '');
}

function validateYear() {
  const val = selectYear.value;
  return markFieldStatus(document.getElementById('group-year'), val !== '');
}

function validateEmail() {
  const val = inputEmail.value.trim();
  const isValid = regexEmail.test(val);
  return markFieldStatus(document.getElementById('group-email'), isValid);
}

function validatePhone() {
  const val = inputPhone.value.trim();
  const isValid = regexPhone.test(val);
  return markFieldStatus(document.getElementById('group-phone'), isValid);
}

// Attach Live Event Listeners for real-time validation checks
inputName.addEventListener('input', validateName);
inputRoll.addEventListener('input', validateRoll);
selectDept.addEventListener('change', validateDepartment);
selectYear.addEventListener('change', validateYear);
inputEmail.addEventListener('input', validateEmail);
inputPhone.addEventListener('input', validatePhone);

function validateWholeForm() {
  const isNameValid = validateName();
  const isRollValid = validateRoll();
  const isDeptValid = validateDepartment();
  const isYearValid = validateYear();
  const isEmailValid = validateEmail();
  const isPhoneValid = validatePhone();

  return isNameValid && isRollValid && isDeptValid && isYearValid && isEmailValid && isPhoneValid;
}

function resetForm() {
  form.reset();
  editingStudentId = null;
  
  // Clear error classes
  clearFieldStatus(document.getElementById('group-name'));
  clearFieldStatus(document.getElementById('group-roll'));
  clearFieldStatus(document.getElementById('group-department'));
  clearFieldStatus(document.getElementById('group-year'));
  clearFieldStatus(document.getElementById('group-email'));
  clearFieldStatus(document.getElementById('group-phone'));

  // Reset title names
  document.getElementById('form-title').innerText = 'Student Registration';
  document.getElementById('form-subtitle').innerText = 'Fill in the fields below to register a new student record.';
  document.getElementById('btn-form-submit').innerText = 'Register Student';
  document.getElementById('form-header-icon').setAttribute('data-lucide', 'user-plus');
  
  lucide.createIcons();
}

// Enter Edit Mode
function startEditStudent(id) {
  const student = students.find(s => s.id === id);
  if (!student) {
    showToast('Failed to find student record', 'error', 'Operation Failed');
    return;
  }

  // Pre-fill form fields
  editingStudentId = student.id;
  document.getElementById('student-id').value = student.id;
  inputName.value = student.name;
  inputRoll.value = student.rollNumber;
  selectDept.value = student.department;
  selectYear.value = student.year;
  inputEmail.value = student.email;
  inputPhone.value = student.phone;

  // Clear previous validation highlights
  clearFieldStatus(document.getElementById('group-name'));
  clearFieldStatus(document.getElementById('group-roll'));
  clearFieldStatus(document.getElementById('group-department'));
  clearFieldStatus(document.getElementById('group-year'));
  clearFieldStatus(document.getElementById('group-email'));
  clearFieldStatus(document.getElementById('group-phone'));

  // Update UI Titles to Edit State
  document.getElementById('form-title').innerText = 'Edit Student Details';
  document.getElementById('form-subtitle').innerText = `Updating record for ${student.name} (${student.rollNumber}).`;
  document.getElementById('btn-form-submit').innerText = 'Save Changes';
  document.getElementById('form-header-icon').setAttribute('data-lucide', 'user-cog');

  // Go to Form View
  switchView(views.FORM);
}

// Form Submit Handler (Add or Update)
form.addEventListener('submit', (e) => {
  e.preventDefault();

  const isValid = validateWholeForm();
  
  if (!isValid) {
    showToast('Please correct form errors before submitting.', 'error', 'Validation Error');
    return;
  }

  const studentData = {
    name: inputName.value.trim(),
    rollNumber: inputRoll.value.trim().toUpperCase(),
    department: selectDept.value,
    year: selectYear.value,
    email: inputEmail.value.trim(),
    phone: inputPhone.value.trim(),
    createdAt: new Date().toISOString()
  };

  if (editingStudentId) {
    // UPDATE MODE
    const index = students.findIndex(s => s.id === editingStudentId);
    if (index !== -1) {
      // Preserve original creation timestamp
      studentData.createdAt = students[index].createdAt || studentData.createdAt;
      studentData.id = editingStudentId;
      
      students[index] = studentData;
      saveToLocalStorage();
      
      showToast(`Updated student profile for "${studentData.name}"`, 'success', 'Profile Updated');
      resetForm();
      switchView(views.LIST);
    }
  } else {
    // ADD MODE
    studentData.id = 's-' + Date.now();
    students.push(studentData);
    saveToLocalStorage();

    showToast(`Registered student "${studentData.name}" (Roll: ${studentData.rollNumber})`, 'success', 'Registration Successful');
    resetForm();
    switchView(views.LIST);
  }
});

// Cancel & Reset Buttons
document.getElementById('btn-form-cancel').addEventListener('click', () => {
  resetForm();
  switchView(views.LIST);
});

document.getElementById('btn-form-reset').addEventListener('click', () => {
  resetForm();
  showToast('Form inputs cleared.', 'info', 'Form Reset');
});

// ==========================================================================
// EXPORTS IMPLEMENTATION (CSV & jsPDF)
// ==========================================================================

// 1. Export CSV
function exportCSV() {
  const filtered = getFilteredStudents();
  if (filtered.length === 0) {
    showToast('No student data available to export.', 'error', 'Export Failed');
    return;
  }

  // Define headers
  const headers = ['Full Name', 'Roll Number', 'Department', 'Academic Year', 'Email', 'Phone Number'];
  
  // Format rows (escaping quotes if necessary)
  const rows = filtered.map(s => [
    `"${s.name.replace(/"/g, '""')}"`,
    `"${s.rollNumber}"`,
    `"${s.department}"`,
    `"Year ${s.year}"`,
    `"${s.email}"`,
    `"${s.phone}"`
  ]);

  // Combine headers and rows
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');

  // Create Download Blob
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `student_directory_${new Date().toISOString().slice(0, 10)}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  showToast(`Successfully exported ${filtered.length} student records to CSV!`, 'success', 'Export Completed');
}

// 2. Export PDF using jsPDF + AutoTable
function exportPDF() {
  const filtered = getFilteredStudents();
  if (filtered.length === 0) {
    showToast('No student data available to export.', 'error', 'Export Failed');
    return;
  }

  try {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF('p', 'mm', 'a4');

    // Styled PDF Header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(15, 23, 42); // slate 900
    doc.text("EduReg Student Directory Report", 14, 20);

    // Meta details (Date, count)
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139); // slate 500
    doc.text(`Generated Date: ${new Date().toLocaleString()}`, 14, 26);
    doc.text(`Total Records: ${filtered.length}`, 14, 31);

    // Grid Columns and Body values mapping
    const tableHeaders = [['Full Name', 'Roll Number', 'Department', 'Year', 'Email Address', 'Phone Number']];
    const tableData = filtered.map(s => [
      s.name,
      s.rollNumber,
      s.department,
      `Year ${s.year}`,
      s.email,
      s.phone
    ]);

    // Draw table
    doc.autoTable({
      startY: 36,
      head: tableHeaders,
      body: tableData,
      theme: 'striped',
      headStyles: {
        fillColor: [79, 70, 229], // Indigo Primary
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 10
      },
      bodyStyles: {
        fontSize: 9,
        textColor: [51, 65, 85] // slate 700
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252] // slate 50 alternating rows
      },
      margin: { left: 14, right: 14 }
    });

    // Save PDF
    doc.save(`student_directory_${new Date().toISOString().slice(0, 10)}.pdf`);
    showToast(`Successfully exported ${filtered.length} student records to PDF!`, 'success', 'Export Completed');
  } catch (error) {
    console.error("PDF generation failed:", error);
    showToast('Failed to generate PDF. Please try again.', 'error', 'Export Failed');
  }
}

// Bind Export Click Events
document.getElementById('btn-export-csv').addEventListener('click', exportCSV);
document.getElementById('btn-export-pdf').addEventListener('click', exportPDF);

// ==========================================================================
// SPA ROUTER EVENTS & GENERAL BINDINGS
// ==========================================================================

// Global Nav Links binding
document.getElementById('nav-dashboard').addEventListener('click', (e) => {
  e.preventDefault();
  closeMobileSidebar();
  switchView(views.DASHBOARD);
});

document.getElementById('nav-list').addEventListener('click', (e) => {
  e.preventDefault();
  closeMobileSidebar();
  switchView(views.LIST);
});

document.getElementById('nav-form').addEventListener('click', (e) => {
  e.preventDefault();
  closeMobileSidebar();
  resetForm(); // Fresh Registration
  switchView(views.FORM);
});

// Shortcuts & Secondary links
document.getElementById('btn-add-student-shortcut').addEventListener('click', () => {
  resetForm();
  switchView(views.FORM);
});

document.getElementById('btn-back-to-list').addEventListener('click', () => {
  resetForm();
  switchView(views.LIST);
});

document.getElementById('btn-view-all-recent').addEventListener('click', () => {
  switchView(views.LIST);
});

// Hamburger triggers
document.getElementById('hamburger-menu').addEventListener('click', openMobileSidebar);
document.getElementById('sidebar-close').addEventListener('click', closeMobileSidebar);
sidebarOverlay.addEventListener('click', closeMobileSidebar);

// Real-Time Live Clock in Header
function updateHeaderClock() {
  const clockEl = document.getElementById('time-display');
  if (clockEl) {
    const now = new Date();
    // format as YYYY-MM-DD HH:MM
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    clockEl.innerText = `${year}-${month}-${day} ${hours}:${minutes}`;
  }
}

// ==========================================================================
// INITIALIZATION ON WINDOW LOAD
// ==========================================================================
window.addEventListener('DOMContentLoaded', () => {
  initTheme();
  
  // Set up live clock
  updateHeaderClock();
  setInterval(updateHeaderClock, 30000); // update every 30s
  
  // Load Default view
  switchView(views.DASHBOARD);
  
  // Initial Lucide Icons execution
  lucide.createIcons();
});
