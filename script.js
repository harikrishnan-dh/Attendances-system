// LOGIN
function login() {
    let name = document.getElementById("adminName").value;
    let pass = document.getElementById("adminPass").value;

    if (name === "" || pass === "") {
        alert("Enter login details");
        return;
    }

    localStorage.setItem("adminName", name);
    localStorage.setItem("adminPass", pass);

    window.location.href = "dashboard.html";
}

function renderNavbar() {
    const company = localStorage.getItem("companyName") || "";
    const admin = localStorage.getItem("adminName") || "";

    // Set default company name if not set
    if (!localStorage.getItem("companyName")) {
        localStorage.setItem("companyName", "JESH");
        localStorage.setItem("adminName", "manoj");

    }

    const companyEls = document.querySelectorAll('#companyNameNav');
    const adminEls = document.querySelectorAll('#adminNameNav');

    companyEls.forEach(el => {
        if (el.innerText.includes("Click to Edit")) return; // Don't overwrite dashboard text
        el.innerText = company;
    });
    
    adminEls.forEach(el => el.innerText = admin ? `Admin: ${admin}` : "");
}

// RENDER NAVIGATION MENU on all pages (except login)
function renderNavMenu() {
    const navMenu = document.getElementById('navMenu');
    if (!navMenu) return;

    const isLoggedIn = localStorage.getItem("adminName");
    const currentPage = window.location.pathname;

    navMenu.innerHTML = '';

    if (!isLoggedIn) {
        // No menu on login page
        return;
    }

    // Create menu items (plain labels)
    const menuItems = [
        { label: 'Home', href: 'dashboard.html', id: 'nav-home' },
        { label: 'Add Employee', href: 'add_employee.html', id: 'nav-add' },
        { label: 'Daily Attendance', href: 'attendance.html', id: 'nav-attendance' },
        { label: 'Reports', href: 'reports.html', id: 'nav-reports' }
    ];

    menuItems.forEach(item => {
        const link = document.createElement('a');
        link.href = item.href;
        link.innerText = item.label;
        link.id = item.id;

        // Mark current page as active
        if (currentPage.includes(item.href)) {
            link.classList.add('active');
        }

        navMenu.appendChild(link);
    });

    // Add logout button
    const logoutBtn = document.createElement('button');
    logoutBtn.innerText = 'Logout';
    logoutBtn.className = 'logout-btn';
    logoutBtn.onclick = function() {
        if (confirm('Are you sure you want to logout?')) {
            localStorage.clear();
            window.location.href = 'index.html';
        }
    };
    navMenu.appendChild(logoutBtn);
}

// Allow editing company name by clicking on dashboard navbar
function setupCompanyEdit() {
    const companyNav = document.getElementById('companyNameNav');
    if (companyNav && companyNav.innerText.includes("Click to Edit")) {
        companyNav.addEventListener('click', function() {
            const current = localStorage.getItem('companyName') || '';
            const val = prompt('Enter your company name:', current);
            if (val !== null && val.trim() !== '') {
                localStorage.setItem('companyName', val.trim());
                // Update all navbars immediately
                renderNavbar();
            }
        });
    }
}

// Allow setting company name from any page (immediately updates navbar)
function saveCompanyName(name) {
    if (!name) return;
    localStorage.setItem('companyName', name);
    renderNavbar();
}

// RUN ON ALL PAGES - render navbar and nav menu
document.addEventListener('DOMContentLoaded', function() {
    renderNavbar();
    renderNavMenu();

    // allow quick edit of the company name by clicking it in the navbar
    document.querySelectorAll('#companyNameNav').forEach(el => {
        if (el.style.cursor === 'pointer' || el.style.textDecoration === 'underline') {
            el.style.cursor = 'pointer';
            el.title = 'Click to edit company name';
            el.addEventListener('click', function() {
                const current = localStorage.getItem('companyName') || '';
                const val = prompt('Enter company name', current);
                if (val !== null) saveCompanyName(val.trim());
            });
        }
    });

    // Dashboard-specific setup
    if (location.pathname.includes("dashboard.html")) {
        setupCompanyEdit();
        
        // Show employee count
        const employees = JSON.parse(localStorage.getItem("employees") || "[]");
        const empCount = document.getElementById("employeeCount");
        if (empCount) {
            empCount.innerText = `Total Employees: ${employees.length}`;
        }
    }
});

// ADD EMPLOYEE
function addEmployee() {
    let employees = JSON.parse(localStorage.getItem("employees") || "[]");

    let emp = {
        name: document.getElementById("empName").value,
        phone: document.getElementById("empPhone").value,
        email: document.getElementById("empEmail").value,
        id: document.getElementById("empId").value
    };

    employees.push(emp);

    localStorage.setItem("employees", JSON.stringify(employees));

    alert("Employee Added Successfully!");
}

// DAILY ATTENDANCE PAGE
// DAILY ATTENDANCE PAGE (modern UI)
if (location.pathname.includes("attendance.html")) {
    document.addEventListener('DOMContentLoaded', function() {
        renderNavbar();
        renderNavMenu();
        initAttendanceUI();
    });
}

