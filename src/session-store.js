const session = require('express-session');

class SqliteSessionStore extends session.Store {
  constructor(database) {
    super();
    this.database = database;
    this.getStatement = database.prepare('SELECT sess, expire FROM sessions WHERE sid = ?');
    this.setStatement = database.prepare(
      'INSERT INTO sessions (sid, sess, expire) VALUES (?, ?, ?) ' +
      'ON CONFLICT(sid) DO UPDATE SET sess = excluded.sess, expire = excluded.expire'
    );
    this.touchStatement = database.prepare('UPDATE sessions SET expire = ? WHERE sid = ?');
    this.destroyStatement = database.prepare('DELETE FROM sessions WHERE sid = ?');
    this.cleanupStatement = database.prepare('DELETE FROM sessions WHERE expire <= ?');
  }

  get(sid, callback) {
    try {
      const row = this.getStatement.get(sid);
      if (!row) return callback(null, null);
      if (row.expire <= Date.now()) {
        this.destroyStatement.run(sid);
        return callback(null, null);
      }
      return callback(null, JSON.parse(row.sess));
    } catch (error) {
      return callback(error);
    }
  }

  set(sid, value, callback) {
    try {
      const expiresAt = value.cookie && value.cookie.expires
        ? new Date(value.cookie.expires).getTime()
        : Date.now() + 12 * 60 * 60 * 1000;
      this.setStatement.run(sid, JSON.stringify(value), expiresAt);
      if (callback) callback(null);
    } catch (error) {
      if (callback) callback(error);
      else this.emit('disconnect', error);
    }
  }

  touch(sid, value, callback) {
    try {
      const expiresAt = value.cookie && value.cookie.expires
        ? new Date(value.cookie.expires).getTime()
        : Date.now() + 12 * 60 * 60 * 1000;
      this.touchStatement.run(expiresAt, sid);
      if (callback) callback(null);
    } catch (error) {
      if (callback) callback(error);
      else this.emit('disconnect', error);
    }
  }

  destroy(sid, callback) {
    try {
      this.destroyStatement.run(sid);
      if (callback) callback(null);
    } catch (error) {
      if (callback) callback(error);
    }
  }

  clearExpiredSessions() {
    this.cleanupStatement.run(Date.now());
  }
}

module.exports = SqliteSessionStore;
