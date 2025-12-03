// LOGIN WITH PIN SUPPORT
function togglePINMode() {
    const usePIN = document.getElementById("usePIN").checked;
    const passField = document.getElementById("adminPass");
    const pinField = document.getElementById("adminPIN");

    if (usePIN) {
        passField.style.display = "none";
        pinField.style.display = "block";
        pinField.focus();
    } else {
        passField.style.display = "block";
        pinField.style.display = "none";
        passField.focus();
    }
}

function setupPIN() {
    const adminName = prompt("Enter Admin Name to set PIN for:");
    if (!adminName) return;

    const pin = prompt("Enter a 4-digit PIN (or leave blank to skip):");
    if (!pin) return;

    if (!/^\d{4}$/.test(pin)) {
        alert("PIN must be exactly 4 digits!");
        return;
    }

    localStorage.setItem("pinAdminName", adminName);
    localStorage.setItem("adminPIN", pin);
    alert(`PIN setup complete for ${adminName}`);
}

function login() {
    const usePIN = document.getElementById("usePIN").checked;
    let name = document.getElementById("adminName").value.trim();
    
    if (!name) {
        alert("Please enter Admin Name");
        return;
    }

    if (usePIN) {
        // PIN Login mode
        const pin = document.getElementById("adminPIN").value.trim();
        if (!pin) {
            alert("Please enter PIN");
            return;
        }

        if (!/^\d{4}$/.test(pin)) {
            alert("PIN must be 4 digits");
            return;
        }

        const storedAdminName = localStorage.getItem("pinAdminName");
        const storedPIN = localStorage.getItem("adminPIN");

        if (name !== storedAdminName || pin !== storedPIN) {
            alert("Invalid Admin Name or PIN");
            return;
        }

        localStorage.setItem("adminName", name);
        localStorage.setItem("loginType", "PIN");
        window.location.href = "dashboard.html";
    } else {
        // Password Login mode
        let pass = document.getElementById("adminPass").value;
        if (!pass) {
            alert("Enter login details");
            return;
        }

        localStorage.setItem("adminName", name);
        localStorage.setItem("adminPass", pass);
        localStorage.setItem("loginType", "PASSWORD");
        window.location.href = "dashboard.html";
    }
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

// THEME FUNCTIONS
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    applyTheme(savedTheme);
}

function applyTheme(theme) {
    if (theme === 'dark') {
        document.body.classList.add('dark-mode');
        localStorage.setItem('theme', 'dark');
    } else {
        document.body.classList.remove('dark-mode');
        localStorage.setItem('theme', 'light');
    }
    updateThemeToggle();
}

function toggleTheme() {
    const isDark = document.body.classList.contains('dark-mode');
    applyTheme(isDark ? 'light' : 'dark');
}

