let employees = [];
let departments = [];
let positions = [];
let currentEditId = null;

document.addEventListener('DOMContentLoaded', function() {
    loadEmployees();
    loadDepartments();
    loadPositions();
    loadUserProfile();
    
    document.getElementById('addEmployeeBtn').addEventListener('click', showAddEmployeeModal);
    document.getElementById('employeeForm').addEventListener('submit', handleEmployeeSubmit);
    document.getElementById('cancelBtn').addEventListener('click', hideEmployeeModal);
    document.querySelector('.close').addEventListener('click', hideEmployeeModal);
    document.getElementById('searchInput').addEventListener('input', filterEmployees);
    document.getElementById('filterStatus').addEventListener('change', filterEmployees);
});

async function loadEmployees() {
    try {
        const response = await fetch('/api/employees');
        employees = await response.json();
        renderEmployees();
    } catch (error) {
        console.error('Error loading employees:', error);
    }
}

async function loadDepartments() {
    try {
        const response = await fetch('/api/departments');
        departments = await response.json();
        populateDepartmentSelect();
    } catch (error) {
        console.error('Error loading departments:', error);
    }
}

async function loadPositions() {
    try {
        const response = await fetch('/api/positions');
        positions = await response.json();
        populatePositionSelect();
    } catch (error) {
        console.error('Error loading positions:', error);
    }
}

function populateDepartmentSelect() {
    const select = document.getElementById('department');
    select.innerHTML = '<option value="">Select Department</option>';
    departments.forEach(dept => {
        const option = document.createElement('option');
        option.value = dept.id;
        option.textContent = dept.name;
        select.appendChild(option);
    });
}

function populatePositionSelect() {
    const select = document.getElementById('position');
    select.innerHTML = '<option value="">Select Position</option>';
    positions.forEach(pos => {
        const option = document.createElement('option');
        option.value = pos.id;
        option.textContent = pos.title;
        select.appendChild(option);
    });
}

function renderEmployees(filteredEmployees = null) {
    const tbody = document.getElementById('employeesTableBody');
    const employeesToRender = filteredEmployees || employees;
    
    tbody.innerHTML = '';
    employeesToRender.forEach(employee => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${employee.full_name}</td>
            <td>${formatDate(employee.birth_date)}</td>
            <td>${employee.gender}</td>
            <td>${employee.phone || 'N/A'}</td>
            <td>${employee.email || 'N/A'}</td>
            <td>${employee.position_title || 'N/A'}</td>
            <td>${employee.department_name || 'N/A'}</td>
            <td>${formatDate(employee.hire_date)}</td>
            <td><span class="employee-status status-${employee.employment_status}">${employee.employment_status}</span></td>
            <td>
                <button class="btn-edit" onclick="editEmployee(${employee.id})">Edit</button>
                <button class="btn-danger" onclick="deleteEmployee(${employee.id})">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function filterEmployees() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const statusFilter = document.getElementById('filterStatus').value;
    
    const filtered = employees.filter(employee => {
        const matchesSearch = !searchTerm || 
            employee.full_name.toLowerCase().includes(searchTerm) ||
            (employee.position_title && employee.position_title.toLowerCase().includes(searchTerm)) ||
            (employee.department_name && employee.department_name.toLowerCase().includes(searchTerm));
        
        const matchesStatus = !statusFilter || employee.employment_status === statusFilter;
        
        return matchesSearch && matchesStatus;
    });
    
    renderEmployees(filtered);
}

function showAddEmployeeModal() {
    currentEditId = null;
    document.getElementById('modalTitle').textContent = 'Add Employee';
    document.getElementById('employeeForm').reset();
    document.getElementById('employeeModal').style.display = 'block';
}

function editEmployee(id) {
    currentEditId = id;
    const employee = employees.find(emp => emp.id === id);
    
    document.getElementById('modalTitle').textContent = 'Edit Employee';
    document.getElementById('fullName').value = employee.full_name;
    document.getElementById('birthDate').value = employee.birth_date;
    document.getElementById('gender').value = employee.gender;
    document.getElementById('address').value = employee.address || '';
    document.getElementById('phone').value = employee.phone || '';
    document.getElementById('email').value = employee.email || '';
    document.getElementById('department').value = employee.department_id || '';
    document.getElementById('position').value = employee.position_id || '';
    document.getElementById('hireDate').value = employee.hire_date;
    document.getElementById('employmentStatus').value = employee.employment_status;
    
    document.getElementById('employeeModal').style.display = 'block';
}

function hideEmployeeModal() {
    document.getElementById('employeeModal').style.display = 'none';
    document.getElementById('employeeForm').reset();
    currentEditId = null;
}

async function handleEmployeeSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    try {
        let response;
        if (currentEditId) {
            response = await fetch(`/api/employees/${currentEditId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
        } else {
            response = await fetch('/api/employees', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
        }
        
        if (response.ok) {
            hideEmployeeModal();
            loadEmployees();
        } else {
            alert('Error saving employee');
        }
    } catch (error) {
        console.error('Error saving employee:', error);
        alert('Error saving employee');
    }
}

async function deleteEmployee(id) {
    if (confirm('Are you sure you want to delete this employee?')) {
        try {
            const response = await fetch(`/api/employees/${id}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                loadEmployees();
            } else {
                alert('Error deleting employee');
            }
        } catch (error) {
            console.error('Error deleting employee:', error);
            alert('Error deleting employee');
        }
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

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU');
}
