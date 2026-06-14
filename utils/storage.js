const COURSE_TYPES = [
  { key: 'raz', name: 'RAZ', color: '#085ECA', iconName: 'book' },
  { key: 'grammar', name: 'Grammar', color: '#34C759', iconName: 'grammar' },
  { key: 'think', name: 'Think', color: '#FF9500', iconName: 'think' },
  { key: 'phonics', name: 'Phonics', color: '#AF52DE', iconName: 'phonics' }
]

function getCourseType(key) {
  return COURSE_TYPES.find(c => c.key === key) || COURSE_TYPES[0]
}

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
}

function getLessonPrice(student) {
  return Number(student && student.lessonPrice) || 120
}

// ===== Student operations =====
function getStudents() {
  return wx.getStorageSync('students') || []
}

function saveStudents(students) {
  wx.setStorageSync('students', students)
}

function addStudent(name, courseType, totalLessons, lessonDuration, lessonPrice) {
  const students = getStudents()
  const student = {
    id: genId(),
    name,
    courseType,
    totalLessons: Number(totalLessons),
    lessonDuration: Number(lessonDuration) || 60,
    lessonPrice: Number(lessonPrice) || 120,
    createdAt: Date.now()
  }
  students.push(student)
  saveStudents(students)
  return student
}

function getStudent(id) {
  return getStudents().find(s => s.id === id) || null
}

function updateStudent(id, data) {
  const students = getStudents()
  const idx = students.findIndex(s => s.id === id)
  if (idx !== -1) {
    Object.assign(students[idx], data)
    saveStudents(students)
    return students[idx]
  }
  return null
}

function deleteStudent(id) {
  const students = getStudents().filter(s => s.id !== id)
  saveStudents(students)
  // Remove this student's records at the same time.
  const records = getRecords().filter(r => r.studentId !== id)
  saveRecords(records)
  // Remove this student's schedules at the same time.
  const schedules = getSchedules().filter(s => s.studentId !== id)
  saveSchedules(schedules)
}

// ===== Lesson record operations =====
function getRecords() {
  return wx.getStorageSync('records') || []
}

function saveRecords(records) {
  wx.setStorageSync('records', records)
}

function getStudentRecords(studentId) {
  return getRecords().filter(r => r.studentId === studentId)
}

function addRecord(studentId, date, duration, lessonNumber, content) {
  const records = getRecords()
  const record = {
    id: genId(),
    studentId,
    date,
    duration: Number(duration),
    lessonNumber: Number(lessonNumber),
    content,
    createdAt: Date.now()
  }
  records.push(record)
  saveRecords(records)
  return record
}

function deleteRecord(id) {
  const records = getRecords().filter(r => r.id !== id)
  saveRecords(records)
}

// ===== Schedule operations =====
function getSchedules() {
  return wx.getStorageSync('schedules') || []
}

function saveSchedules(schedules) {
  wx.setStorageSync('schedules', schedules)
}

function getStudentSchedules(studentId) {
  return getSchedules().filter(s => s.studentId === studentId)
}

function getSchedulesByDate(date) {
  return getSchedules()
    .filter(s => s.date === date)
    .sort((a, b) => a.startTime.localeCompare(b.startTime))
}

function addSchedule(studentId, date, startTime, endTime, note) {
  const schedules = getSchedules()
  const schedule = {
    id: genId(),
    studentId,
    date,
    startTime,
    endTime,
    note: note || '',
    createdAt: Date.now()
  }
  schedules.push(schedule)
  saveSchedules(schedules)
  return schedule
}

function deleteSchedule(id) {
  const schedules = getSchedules().filter(s => s.id !== id)
  saveSchedules(schedules)
}

// ===== 统计计算 =====
function getStudentStats(studentId) {
  const student = getStudent(studentId)
  if (!student) return null
  const records = getStudentRecords(studentId)
  const consumed = records.length
  const remaining = student.totalLessons - consumed
  const progress = student.totalLessons > 0 ? consumed / student.totalLessons : 0
  return { consumed, remaining, progress }
}

function getDashboardStats() {
  const students = getStudents()
  const records = getRecords()
  const courseStats = COURSE_TYPES.map(ct => ({
    ...ct,
    count: students.filter(s => s.courseType === ct.key).length
  }))
  const recentRecords = records
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 10)
    .map(r => {
      const student = getStudent(r.studentId)
      return { ...r, student, courseType: getCourseType(student ? student.courseType : 'raz') }
    })
  return { courseStats, recentRecords, totalStudents: students.length, totalRecords: records.length }
}

module.exports = {
  COURSE_TYPES,
  getCourseType,
  genId,
  getLessonPrice,
  getStudents,
  addStudent,
  getStudent,
  updateStudent,
  deleteStudent,
  getRecords,
  saveRecords,
  getStudentRecords,
  addRecord,
  deleteRecord,
  getSchedules,
  getStudentSchedules,
  getSchedulesByDate,
  addSchedule,
  deleteSchedule,
  getStudentStats,
  getDashboardStats
}
