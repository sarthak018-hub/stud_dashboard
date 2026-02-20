document.addEventListener('DOMContentLoaded', () => {
    // State
    let allStudents = [];
    let facultyList = [];
    let charts = {};
    const departments = ['Computer Science', 'Information Tech', 'Electronics', 'Mechanical', 'Civil'];

    // DOM Elements - Grouped for easier access
    const elements = {
        // Stats
        totalStudents: document.getElementById('totalStudents'),
        avgGPA: document.getElementById('avgGPA'),
        avgAttendance: document.getElementById('avgAttendance'),
        riskPercentage: document.getElementById('riskPercentage'),
        riskCountBadge: document.getElementById('riskCountBadge'),
        riskTableBody: document.getElementById('riskTableBody'),
        deptFilter: document.getElementById('deptFilter'),

        // Navigation & Sections
        navDashboard: document.getElementById('nav-dashboard'),
        navStudents: document.getElementById('nav-students'),
        navFaculty: document.getElementById('nav-faculty'),
        navSettings: document.getElementById('nav-settings'),

        sectionDashboard: document.getElementById('dashboard-section'),
        sectionStudents: document.getElementById('students-section'),
        sectionFaculty: document.getElementById('faculty-section'),
        sectionSettings: document.getElementById('settings-section'),

        // Search & Tables
        search: document.getElementById('search'),
        studentDirectorySearch: document.getElementById('studentDirectorySearch'),
        facultySearch: document.getElementById('facultySearch'),
        studentsTableBody: document.getElementById('studentsTableBody'),
        facultyGrid: document.getElementById('facultyGrid'),

        // Theme
        themeOptions: document.querySelectorAll('.theme-option')
    };

    // --- Navigation Logic ---
    function hideAllSections() {
        elements.sectionDashboard.classList.add('hidden');
        elements.sectionStudents.classList.add('hidden');
        elements.sectionFaculty.classList.add('hidden');
        elements.sectionSettings.classList.add('hidden');

        elements.navDashboard.classList.remove('active');
        elements.navStudents.classList.remove('active');
        elements.navFaculty.classList.remove('active');
        elements.navSettings.classList.remove('active');
    }

    elements.navDashboard.addEventListener('click', (e) => {
        e.preventDefault();
        hideAllSections();
        elements.sectionDashboard.classList.remove('hidden');
        elements.navDashboard.classList.add('active');
    });

    elements.navStudents.addEventListener('click', (e) => {
        e.preventDefault();
        hideAllSections();
        elements.sectionStudents.classList.remove('hidden');
        elements.navStudents.classList.add('active');
        renderStudentsTable(allStudents); // Render on view
    });

    elements.navFaculty.addEventListener('click', (e) => {
        e.preventDefault();
        hideAllSections();
        elements.sectionFaculty.classList.remove('hidden');
        elements.navFaculty.classList.add('active');
        renderFacultyGrid(facultyList); // Render on view
    });

    elements.navSettings.addEventListener('click', (e) => {
        e.preventDefault();
        hideAllSections();
        elements.sectionSettings.classList.remove('hidden');
        elements.navSettings.classList.add('active');
    });

    // --- Data & Init ---
    // Generate Dummy Faculty Data
    function generateFaculty() {
        const names = [
            "Dr. Suresh Patil", "Prof. Anjali Deshmukh", "Dr. Ramesh Kulkarni",
            "Prof. Priya Joshi", "Dr. Vilas Shinde", "Prof. Amit Pawar",
            "Dr. Neha Chavan", "Prof. Sanjay Gaikwad", "Prof. Rohan Kale",
            "Dr. Meera More", "Dr. Rajesh Deshpande", "Prof. Sneha Sawant"
        ];
        const roles = ["Head of Dept", "Professor", "Assistant Professor", "Senior Lecturer"];

        return names.map((name, i) => ({
            id: `FAC${100 + i}`,
            name: name,
            department: departments[i % departments.length],
            role: roles[i % roles.length],
            email: name.toLowerCase().replace(/Dr. /g, '').replace(/Prof. /g, '').replace(/ /g, '.') + '@university.edu'
        }));
    }

    function generateDummyStudents(count = 50) {
        console.warn('Generating dummy student data...');
        const dummyStudents = [];
        const firstNames = ["Aarav", "Arjun", "Vihaan", "Aditya", "Sai", "Rohan", "Atharva", "Ananya", "Diya", "Isha", "Pari", "Sanvi", "Riya", "Avni"];
        const lastNames = ["Patil", "Pawar", "Jadhav", "Shinde", "Chavan", "Gaikwad", "Kale", "More", "Deshmukh", "Joshi", "Kulkarni", "Sawant"];

        for (let i = 0; i < count; i++) {
            const index = i;
            const id = `CLG${1000 + i}`;
            const dept = departments[i % departments.length];
            const name = `${firstNames[i % firstNames.length]} ${lastNames[i % lastNames.length]}`;
            // Random stats
            const gpa = (Math.random() * (10 - 5) + 5).toFixed(2);
            const attendance = Math.floor(Math.random() * (100 - 40) + 40);

            dummyStudents.push({
                id: id,
                name: name,
                department: dept,
                gpa: parseFloat(gpa),
                attendance: attendance,
                academicScore: Math.floor(attendance / 10),
                placement: Math.random() > 0.7 ? 'Yes' : 'No'
            });
        }
        return dummyStudents;
    }

    async function fetchData() {
        try {
            console.log("Fetching CSV...");
            const response = await fetch('college_student_placement_dataset.csv');

            if (!response.ok) {
                throw new Error(`HTTP Error: ${response.status}`);
            }

            const data = await response.text();
            console.log("CSV Data loaded, length:", data.length);

            allStudents = parseCSV(data);

            if (allStudents.length === 0) {
                throw new Error("Parsed 0 students from CSV");
            } else {
                console.log(`Parsed ${allStudents.length} students.`);
                showNotification("Student Data Loaded Successfully", "success");
            }

        } catch (error) {
            console.error('Error loading data:', error);
            showNotification(`CSV Load Failed: ${error.message}. Using demo data.`, 'warning');

            // Fallback to dummy data so dashboard isn't empty
            allStudents = generateDummyStudents(100);
        } finally {
            // Always Init
            facultyList = generateFaculty();
            initDashboard();
            renderStudentsTable(allStudents);
            renderFacultyGrid(facultyList);
        }
    }

    // --- Search Logic ---

    // Dashboard Search (ID based)
    window.searchStudent = function () {
        const query = elements.search.value.trim().toUpperCase();
        if (query === '') {
            alert('Please enter a student ID');
            return;
        }

        const student = allStudents.find(student => student.id.toUpperCase().includes(query));
        if (student) {
            // Find and highlight in the filtered view? 
            // For now, let's filter the dashboard by that student's department to "show context"
            elements.deptFilter.value = student.department;
            updateDashboard(student.department);
            // alert(`Found Student: ${student.id} in ${student.department}. Standard GPA: ${student.gpa}`);
            // Better UX: Show customized modal or just focus, but alert is fine for now as per previous impl

            // Create a custom notification instead of alert for "human build" feel
            showNotification(`Found ${student.name} (${student.id})`, 'success');

        } else {
            showNotification('Student not found!', 'error');
        }
    };

    function showNotification(msg, type = 'info') {
        const div = document.createElement('div');
        div.style.position = 'fixed';
        div.style.bottom = '20px';
        div.style.right = '20px';
        div.style.background = type === 'success' ? '#22c55e' : '#ef4444';
        div.style.color = 'white';
        div.style.padding = '1rem 2rem';
        div.style.borderRadius = '12px';
        div.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1)';
        div.style.zIndex = '1000';
        div.style.animation = 'slideUpFade 0.3s ease';
        div.textContent = msg;
        document.body.appendChild(div);
        setTimeout(() => {
            div.style.opacity = '0';
            setTimeout(() => div.remove(), 300);
        }, 3000);
    }

    // Student Dir Search (Name/ID/Dept)
    elements.studentDirectorySearch.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const filtered = allStudents.filter(s =>
            s.id.toLowerCase().includes(query) ||
            s.department.toLowerCase().includes(query) ||
            s.name.toLowerCase().includes(query) // Synthesized name
        );
        renderStudentsTable(filtered);
    });

    // Faculty Search (Name/Dept)
    elements.facultySearch.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const filtered = facultyList.filter(f =>
            f.name.toLowerCase().includes(query) ||
            f.department.toLowerCase().includes(query)
        );
        renderFacultyGrid(filtered);
    });


    // --- Rendering ---

    function parseCSV(csvText) {
        // Handle CRLF (Windows) and LF (Unix)
        const lines = csvText.trim().replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');

        // Remove header and map
        return lines.slice(1).map((line) => {
            const values = line.split(',');
            // Clean up values
            const cleanValues = values.map(v => v ? v.trim() : '');

            // Safety check for empty lines or malformed rows
            if (cleanValues.length < 5) return null;

            const student = {};
            student.id = cleanValues[0];
            student.gpa = parseFloat(cleanValues[3]);
            student.academicScore = parseInt(cleanValues[4]);
            student.placement = cleanValues[9] || 'No';

            // Validation
            if (isNaN(student.gpa)) student.gpa = 0.0;
            if (isNaN(student.academicScore)) student.academicScore = 0;

            // Synthesize Missing Data
            const deptIndex = student.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % departments.length;
            student.department = departments[deptIndex];

            // Synthesize Name for "Human" feel
            const firstNames = ["Aarav", "Arjun", "Vihaan", "Aditya", "Sai", "Rohan", "Atharva", "Ananya", "Diya", "Isha", "Pari", "Sanvi", "Riya", "Avni"];
            const lastNames = ["Patil", "Pawar", "Jadhav", "Shinde", "Chavan", "Gaikwad", "Kale", "More", "Deshmukh", "Joshi", "Kulkarni", "Sawant"];
            // Use ID hash to keep name consistent for same ID
            const charCodeSum = student.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
            student.name = `${firstNames[charCodeSum % firstNames.length]} ${lastNames[(charCodeSum * 2) % lastNames.length]}`;

            let baseAtt = student.academicScore * 10;
            if (baseAtt > 95) baseAtt = 98;
            if (baseAtt < 30) baseAtt = 30;
            student.attendance = baseAtt;

            return student;
        }).filter(s => s !== null);
    }

    function renderStudentsTable(students) {
        // Limit to 100 for performance if massive
        const displayList = students.slice(0, 100);
        if (displayList.length === 0) {
            elements.studentsTableBody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:2rem;color:var(--text-secondary);">No students found matching your search.</td></tr>';
            return;
        }

        elements.studentsTableBody.innerHTML = displayList.map(s => `
            <tr>
                <td><b>${s.id}</b></td>
                <td><div style="display:flex;align-items:center;gap:10px;">
                    <div style="width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg, #e0e7ff, #c7d2fe);color:#4f46e5;display:flex;align-items:center;justify-content:center;font-size:0.8rem;font-weight:bold;">${s.name.charAt(0)}</div>
                    ${s.name}
                </div></td>
                <td><span class="badge" style="background:${getDeptColor(s.department)};color:#fff;padding:0.2rem 0.6rem;border-radius:12px;font-size:0.8rem;">${s.department}</span></td>
                <td>${s.gpa}</td>
                <td>
                    <div style="width:100px;background:#e5e7eb;height:6px;border-radius:3px;overflow:hidden;position:relative;">
                        <div style="width:${s.attendance}%;background:${s.attendance > 75 ? '#22c55e' : '#ef4444'};height:100%;border-radius:3px;"></div>
                    </div>
                    <span style="font-size:0.8rem;color:var(--text-secondary);">${s.attendance}%</span>
                </td>
                <td>${s.placement === 'Yes' ? '<span style="color:#22c55e;font-weight:600;"><i class="fa-solid fa-check-circle"></i> Placed</span>' : '<span style="color:#94a3b8;"><i class="fa-solid fa-circle-notch"></i> Pending</span>'}</td>
            </tr>
        `).join('');
    }

    function getDeptColor(dept) {
        const colors = {
            'Computer Science': '#4f46e5', // Indigo
            'Information Tech': '#0ea5e9', // Sky
            'Electronics': '#f59e0b', // Amber
            'Mechanical': '#ef4444', // Red
            'Civil': '#84cc16' // Lime
        };
        return colors[dept] || '#64748b';
    }

    function renderFacultyGrid(faculty) {
        if (faculty.length === 0) {
            elements.facultyGrid.innerHTML = '<p style="text-align:center;width:100%;grid-column:1/-1;padding:2rem;color:var(--text-secondary);">No faculty found.</p>';
            return;
        }

        elements.facultyGrid.innerHTML = faculty.map(f => `
            <div class="faculty-card">
                <div class="faculty-avatar">
                   ${f.name.split(' ').pop().charAt(0)}
                </div>
                <div class="faculty-info">
                    <h3>${f.name}</h3>
                    <p style="color:var(--accent-blue);font-weight:600;margin-bottom:0.2rem;letter-spacing:0.5px;text-transform:uppercase;font-size:0.75rem;">${f.role}</p>
                    <p>${f.department}</p>
                </div>
                <div class="faculty-actions">
                    <button class="btn-contact" onclick="alert('Email sent to ${f.email}')"><i class="fa-solid fa-envelope"></i> Email</button>
                    <button class="btn-contact" onclick="alert('Schedule opened for ${f.name}')"><i class="fa-regular fa-calendar-alt"></i> Schedule</button>
                </div>
            </div>
        `).join('');
    }

    function initDashboard() {
        updateDashboard('All');
    }

    function updateDashboard(deptFilter) {
        // Filter Data
        const filteredData = deptFilter === 'All'
            ? allStudents
            : allStudents.filter(s => s.department === deptFilter);

        // Calculate KPIs
        const total = filteredData.length;
        const avgGpa = total ? (filteredData.reduce((sum, s) => sum + s.gpa, 0) / total).toFixed(2) : 0;
        const avgAtt = total ? Math.round(filteredData.reduce((sum, s) => sum + s.attendance, 0) / total) : 0;

        // Risk Analysis
        const riskThresholdGPA = 7.0;
        const riskThresholdAtt = 70;
        const atRiskStudents = filteredData.filter(s => s.gpa < riskThresholdGPA && s.attendance < riskThresholdAtt);
        const riskPct = total ? ((atRiskStudents.length / total) * 100).toFixed(1) : 0;

        // Update DOM
        elements.totalStudents.innerText = total.toLocaleString();
        elements.avgGPA.innerText = avgGpa;
        elements.avgAttendance.innerText = avgAtt + '%';
        elements.riskPercentage.innerText = riskPct + '%';
        elements.riskCountBadge.innerText = `${atRiskStudents.length} Found`;

        // Update Charts
        updateBarChart(filteredData);
        updateDonutChart(filteredData);
        updateScatterChart(filteredData);
        updateRiskTable(atRiskStudents);
    }

    function updateRiskTable(students) {
        elements.riskTableBody.innerHTML = '';
        // Show top 20 max to avoid lag
        students.slice(0, 20).forEach(s => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${s.id}</td>
                <td>${s.department}</td>
                <td>${s.gpa}</td>
                <td>${s.attendance}%</td>
                <td><span class="status-risk">At Risk</span></td>
            `;
            elements.riskTableBody.appendChild(row);
        });
    }

    /* --- CHART CONFIGS --- */
    Chart.defaults.color = '#64748b'; // Default for Light Theme
    Chart.defaults.font.family = "'Outfit', sans-serif";

    function updateBarChart(data) {
        const ctx = document.getElementById('barChart').getContext('2d');

        let labels = departments;
        let datasetData = [];

        if (elements.deptFilter.value !== 'All') {
            labels = elements.deptFilter.value === 'All' ? departments : [elements.deptFilter.value];
        }

        datasetData = labels.map(dept => {
            const deptStudents = allStudents.filter(s => s.department === dept);
            if (deptStudents.length === 0) return 0;
            return (deptStudents.reduce((sum, s) => sum + s.gpa, 0) / deptStudents.length).toFixed(2);
        });

        // If chart exists, we just update data usually, but since labels might change drastically
        // and we are simple here, destroy/recreate is robust
        if (charts.bar) charts.bar.destroy();

        charts.bar = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Average GPA',
                    data: datasetData,
                    backgroundColor: [
                        'rgba(88, 166, 255, 0.6)',
                        'rgba(137, 87, 229, 0.6)',
                        'rgba(63, 185, 80, 0.6)',
                        'rgba(210, 153, 34, 0.6)',
                        'rgba(218, 54, 51, 0.6)'
                    ],
                    borderColor: 'transparent',
                    borderRadius: 6,
                    barThickness: 30
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 10,
                        grid: { color: 'rgba(0,0,0,0.05)' } // Initial (Light)
                    },
                    x: {
                        grid: { display: false }
                    }
                },
                animation: {
                    duration: 1000,
                    easing: 'easeOutQuart'
                }
            }
        });
    }

    function updateDonutChart(data) {
        const ctx = document.getElementById('donutChart').getContext('2d');

        const placed = data.filter(s => s.placement === 'Yes').length;
        const notPlaced = data.filter(s => s.placement === 'No').length; // Assuming 'No' or other

        if (charts.donut) charts.donut.destroy();

        charts.donut = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Placed', 'Not Placed'],
                datasets: [{
                    data: [placed, notPlaced],
                    backgroundColor: [
                        '#3fb950', // Green
                        '#da3633'  // Red
                    ],
                    borderWidth: 0,
                    hoverOffset: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '70%',
                plugins: {
                    legend: { position: 'bottom' }
                }
            }
        });
    }

    function updateScatterChart(data) {
        const ctx = document.getElementById('scatterChart').getContext('2d');

        const scatterData = data.slice(0, 300).map(s => ({
            x: s.attendance,
            y: s.gpa
        }));

        if (charts.scatter) charts.scatter.destroy();

        charts.scatter = new Chart(ctx, {
            type: 'scatter',
            data: {
                datasets: [{
                    label: 'Student',
                    data: scatterData,
                    backgroundColor: 'rgba(88, 166, 255, 0.5)',
                    pointRadius: 3,
                    pointHoverRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        title: { display: true, text: 'Attendance (%)' },
                        min: 0,
                        max: 100,
                        grid: { color: 'rgba(0,0,0,0.05)' } // Initial (Light)
                    },
                    y: {
                        title: { display: true, text: 'GPA' },
                        min: 0,
                        max: 10,
                        grid: { color: 'rgba(0,0,0,0.05)' } // Initial (Light)
                    }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: (context) => `Att: ${context.parsed.x}%, GPA: ${context.parsed.y}`
                        }
                    }
                }
            }
        });
    }

    // Theme Switching
    elements.deptFilter.addEventListener('change', (e) => {
        updateDashboard(e.target.value);
    });

    elements.themeOptions.forEach(option => {
        option.addEventListener('click', () => {
            const theme = option.getAttribute('data-theme');
            setTheme(theme);
        });
    });

    function setTheme(theme) {
        // Update Body
        if (theme === 'light') {
            document.body.removeAttribute('data-theme');
        } else {
            document.body.setAttribute('data-theme', theme);
        }

        // Update Active Selection
        elements.themeOptions.forEach(opt => {
            opt.classList.remove('active');
            if (opt.getAttribute('data-theme') === theme) {
                opt.classList.add('active');
            }
        });

        // Update Charts Colors
        updateChartTheme(theme);
    }

    function updateChartTheme(theme) {
        const isDark = theme !== 'light';
        const color = isDark ? '#8b949e' : '#64748b';
        const gridColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';

        Chart.defaults.color = color;

        // Helper to update specific chart instance
        const updateChart = (chart) => {
            if (!chart) return;
            // Update scales if they exist
            if (chart.options.scales) {
                if (chart.options.scales.x) chart.options.scales.x.grid.color = gridColor;
                if (chart.options.scales.y) chart.options.scales.y.grid.color = gridColor;
            }
            chart.update();
        };

        updateChart(charts.bar);
        updateChart(charts.scatter);
        if (charts.donut) charts.donut.update();
    }
    // Initialize
    fetchData();
});
