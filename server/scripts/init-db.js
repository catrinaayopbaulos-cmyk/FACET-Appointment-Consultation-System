/**
 * init-db.js - Activity 6 / deployment
 * Creates the MySQL schema and loads FACET demo data.
 * Run: npm run seed         -> reset and reload all demo data
 * Run: npm run deploy:init  -> create schema and seed only when the DB is empty
 */
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
export const dbName = (process.env.DB_NAME || 'facet_appointments').replace(/[^A-Za-z0-9_]/g, '_');
const OFFICE = 'Faculty of Computing, Engineering, and Technology (FACET)';
const PASSWORD = 'Facet@2026';

export const config = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || ''
};

const day = offset => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};

export async function seed({ reset = true } = {}) {
  const schemaPath = path.join(ROOT, 'database/schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf8').replaceAll('{{DB_NAME}}', dbName);

  const admin = await mysql.createConnection({ ...config, multipleStatements: true });
  try {
    await admin.query(schema);
    console.log(`Schema ready in database \`${dbName}\`.`);
  } finally {
    await admin.end();
  }

  const pool = mysql.createPool({ ...config, database: dbName, dateStrings: true });

  try {
    const [[{ total }]] = await pool.execute('SELECT COUNT(*) AS total FROM users');
    if (!reset && total > 0) {
      console.log(`Database already has ${total} user(s); skipping seed.`);
      return;
    }

    const passwordHash = await bcrypt.hash(PASSWORD, 10);

    // Child tables first so re-running the seed is safe.
    await pool.query('DELETE FROM notifications');
    await pool.query('DELETE FROM appointments');
    await pool.query('DELETE FROM availability');
    await pool.query('DELETE FROM faculty');
    await pool.query('DELETE FROM users');

    const users = [
      ['Juan D. Cruz', 'juan@dorsu.edu.ph', '2026-0001', 'student'],
      ['Dr. Ana Reyes', 'ana.reyes@dorsu.edu.ph', 'EMP-0001', 'faculty'],
      ['Maria L. Santos', 'maria@dorsu.edu.ph', '2026-0002', 'student'],
      ['FACET Secretary', 'secretary@dorsu.edu.ph', 'EMP-0002', 'secretary']
    ];
    for (const [fullName, email, studentId, role] of users) {
      await pool.execute(
        'INSERT INTO users (full_name, email, student_id, role, password_hash) VALUES (?, ?, ?, ?, ?)',
        [fullName, email, studentId, role, passwordHash]
      );
    }

    const [[student]] = await pool.execute('SELECT id FROM users WHERE email = ?', ['juan@dorsu.edu.ph']);
    const [[ana]] = await pool.execute('SELECT id FROM users WHERE email = ?', ['ana.reyes@dorsu.edu.ph']);

    const faculty = [
      [ana.id, 'Dr. Ana Reyes', 'ana.reyes@dorsu.edu.ph', 'Computer Studies', 'Software engineering', 1],
      [null, 'Prof. Benito Santos', 'benito.santos@dorsu.edu.ph', 'Engineering', 'Engineering design', 1],
      [null, 'Dr. Clarita Ong', 'clarita.ong@dorsu.edu.ph', 'Information Technology', 'Data systems', 1],
      [null, 'Prof. Diego Ramos', 'diego.ramos@dorsu.edu.ph', 'Mathematics', 'Applied mathematics', 0]
    ];
    for (const [userId, fullName, email, department, expertise, isActive] of faculty) {
      await pool.execute(`
        INSERT INTO faculty (user_id, full_name, email, department, office, expertise, is_active)
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, fullName, email, department, 'FACET', expertise, isActive]);
    }

    const [[f1]] = await pool.execute('SELECT id FROM faculty WHERE email = ?', ['ana.reyes@dorsu.edu.ph']);
    const [[f2]] = await pool.execute('SELECT id FROM faculty WHERE email = ?', ['benito.santos@dorsu.edu.ph']);
    const [[f3]] = await pool.execute('SELECT id FROM faculty WHERE email = ?', ['clarita.ong@dorsu.edu.ph']);

    await pool.execute(
      'INSERT INTO availability (faculty_id, avail_date, start_time, end_time, max_slots) VALUES (?, ?, ?, ?, ?)',
      [f1.id, day(1), '08:00:00', '12:00:00', 4]);
    await pool.execute(
      'INSERT INTO availability (faculty_id, avail_date, start_time, end_time, max_slots) VALUES (?, ?, ?, ?, ?)',
      [f2.id, day(2), '13:00:00', '17:00:00', 4]);

    const appointments = [
      [student.id, 'Juan D. Cruz', '2026-0001', 'BSCS 3rd year', 'juan@dorsu.edu.ph', f1.id, 'Dr. Ana Reyes', day(0), '09:00:00', 'Thesis proposal consultation.', 'Approved', 'FCT001', 'Serving', 'Counter 1'],
      [null, 'Maria L. Santos', '2026-0002', 'BSCS 2nd year', 'maria@dorsu.edu.ph', f2.id, 'Prof. Benito Santos', day(0), '10:00:00', 'Clarification on design requirements.', 'Approved', 'FCT002', 'Waiting', null],
      [null, 'Pedro A. Reyes', '2026-0003', 'BSIT 3rd year', 'pedro@dorsu.edu.ph', f3.id, 'Dr. Clarita Ong', day(1), '11:00:00', 'Database deployment question.', 'Pending', null, null, null],
      [null, 'Ana M. Bautista', '2026-0004', 'BSCS 1st year', 'ana@dorsu.edu.ph', f1.id, 'Dr. Ana Reyes', day(2), '14:00:00', 'Research title advice.', 'Pending', null, null, null],
      [null, 'Luis P. Garcia', '2026-0005', 'BSCS 4th year', 'luis@dorsu.edu.ph', f3.id, 'Dr. Clarita Ong', day(-1), '15:30:00', 'Schedule conflict with class.', 'Declined', null, null, null]
    ];
    for (const row of appointments) {
      await pool.execute(`
        INSERT INTO appointments
          (user_id, student_name, student_id, course_year, email, faculty_id,
           faculty_name, office, appointment_date, appointment_time, concern,
           status, queue_number, queue_status, counter)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [...row.slice(0, 7), OFFICE, ...row.slice(7)]);
    }

    await pool.execute(
      'INSERT INTO notifications (user_id, title, body, is_read) VALUES (?, ?, ?, ?)',
      [student.id, 'Appointment approved', 'Your request with Dr. Ana Reyes is approved.', 0]);
    await pool.execute(
      'INSERT INTO notifications (user_id, title, body, is_read) VALUES (?, ?, ?, ?)',
      [student.id, 'Check-in reminder', 'Check in on the date of your appointment.', 0]);
    await pool.execute(
      'INSERT INTO notifications (user_id, title, body, is_read) VALUES (?, ?, ?, ?)',
      [student.id, 'Welcome to FACET', 'Your account is ready to use.', 1]);

    console.log('Seed data loaded.');
    console.log('Sample accounts (password for all: Facet@2026):');
    console.log('  student   -> juan@dorsu.edu.ph');
    console.log('  faculty   -> ana.reyes@dorsu.edu.ph');
    console.log('  secretary -> secretary@dorsu.edu.ph');
  } finally {
    await pool.end();
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const ifEmpty = process.argv.includes('--if-empty');
  try {
    await seed({ reset: !ifEmpty });
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
  }
}
