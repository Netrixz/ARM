document.addEventListener('DOMContentLoaded', function() {
    loadDashboardData();
    loadUserProfile();
});

async function loadDashboardData() {
    try {
        const [employeesResponse, departmentsResponse, positionsResponse] = await Promise.all([
            fetch('/api/employees'),
            fetch('/api/departments'),
            fetch('/api/positions')
        ]);

        const employees = await employeesResponse.json();
        const departments = await departmentsResponse.json();
        const positions = await positionsResponse.json();

        document.getElementById('totalEmployees').textContent = employees.length;
        document.getElementById('totalDepartments').textContent = departments.length;
        document.getElementById('totalPositions').textContent = positions.length;
        
        const activeEmployees = employees.filter(emp => emp.employment_status === 'active');
        document.getElementById('activeEmployees').textContent = activeEmployees.length;

        const recentEmployees = employees
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
            .slice(0, 5);

        const recentEmployeesList = document.getElementById('recentEmployeesList');
        recentEmployeesList.innerHTML = '';
        
        recentEmployees.forEach(employee => {
            const employeeDiv = document.createElement('div');
            employeeDiv.className = 'recent-employee-item';
            employeeDiv.innerHTML = `
                <div class="employee-info">
                    <div class="employee-name">${employee.full_name}</div>
                    <div class="employee-position">${employee.position_title || 'N/A'} - ${employee.department_name || 'N/A'}</div>
                </div>
                <div class="employee-status status-${employee.employment_status}">${employee.employment_status}</div>
            `;
            recentEmployeesList.appendChild(employeeDiv);
        });
    } catch (error) {
        console.error('Error loading dashboard data:', error);
    }
}

async function loadUserProfile() {
    try {
        const response = await fetch('/api/user/profile');
        const user = await response.json();
        
        document.getElementById('currentUser').textContent = `${user.username} (${user.role})`;
        
        if (user.role === 'admin') {
            document.getElementById('adminLink').style.display = 'block';
        }
    } catch (error) {
        console.error('Error loading user profile:', error);
    }
}
