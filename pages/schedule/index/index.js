const storage = require('../../../utils/storage')

const WEEK_DAYS = ['日', '一', '二', '三', '四', '五', '六']

function pad(n) {
  return String(n).padStart(2, '0')
}

function formatDate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function formatMonth(year, month) {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]
  return `${months[month]} ${year}`
}

function formatRange(startDate, endDate) {
  if (!startDate) return ''
  if (!endDate || startDate === endDate) return startDate
  return `${startDate} to ${endDate}`
}

function parseDate(dateText) {
  const parts = dateText.split('-').map(Number)
  return new Date(parts[0], parts[1] - 1, parts[2])
}

function timeToMinutes(time) {
  const parts = time.split(':').map(Number)
  return parts[0] * 60 + parts[1]
}

function minutesToTime(minutes) {
  const value = (minutes + 24 * 60) % (24 * 60)
  return `${pad(Math.floor(value / 60))}:${pad(value % 60)}`
}

function addMinutes(time, minutes) {
  return minutesToTime(timeToMinutes(time) + minutes)
}

function getDateRange(startDate, endDate) {
  if (!startDate) return []
  const start = parseDate(startDate)
  const end = parseDate(endDate || startDate)
  const dates = []
  for (let date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
    dates.push(formatDate(date))
  }
  return dates
}

function buildStudentMap(students) {
  return students.reduce((map, student) => {
    map[student.id] = student
    return map
  }, {})
}