// REPORTS PAGE - ensure nav menu renders
if (location.pathname.includes("reports.html")) {
    document.addEventListener('DOMContentLoaded', function() {
        renderNavbar();
        renderNavMenu();
    });
}

function initAttendanceUI() {
    const dateInput = document.getElementById('attendanceDate');
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;

    // render for selected date
    renderAttendanceForDate(today);

    // events
    dateInput.addEventListener('change', e => renderAttendanceForDate(e.target.value));
    document.getElementById('searchEmp').addEventListener('input', e => applySearch(e.target.value));
    document.getElementById('markAllPresent').addEventListener('click', () => bulkMark('Present'));
    document.getElementById('markAllAbsent').addEventListener('click', () => bulkMark('Absent'));
}

function getEmployees() {
    return JSON.parse(localStorage.getItem('employees') || '[]');
}

function renderAttendanceForDate(dateKey) {
    const employees = getEmployees();
    const grid = document.getElementById('attendanceGrid');
    grid.innerHTML = '';

    const attendance = JSON.parse(localStorage.getItem('attendance') || '{}');
    const dayRec = attendance[dateKey] || {};

    employees.forEach(emp => {
        const status = dayRec[emp.id] || '';

        const card = document.createElement('div');
        card.className = 'emp-card';

        card.innerHTML = `
            <div class="emp-name">${escapeHtml(emp.name || '—')}</div>
            <div class="emp-id">ID: ${escapeHtml(emp.id || '—')}</div>
            <div class="status-row">
                <span class="status-badge ${status === 'Present' ? 'status-present' : status === 'Absent' ? 'status-absent' : 'status-none'}" data-emp="${emp.id}">${status || 'Not marked'}</span>
            </div>
            <div class="actions">
                <button class="present-btn">Present</button>
                <button class="absent-btn">Absent</button>
            </div>
        `;

        // attach handlers
        card.querySelector('.present-btn').addEventListener('click', () => setAttendance(emp.id, 'Present', dateKey));
        card.querySelector('.absent-btn').addEventListener('click', () => setAttendance(emp.id, 'Absent', dateKey));

        grid.appendChild(card);
    });

    updateSummary(dateKey);
}

function setAttendance(empId, status, dateKey) {
    const attendance = JSON.parse(localStorage.getItem('attendance') || '{}');
    if (!attendance[dateKey]) attendance[dateKey] = {};
    attendance[dateKey][empId] = status;
    localStorage.setItem('attendance', JSON.stringify(attendance));

    // update UI badge for this employee
    const grid = document.getElementById('attendanceGrid');
    const badge = grid.querySelector(`.status-badge[data-emp="${empId}"]`);
    if (badge) {
        badge.innerText = status;
        badge.className = 'status-badge ' + (status === 'Present' ? 'status-present' : 'status-absent');
    }

    updateSummary(dateKey);
}

function updateSummary(dateKey) {
    const attendance = JSON.parse(localStorage.getItem('attendance') || '{}');
    const dayRec = attendance[dateKey] || {};
    const employees = getEmployees();

    let p = 0, a = 0, n = 0;
    employees.forEach(emp => {
        const s = dayRec[emp.id];
        if (s === 'Present') p++; else if (s === 'Absent') a++; else n++;
    });

    document.getElementById('attendanceSummary').innerText = `Present: ${p} • Absent: ${a} • Not marked: ${n}`;
}

function applySearch(text) {
    const q = (text || '').toLowerCase();
    document.querySelectorAll('.emp-card').forEach(card => {
        const name = card.querySelector('.emp-name').innerText.toLowerCase();
        const id = card.querySelector('.emp-id').innerText.toLowerCase();
        if (!q || name.includes(q) || id.includes(q)) card.style.display = '';
        else card.style.display = 'none';
    });
}

function bulkMark(status) {
    const dateKey = document.getElementById('attendanceDate').value;
    const employees = getEmployees();
    employees.forEach(emp => setAttendance(emp.id, status, dateKey));
}

function escapeHtml(s) {
    if (!s) return '';
    return s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
}

// REPORTS PAGE
function showWeekly() {
    generateReport(7);
}

function showMonthly(days) {
    generateReport(days);
}

function generateReport(days) {
    let employees = JSON.parse(localStorage.getItem("employees") || "[]");
    let attendance = JSON.parse(localStorage.getItem("attendance") || "{}");

    let html = "<table><tr><th>Name</th><th>Present</th><th>Absent</th></tr>";

    employees.forEach(emp => {
        let p = 0, a = 0;

        for (let i = 0; i < days; i++) {
            let d = new Date();
            d.setDate(d.getDate() - i);

            let dateKey = d.toISOString().split("T")[0];

            if (attendance[dateKey]?.[emp.id] === "Present") p++;
            if (attendance[dateKey]?.[emp.id] === "Absent") a++;
        }

        html += `<tr>
                    <td>${emp.name}</td>
                    <td class="present">${p}</td>
                    <td class="absent">${a}</td>
                </tr>`;
    });

    html += "</table>";

    document.getElementById("reportArea").innerHTML = html;
}
