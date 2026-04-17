const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const path = require('path');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const app = express();
const port = 3000;

const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'hr_management',
    password: 'Microsoftsucks777',
    port: 5432,
});

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
    secret: 'hr_management_secret',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false }
}));

function isAuthenticated(req, res, next) {
    if (req.session.user) {
        return next();
    }
    res.redirect('/login');
}

function isAdmin(req, res, next) {
    if (req.session.user && req.session.user.role === 'admin') {
        return next();
    }
    res.status(403).send('Access denied');
}

app.get('/', (req, res) => {
    if (req.session.user) {
        res.redirect('/dashboard');
    } else {
        res.redirect('/login');
    }
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    
    try {
        const result = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
        const user = result.rows[0];
        
        if (user && await bcrypt.compare(password, user.password)) {
            req.session.user = {
                id: user.id,
                username: user.username,
                role: user.role
            };
            res.redirect('/dashboard');
        } else {
            res.redirect('/login?error=1');
        }
    } catch (err) {
        console.error(err);
        res.status(500).send('Server error');
    }
});

app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/login');
});

app.get('/dashboard', isAuthenticated, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

app.get('/employees', isAuthenticated, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'employees.html'));
});

app.get('/departments', isAuthenticated, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'departments.html'));
});

app.get('/positions', isAuthenticated, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'positions.html'));
});

app.get('/profile', isAuthenticated, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'profile.html'));
});

app.get('/admin', isAdmin, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.get('/api/employees', isAuthenticated, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT e.*, d.name as department_name, p.title as position_title 
            FROM employees e
            LEFT JOIN departments d ON e.department_id = d.id
            LEFT JOIN positions p ON e.position_id = p.id
            ORDER BY e.full_name
        `);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.post('/api/employees', isAuthenticated, async (req, res) => {
    const { full_name, birth_date, gender, address, phone, email, position_id, department_id, hire_date, employment_status } = req.body;
    
    try {
        const result = await pool.query(`
            INSERT INTO employees (full_name, birth_date, gender, address, phone, email, position_id, department_id, hire_date, employment_status)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
            RETURNING *
        `, [full_name, birth_date, gender, address, phone, email, position_id, department_id, hire_date, employment_status]);
        
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.put('/api/employees/:id', isAuthenticated, async (req, res) => {
    const { id } = req.params;
    const { full_name, birth_date, gender, address, phone, email, position_id, department_id, hire_date, employment_status } = req.body;
    
    try {
        const result = await pool.query(`
            UPDATE employees 
            SET full_name = $1, birth_date = $2, gender = $3, address = $4, phone = $5, email = $6, 
                position_id = $7, department_id = $8, hire_date = $9, employment_status = $10, updated_at = CURRENT_TIMESTAMP
            WHERE id = $11
            RETURNING *
        `, [full_name, birth_date, gender, address, phone, email, position_id, department_id, hire_date, employment_status, id]);
        
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.delete('/api/employees/:id', isAuthenticated, async (req, res) => {
    const { id } = req.params;
    
    try {
        await pool.query('DELETE FROM employees WHERE id = $1', [id]);
        res.json({ message: 'Employee deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.get('/api/departments', isAuthenticated, async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM departments ORDER BY name');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.post('/api/departments', isAuthenticated, async (req, res) => {
    const { name, description } = req.body;
    
    try {
        const result = await pool.query('INSERT INTO departments (name, description) VALUES ($1, $2) RETURNING *', [name, description]);
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.get('/api/positions', isAuthenticated, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT p.*, d.name as department_name 
            FROM positions p
            LEFT JOIN departments d ON p.department_id = d.id
            ORDER BY p.title
        `);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.post('/api/positions', isAuthenticated, async (req, res) => {
    const { title, description, department_id } = req.body;
    
    try {
        const result = await pool.query('INSERT INTO positions (title, description, department_id) VALUES ($1, $2, $3) RETURNING *', [title, description, department_id]);
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.get('/api/users', isAdmin, async (req, res) => {
    try {
        const result = await pool.query('SELECT id, username, role, created_at FROM users ORDER BY username');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.post('/api/users', isAdmin, async (req, res) => {
    const { username, password, role } = req.body;
    
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const result = await pool.query('INSERT INTO users (username, password, role) VALUES ($1, $2, $3) RETURNING id, username, role, created_at', [username, hashedPassword, role]);
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.put('/api/users/:id', isAdmin, async (req, res) => {
    const { id } = req.params;
    const { role } = req.body;
    
    try {
        const result = await pool.query('UPDATE users SET role = $1 WHERE id = $2 RETURNING id, username, role, created_at', [role, id]);
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.delete('/api/users/:id', isAdmin, async (req, res) => {
    const { id } = req.params;
    
    try {
        await pool.query('DELETE FROM users WHERE id = $1', [id]);
        res.json({ message: 'User deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.get('/api/user/profile', isAuthenticated, async (req, res) => {
    try {
        const result = await pool.query('SELECT id, username, role, created_at FROM users WHERE id = $1', [req.session.user.id]);
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.post('/api/user/change-password', isAuthenticated, async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    
    try {
        const result = await pool.query('SELECT password FROM users WHERE id = $1', [req.session.user.id]);
        const user = result.rows[0];
        
        if (await bcrypt.compare(currentPassword, user.password)) {
            const hashedNewPassword = await bcrypt.hash(newPassword, 10);
            await pool.query('UPDATE users SET password = $1 WHERE id = $2', [hashedNewPassword, req.session.user.id]);
            res.json({ message: 'Password changed successfully' });
        } else {
            res.status(400).json({ error: 'Current password is incorrect' });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
