/**
 * mysql-store.js - Activity 6
 * MySQL implementation of the gateway contract first introduced in Activity 3.
 * It returns the same camelCase records as memory-store.js, so no controller
 * or view changes are needed when switching database drivers.
 */
import mysql from 'mysql2/promise';
import { HttpError } from '../utils/http-error.js';

const APPOINTMENT_SELECT = `
  SELECT id, user_id AS userId, student_name AS studentName, student_id AS studentId,
         course_year AS courseYear, email, faculty_id AS facultyId,
         faculty_name AS facultyName, office, appointment_date AS apptDate,
         appointment_time AS apptTime, concern, service_fee AS serviceFee,
         status, queue_number AS queueNumber, queue_status AS queueStatus,
         counter, approved_at AS approvedAt, check_in_token AS checkInToken,
         checked_in_at AS checkedInAt, called_at AS calledAt, completed_at AS completedAt
  FROM appointments`;

const timeOf = value => (value == null ? null : String(value).slice(0, 5));

function mapAppointment(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.userId,
    studentName: row.studentName,
    studentId: row.studentId,
    courseYear: row.courseYear,
    email: row.email,
    facultyId: row.facultyId,
    facultyName: row.facultyName,
    office: row.office,
    date: row.apptDate,
    time: timeOf(row.apptTime),
    concern: row.concern,
    serviceFee: Number(row.serviceFee),
    status: row.status,
    queueNumber: row.queueNumber,
    queueStatus: row.queueStatus,
    counter: row.counter,
    approvedAt: row.approvedAt,
    checkInToken: row.checkInToken,
    checkedInAt: row.checkedInAt,
    calledAt: row.calledAt,
    completedAt: row.completedAt
  };
}

function mapFaculty(row) {
  return {
    id: row.id, fullName: row.fullName, email: row.email,
    department: row.department, office: row.office,
    expertise: row.expertise, isActive: Boolean(row.isActive)
  };
}

function mapUser(row) {
  if (!row) return null;
  return {
    id: row.id, fullName: row.fullName, email: row.email,
    studentId: row.studentId, role: row.role,
    passwordHash: row.passwordHash, facultyId: row.facultyId
  };
}