function updateThemeToggle() {
    const toggle = document.querySelector('.theme-toggle');
    if (toggle) {
        const isDark = document.body.classList.contains('dark-mode');
        toggle.innerText = isDark ? '☀️ Light' : '🌙 Dark';
    }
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

    // Add theme toggle button
    const themeBtn = document.createElement('button');
    themeBtn.className = 'theme-toggle';
    themeBtn.onclick = toggleTheme;
    const isDark = document.body.classList.contains('dark-mode');
    themeBtn.innerText = isDark ? '☀️ Light' : '🌙 Dark';
    navMenu.appendChild(themeBtn);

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
    initTheme();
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

    const name = (document.getElementById("empName").value || '').trim();
    const phone = (document.getElementById("empPhone").value || '').trim();
    const email = (document.getElementById("empEmail").value || '').trim();
    const id = (document.getElementById("empId").value || '').trim();
    const dept = (document.getElementById("empDept").value || '').trim();
    const role = (document.getElementById("empRole").value || '').trim();
    const join = (document.getElementById("empJoin").value || '').trim();

    if (!name || !id) {
        alert('Please enter at least Name and Employee ID');
        return;
    }

    // prevent duplicate IDs
    if (employees.some(e => e.id === id)) {
        alert('Employee ID already exists. Please use a unique ID.');
        return;
    }

    const emp = { name, phone, email, id, dept, role, joiningDate: join };
    employees.push(emp);
    localStorage.setItem("employees", JSON.stringify(employees));

    // clear form fields
    ['empName','empPhone','empEmail','empId','empDept','empRole','empJoin'].forEach(idf => {
        const el = document.getElementById(idf);
        if (el) el.value = '';
    });

    alert("Employee Added Successfully!");

    // update dashboard count/list if present
    const empCount = document.getElementById("employeeCount");
    if (empCount) empCount.innerText = `Total Employees: ${employees.length}`;
    if (typeof renderEmployeeList === 'function') renderEmployeeList();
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
            <div class="emp-dept">Dept: ${escapeHtml(emp.dept || '—')}</div>
            <div class="emp-role">Role: ${escapeHtml(emp.role || '—')}</div>
            <div class="emp-join">Joined: ${escapeHtml(emp.joiningDate || '—')}</div>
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
        const name = (card.querySelector('.emp-name')?.innerText || '').toLowerCase();
        const id = (card.querySelector('.emp-id')?.innerText || '').toLowerCase();
        const dept = (card.querySelector('.emp-dept')?.innerText || '').toLowerCase();
        const role = (card.querySelector('.emp-role')?.innerText || '').toLowerCase();

        if (!q || name.includes(q) || id.includes(q) || dept.includes(q) || role.includes(q)) card.style.display = '';
        else card.style.display = 'none';
    });
}

// Render employee list on dashboard with search
function renderEmployeeList() {
    const employees = getEmployees();
    const container = document.getElementById('employeeList');
    if (!container) return;
    if (employees.length === 0) {
        container.innerHTML = '<div style="color:#666">No employees yet. Use Add Employee to create one.</div>';
        return;
    }

    let html = '<table style="width:100%;border-collapse:collapse">';
    html += '<tr><th style="text-align:left;padding:6px;border-bottom:1px solid #eee">Name</th><th style="text-align:left;padding:6px;border-bottom:1px solid #eee">ID</th><th style="text-align:left;padding:6px;border-bottom:1px solid #eee">Department</th><th style="text-align:left;padding:6px;border-bottom:1px solid #eee">Role</th><th style="text-align:left;padding:6px;border-bottom:1px solid #eee">Joined</th></tr>';

    employees.forEach(emp => {
        html += `<tr class="emp-row"><td style="padding:8px;border-bottom:1px solid #fafafa">${escapeHtml(emp.name || '')}</td><td style="padding:8px;border-bottom:1px solid #fafafa">${escapeHtml(emp.id || '')}</td><td style="padding:8px;border-bottom:1px solid #fafafa">${escapeHtml(emp.dept || '')}</td><td style="padding:8px;border-bottom:1px solid #fafafa">${escapeHtml(emp.role || '')}</td><td style="padding:8px;border-bottom:1px solid #fafafa">${escapeHtml(emp.joiningDate || '')}</td></tr>`;
    });

    html += '</table>';
    container.innerHTML = html;

    // attach dashboard search handler
    const input = document.getElementById('searchDashboard');
    if (input) {
        input.removeEventListener('input', dashboardSearchHandler);
        input.addEventListener('input', dashboardSearchHandler);
    }
}