Page({
  data: {
    weekDays: WEEK_DAYS,
    students: [],
    studentOptions: [],
    selectedStudentIndex: 0,
    selectedStudent: null,
    ct: null,
    allSchedules: [],
    currentYear: 0,
    currentMonth: 0,
    monthText: '',
    selectedDate: '',
    selectedStartDate: '',
    selectedEndDate: '',
    dateRangeText: '',
    selectedRangeCount: 1,
    saveButtonText: 'Save Schedule',
    startTime: '09:00',
    endTime: '10:00',
    note: '',
    calendarDays: [],
    selectedSchedules: [],
    upcomingSchedules: []
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    const students = storage.getStudents()
    const allSchedules = storage.getSchedules()
    const selectedStudentIndex = Math.min(this.data.selectedStudentIndex, Math.max(students.length - 1, 0))
    const selectedStudent = students[selectedStudentIndex] || null
    const ct = selectedStudent ? storage.getCourseType(selectedStudent.courseType) : null
    const selectedDate = this.data.selectedDate || formatDate(new Date())
    const selectedStartDate = this.data.selectedStartDate || selectedDate
    const selectedEndDate = this.data.selectedEndDate || selectedStartDate
    const baseDate = parseDate(selectedDate)
    const startTime = this.data.startTime || '09:00'
    const endTime = selectedStudent ? addMinutes(startTime, selectedStudent.lessonDuration || 60) : this.data.endTime

    this.setData({
      students,
      studentOptions: students.map(s => s.name),
      selectedStudentIndex,
      selectedStudent,
      ct,
      allSchedules,
      selectedDate,
      selectedStartDate,
      selectedEndDate,
      startTime,
      endTime,
      currentYear: baseDate.getFullYear(),
      currentMonth: baseDate.getMonth()
    }, () => this.refreshCalendar())
  },

  refreshCalendar() {
    const {
      students,
      allSchedules,
      currentYear,
      currentMonth,
      selectedDate,
      selectedStartDate,
      selectedEndDate
    } = this.data
    const studentMap = buildStudentMap(students)
    const enhancedSchedules = allSchedules.map(item => {
      const student = studentMap[item.studentId]
      const courseType = storage.getCourseType(student ? student.courseType : 'raz')
      return {
        ...item,
        student,
        studentName: student ? student.name : 'Deleted Student',
        courseName: courseType.name,
        color: courseType.color,
        displayMeta: item.note ? `${courseType.name} · ${item.note}` : courseType.name
      }
    })
    const scheduleMap = enhancedSchedules.reduce((map, item) => {
      if (!map[item.date]) map[item.date] = []
      map[item.date].push(item)
      return map
    }, {})

    const firstDay = new Date(currentYear, currentMonth, 1)
    const startDate = new Date(currentYear, currentMonth, 1 - firstDay.getDay())
    const today = formatDate(new Date())
    const calendarDays = []

    for (let i = 0; i < 42; i += 1) {
      const cellDate = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i)
      const date = formatDate(cellDate)
      const items = (scheduleMap[date] || []).sort((a, b) => a.startTime.localeCompare(b.startTime))
      const rangeEnd = selectedEndDate || selectedStartDate
      const isInRange = selectedStartDate && rangeEnd && date >= selectedStartDate && date <= rangeEnd
      const isRangeStart = selectedStartDate && date === selectedStartDate
      const isRangeEnd = rangeEnd && date === rangeEnd
      calendarDays.push({
        date,
        day: cellDate.getDate(),
        isCurrentMonth: cellDate.getMonth() === currentMonth,
        isActive: date === selectedDate,
        isInRange,
        isRangeStart,
        isRangeEnd,
        isToday: date === today,
        count: items.length,
        marks: items.slice(0, 3).map(item => ({ key: item.id, color: item.color }))
      })
    }

    const selectedSchedules = (scheduleMap[selectedDate] || [])
      .sort((a, b) => a.startTime.localeCompare(b.startTime))

    const upcomingSchedules = enhancedSchedules
      .filter(item => item.date >= today)
      .sort((a, b) => {
        if (a.date !== b.date) return a.date.localeCompare(b.date)
        return a.startTime.localeCompare(b.startTime)
      })
      .slice(0, 5)

    const selectedRangeCount = getDateRange(selectedStartDate, selectedEndDate).length || 1

    this.setData({
      monthText: formatMonth(currentYear, currentMonth),
      dateRangeText: formatRange(selectedStartDate, selectedEndDate),
      selectedRangeCount,
      saveButtonText: selectedRangeCount > 1 ? `Save ${selectedRangeCount} Days` : 'Save Schedule',
      calendarDays,
      selectedSchedules,
      upcomingSchedules
    })
  },

  onStudentChange(e) {
    const selectedStudentIndex = Number(e.detail.value)
    const selectedStudent = this.data.students[selectedStudentIndex]
    const ct = storage.getCourseType(selectedStudent.courseType)
    this.setData({
      selectedStudentIndex,
      selectedStudent,
      ct,
      endTime: addMinutes(this.data.startTime, selectedStudent.lessonDuration || 60)
    })
  },

  onDateChange(e) {
    const selectedDate = e.detail.value
    const date = parseDate(selectedDate)
    this.setData({
      selectedDate,
      selectedStartDate: selectedDate,
      selectedEndDate: selectedDate,
      currentYear: date.getFullYear(),
      currentMonth: date.getMonth()
    }, () => this.refreshCalendar())
  },

  onStartTimeChange(e) {
    const startTime = e.detail.value
    const duration = this.data.selectedStudent ? this.data.selectedStudent.lessonDuration || 60 : 60
    this.setData({
      startTime,
      endTime: addMinutes(startTime, duration)
    })
  },

  onEndTimeChange(e) {
    this.setData({ endTime: e.detail.value })
  },

  onNoteInput(e) {
    this.setData({ note: e.detail.value })
  },

  onPrevMonth() {
    const date = new Date(this.data.currentYear, this.data.currentMonth - 1, 1)
    this.setData({
      currentYear: date.getFullYear(),
      currentMonth: date.getMonth()
    }, () => this.refreshCalendar())
  },

  onNextMonth() {
    const date = new Date(this.data.currentYear, this.data.currentMonth + 1, 1)
    this.setData({
      currentYear: date.getFullYear(),
      currentMonth: date.getMonth()
    }, () => this.refreshCalendar())
  },

  onDayTap(e) {
    const selectedDate = e.currentTarget.dataset.date
    const date = parseDate(selectedDate)
    const { selectedStartDate, selectedEndDate } = this.data
    let nextStartDate = selectedStartDate
    let nextEndDate = selectedEndDate

    if (!selectedStartDate || selectedEndDate) {
      nextStartDate = selectedDate
      nextEndDate = ''
    } else if (selectedDate < selectedStartDate) {
      nextStartDate = selectedDate
      nextEndDate = selectedStartDate
    } else {
      nextEndDate = selectedDate
    }

    this.setData({
      selectedDate,
      selectedStartDate: nextStartDate,
      selectedEndDate: nextEndDate,
      currentYear: date.getFullYear(),
      currentMonth: date.getMonth()
    }, () => this.refreshCalendar())
  },

  onClearRange() {
    const today = formatDate(new Date())
    const date = parseDate(today)
    this.setData({
      selectedDate: today,
      selectedStartDate: today,
      selectedEndDate: today,
      currentYear: date.getFullYear(),
      currentMonth: date.getMonth()
    }, () => this.refreshCalendar())
  },

  onSave() {
    const {
      selectedStudent,
      selectedStartDate,
      selectedEndDate,
      startTime,
      endTime,
      note,
      allSchedules
    } = this.data
    if (!selectedStudent) {
      wx.showToast({ title: 'Add a student first', icon: 'none' })
      return
    }
    if (timeToMinutes(endTime) <= timeToMinutes(startTime)) {
      wx.showToast({ title: 'End time must be later', icon: 'none' })
      return
    }

    const dates = getDateRange(selectedStartDate, selectedEndDate)
    if (dates.length === 0) {
      wx.showToast({ title: 'Select dates', icon: 'none' })
      return
    }

    const hasConflict = allSchedules.some(item => {
      if (item.studentId !== selectedStudent.id || !dates.includes(item.date)) return false
      return timeToMinutes(startTime) < timeToMinutes(item.endTime) &&
        timeToMinutes(endTime) > timeToMinutes(item.startTime)
    })

    if (hasConflict) {
      wx.showToast({ title: 'Schedule conflict found', icon: 'none' })
      return
    }

    dates.forEach(date => {
      storage.addSchedule(selectedStudent.id, date, startTime, endTime, note.trim())
    })
    wx.showToast({ title: 'Scheduled', icon: 'success' })
    this.setData({
      note: '',
      allSchedules: storage.getSchedules()
    }, () => this.refreshCalendar())
  },

  onDeleteSchedule(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: 'Delete Schedule',
      content: 'Delete this scheduled lesson?',
      confirmColor: '#ff3b30',
      success: res => {
        if (!res.confirm) return
        storage.deleteSchedule(id)
        this.setData({ allSchedules: storage.getSchedules() }, () => this.refreshCalendar())
      }
    })
  },

  onAddStudent() {
    wx.navigateTo({ url: '/pages/student/add/add' })
  }
})