export function createMysqlStore(env = process.env) {
  const pool = mysql.createPool({
    host: env.DB_HOST || 'localhost',
    port: Number(env.DB_PORT) || 3306,
    user: env.DB_USER || 'root',
    password: env.DB_PASSWORD || '',
    database: env.DB_NAME || 'facet_appointments',
    waitForConnections: true,
    connectionLimit: 10,
    dateStrings: true,
    namedPlaceholders: false
  });

  const store = {
    driver: 'mysql',
    pool,

    async ping() {
      const connection = await pool.getConnection();
      try { await connection.ping(); return true; }
      finally { connection.release(); }
    },

    async listAppointments(scope = null) {
      const where = [];
      const params = [];
      if (scope?.role === 'student') {
        where.push('student_id = ?');
        params.push(scope.studentId);
      }
      if (scope?.role === 'faculty') {
        where.push('faculty_id = ?');
        params.push(scope.facultyId);
      }
      const sql = `${APPOINTMENT_SELECT}${where.length ? ` WHERE ${where.join(' AND ')}` : ''} ORDER BY id DESC`;
      const [rows] = await pool.execute(sql, params);
      return rows.map(mapAppointment);
    },

    async getAppointment(id) {
      const [rows] = await pool.execute(`${APPOINTMENT_SELECT} WHERE id = ? LIMIT 1`, [id]);
      return mapAppointment(rows[0]);
    },

    async listFaculty() {
      const [rows] = await pool.execute(`
        SELECT id, full_name AS fullName, email, department, office, expertise,
               is_active AS isActive
        FROM faculty ORDER BY id`);
      return rows.map(mapFaculty);
    },

    async getFaculty(id) {
      const [rows] = await pool.execute(`
        SELECT id, full_name AS fullName, email, department, office, expertise,
               is_active AS isActive
        FROM faculty WHERE id = ? LIMIT 1`, [id]);
      return mapFaculty(rows[0]) || null;
    },

    async listAvailability() {
      const [rows] = await pool.execute(`
        SELECT id, faculty_id AS facultyId, avail_date AS date,
               start_time AS startTime, end_time AS endTime, max_slots AS maxSlots
        FROM availability ORDER BY avail_date, start_time`);
      return rows.map(row => ({
        ...row, startTime: timeOf(row.startTime), endTime: timeOf(row.endTime)
      }));
    },

    async listNotifications(userId = null) {
      const where = userId ? 'WHERE user_id = ?' : '';
      const [rows] = await pool.execute(`
        SELECT id, title, body, is_read AS isRead FROM notifications
        ${where} ORDER BY id DESC`, userId ? [userId] : []);
      return rows.map(row => ({ ...row, isRead: Boolean(row.isRead) }));
    },

    async getQueue() {
      const [rows] = await pool.execute(`${APPOINTMENT_SELECT}
        WHERE queue_number IS NOT NULL
        ORDER BY FIELD(queue_status, 'Serving', 'Waiting', 'Completed'), queue_number`);
      return rows.map(mapAppointment);
    },

    async getSession() { return null; }, // session comes from the signed cookie

    async findUserByEmail(email) {
      const [rows] = await pool.execute(`
        SELECT u.id, u.full_name AS fullName, u.email, u.student_id AS studentId,
               u.role, u.password_hash AS passwordHash, f.id AS facultyId
        FROM users u LEFT JOIN faculty f ON f.user_id = u.id
        WHERE u.email = ? LIMIT 1`, [String(email || '').toLowerCase()]);
      return mapUser(rows[0]);
    },

    async findUserById(id) {
      const [rows] = await pool.execute(`
        SELECT u.id, u.full_name AS fullName, u.email, u.student_id AS studentId,
               u.role, u.password_hash AS passwordHash, f.id AS facultyId
        FROM users u LEFT JOIN faculty f ON f.user_id = u.id
        WHERE u.id = ? LIMIT 1`, [id]);
      return mapUser(rows[0]);
    },

    async createUser(values) {
      const [result] = await pool.execute(`
        INSERT INTO users (full_name, email, student_id, role, password_hash)
        VALUES (?, ?, ?, ?, ?)`, [
        values.fullName,
        values.email,
        values.studentId,
        values.role,
        values.passwordHash || ''
      ]);
      if (values.role === 'faculty') {
        await pool.execute(`
          INSERT INTO faculty (user_id, full_name, email, department, office, expertise, is_active)
          VALUES (?, ?, ?, 'FACET', 'FACET', 'Faculty', 1)`, [
          result.insertId, values.fullName, values.email
        ]);
      }
      return this.findUserById(result.insertId);
    },

    async createAppointment(values) {
      let facultyName = values.facultyName;
      if (!facultyName) facultyName = (await this.getFaculty(values.facultyId))?.fullName || 'FACET faculty';
      const [result] = await pool.execute(`
        INSERT INTO appointments
          (user_id, student_name, student_id, course_year, email, faculty_id,
           faculty_name, office, appointment_date, appointment_time, concern,
           service_fee, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')`, [
        values.userId || null,
        values.studentName,
        values.studentId,
        values.courseYear || '',
        values.email,
        values.facultyId,
        facultyName,
        values.office,
        values.date,
        values.time,
        values.concern,
        Number(values.serviceFee) || 0
      ]);
      return this.getAppointment(result.insertId);
    },

    async patchAppointment(id, patch) {
      const current = await this.getAppointment(id);
      if (!current) throw new HttpError(404, 'Appointment not found.');
      const columns = [];
      const params = [];
      if ('status' in patch) { columns.push('status = ?'); params.push(patch.status); }
      if ('queueStatus' in patch) { columns.push('queue_status = ?'); params.push(patch.queueStatus); }
      if ('counter' in patch) { columns.push('counter = ?'); params.push(patch.counter); }
      if (patch.status === 'Approved' && !current.queueNumber) {
        columns.push('approved_at = NOW()', 'check_in_token = UUID()');
      }
      if (!columns.length) return current;
      await pool.execute(`UPDATE appointments SET ${columns.join(', ')} WHERE id = ?`, [...params, id]);
      return this.getAppointment(id);
    },

    async deleteAppointment(id) {
      const [result] = await pool.execute('DELETE FROM appointments WHERE id = ?', [id]);
      if (!result.affectedRows) throw new HttpError(404, 'Appointment not found.');
    },

    async checkIn(id) {
      const connection = await pool.getConnection();
      try {
        await connection.beginTransaction();
        const [rows] = await connection.execute('SELECT * FROM appointments WHERE id = ? FOR UPDATE', [id]);
        const row = rows[0];
        if (!row) throw new HttpError(404, 'Appointment not found.');
        if (row.status !== 'Approved') throw new HttpError(400, 'Only approved appointments can check in.');
        if (row.queue_number) throw new HttpError(400, 'This appointment already has a queue number.');

        const [[counter]] = await connection.execute(
          'SELECT COUNT(*) AS total FROM appointments WHERE queue_number IS NOT NULL');
        const queueNumber = `FCT${String(counter.total + 1).padStart(3, '0')}`;
        await connection.execute(`
          UPDATE appointments
          SET queue_number = ?, queue_status = 'Waiting', checked_in_at = NOW()
          WHERE id = ?`, [queueNumber, id]);

        if (row.user_id) {
          await connection.execute(`
            INSERT INTO notifications (user_id, title, body, is_read)
            VALUES (?, 'Checked in', ?, 0)`, [row.user_id, `Your queue number is ${queueNumber}.`]);
        }
        await connection.commit();
        return this.getAppointment(id);
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    },

    async createAvailability(values) {
      const [result] = await pool.execute(`
        INSERT INTO availability (faculty_id, avail_date, start_time, end_time, max_slots)
        VALUES (?, ?, ?, ?, ?)`, [
        Number(values.facultyId) || 1,
        values.date, values.startTime, values.endTime,
        Number(values.maxSlots) || 1
      ]);
      const [rows] = await pool.execute(`
        SELECT id, faculty_id AS facultyId, avail_date AS date,
               start_time AS startTime, end_time AS endTime, max_slots AS maxSlots
        FROM availability WHERE id = ? LIMIT 1`, [result.insertId]);
      return { ...rows[0], startTime: timeOf(rows[0].startTime), endTime: timeOf(rows[0].endTime) };
    },

    async callNext() {
      const connection = await pool.getConnection();
      try {
        await connection.beginTransaction();
        const [[serving]] = await connection.execute(
          "SELECT id FROM appointments WHERE queue_status = 'Serving' LIMIT 1 FOR UPDATE");
        if (serving) throw new HttpError(409, 'A student is already being served.');

        const [waiting] = await connection.execute(`
          SELECT id FROM appointments
          WHERE queue_status = 'Waiting'
          ORDER BY queue_number LIMIT 1 FOR UPDATE`);
        if (!waiting.length) throw new HttpError(409, 'No students are waiting.');

        await connection.execute(`
          UPDATE appointments
          SET queue_status = 'Serving', counter = 'Counter 1', called_at = NOW()
          WHERE id = ?`, [waiting[0].id]);
        await connection.commit();
        return this.getAppointment(waiting[0].id);
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    },

    async completeCurrent() {
      const connection = await pool.getConnection();
      try {
        await connection.beginTransaction();
        const [rows] = await connection.execute(`
          SELECT id FROM appointments WHERE queue_status = 'Serving' LIMIT 1 FOR UPDATE`);
        if (!rows.length) {
          await connection.commit();
          return null;
        }
        await connection.execute(`
          UPDATE appointments
          SET queue_status = 'Completed', status = 'Completed', completed_at = NOW()
          WHERE id = ?`, [rows[0].id]);
        await connection.commit();
        return this.getAppointment(rows[0].id);
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    },

    async markNotificationsRead(userId = null) {
      if (userId) {
        await pool.execute('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [userId]);
      } else {
        await pool.execute('UPDATE notifications SET is_read = 1');
      }
    }
  };

  return store;
}

export default createMysqlStore;