function dashboardSearchHandler(e) {
    const q = (e.target.value || '').toLowerCase();
    document.querySelectorAll('#employeeList .emp-row').forEach(row => {
        const text = row.innerText.toLowerCase();
        row.style.display = (!q || text.includes(q)) ? '' : 'none';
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

// EXPORT FUNCTIONS
function getReportData() {
    let employees = JSON.parse(localStorage.getItem("employees") || "[]");
    let attendance = JSON.parse(localStorage.getItem("attendance") || "{}");
    let data = [];

    // For last 30 days
    for (let i = 0; i < 30; i++) {
        let d = new Date();
        d.setDate(d.getDate() - i);
        let dateKey = d.toISOString().split("T")[0];

        employees.forEach(emp => {
            let status = attendance[dateKey]?.[emp.id] || 'Not marked';
            data.push({
                date: dateKey,
                name: emp.name,
                id: emp.id,
                dept: emp.dept || '',
                role: emp.role || '',
                joined: emp.joiningDate || '',
                status: status
            });
        });
    }
    return data;
}

// CSV Export
function exportToCSV() {
    let data = getReportData();
    let csvContent = "Date,Name,ID,Department,Role,Joined Date,Status\n";

    data.forEach(row => {
        let date = row.date;
        let name = escapeCSV(row.name);
        let id = row.id;
        let dept = escapeCSV(row.dept);
        let role = escapeCSV(row.role);
        let joined = row.joined;
        let status = row.status;

        csvContent += `${date},"${name}",${id},"${dept}","${role}",${joined},${status}\n`;
    });

    downloadFile(csvContent, 'attendance_report.csv', 'text/csv');
}

// Excel Export
function exportToExcel() {
    let data = getReportData();
    
    // Convert to sheet format
    let sheetData = [
        ['Date', 'Name', 'ID', 'Department', 'Role', 'Joined Date', 'Status']
    ];

    data.forEach(row => {
        sheetData.push([
            row.date,
            row.name,
            row.id,
            row.dept,
            row.role,
            row.joined,
            row.status
        ]);
    });

    let workbook = XLSX.utils.book_new();
    let worksheet = XLSX.utils.aoa_to_sheet(sheetData);
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Attendance');
    XLSX.writeFile(workbook, 'attendance_report.xlsx');
}

// PDF Export
function exportToPDF() {
    let data = getReportData();
    const { jsPDF } = window.jspdf;
    let pdf = new jsPDF();

    let pageWidth = pdf.internal.pageSize.getWidth();
    let pageHeight = pdf.internal.pageSize.getHeight();
    let margin = 10;
    let y = margin + 10;

    // Title
    pdf.setFontSize(16);
    pdf.text('Attendance Report', pageWidth / 2, y, { align: 'center' });
    y += 10;

    // Company info
    let company = localStorage.getItem('companyName') || 'Company';
    pdf.setFontSize(10);
    pdf.text(`Company: ${company}`, margin, y);
    y += 5;
    pdf.text(`Generated: ${new Date().toLocaleDateString()}`, margin, y);
    y += 10;

    // Table
    let tableStartY = y;
    let cols = ['Date', 'Name', 'ID', 'Dept', 'Role', 'Status'];
    let colWidths = [25, 35, 20, 30, 30, 20];

    // Header
    pdf.setFontSize(9);
    pdf.setFillColor(102, 126, 234);
    pdf.setTextColor(255, 255, 255);
    let x = margin;
    cols.forEach((col, idx) => {
        pdf.rect(x, tableStartY, colWidths[idx], 6, 'F');
        pdf.text(col, x + 1, tableStartY + 4);
        x += colWidths[idx];
    });

    // Rows
    pdf.setFontSize(8);
    pdf.setTextColor(0, 0, 0);
    y = tableStartY + 7;
    let rowH = 5;

    data.forEach((row, idx) => {
        if (y + rowH > pageHeight - margin) {
            pdf.addPage();
            y = margin;
        }

        x = margin;
        let rowData = [row.date, row.name.substring(0, 20), row.id, row.dept.substring(0, 10), row.role.substring(0, 10), row.status];
        
        rowData.forEach((cell, cidx) => {
            if (idx % 2 === 0) pdf.setFillColor(245, 245, 245);
            else pdf.setFillColor(255, 255, 255);
            pdf.rect(x, y, colWidths[cidx], rowH, 'F');
            pdf.text(String(cell), x + 1, y + 3);
            x += colWidths[cidx];
        });
        y += rowH;
    });

    pdf.save('attendance_report.pdf');
}

// Helper function to escape CSV values
function escapeCSV(val) {
    if (!val) return '';
    return String(val).replace(/"/g, '""');
}

// Helper function to download file
function downloadFile(content, filename, type) {
    let blob = new Blob([content], { type: type + ';charset=utf-8;' });
    let link = document.createElement('a');
    link.setAttribute('href', URL.createObjectURL(blob));
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
