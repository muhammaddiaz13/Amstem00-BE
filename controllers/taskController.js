const db = require('../db');

// Ambil semua task milik user yang login
exports.getTasks = async (req, res) => {
    try {
        const result = await db.query(
            'SELECT * FROM tasks WHERE user_id = $1 ORDER BY created_at DESC', 
            [req.user.id]
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server Error' });
    }
};

// Buat task baru
exports.createTask = async (req, res) => {
    const { title, description, category, priority, status, due_date } = req.body;
    try {
        const newTask = await db.query(
            'INSERT INTO tasks (user_id, title, description, category, priority, status, due_date) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
            [req.user.id, title, description, category, priority, status, due_date]
        );
        res.json(newTask.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server Error' });
    }
};

// Update task
exports.updateTask = async (req, res) => {
    const { id } = req.params;
    const { title, description, category, priority, status, due_date } = req.body;

    try {
        // Pastikan task milik user yang login
        const check = await db.query('SELECT * FROM tasks WHERE id = $1 AND user_id = $2', [id, req.user.id]);
        if (check.rows.length === 0) {
            return res.status(404).json({ message: 'Task tidak ditemukan.' });
        }

        const update = await db.query(
            'UPDATE tasks SET title = $1, description = $2, category = $3, priority = $4, status = $5, due_date = $6 WHERE id = $7 RETURNING *',
            [title, description, category, priority, status, due_date, id]
        );

        res.json(update.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server Error' });
    }
};

// Hapus task
exports.deleteTask = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await db.query('DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING *', [id, req.user.id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Task tidak ditemukan.' });
        }

        res.json({ message: 'Task dihapus' });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server Error' });
    }
};