const storage = require('../../../utils/storage')

function formatCny(amount) {
  return `CNY ${Number(amount || 0).toFixed(2)}`
}

function parseDate(dateText) {
  const parts = String(dateText || '').split('-').map(Number)
  if (parts.length < 3 || parts.some(part => Number.isNaN(part))) return new Date()
  return new Date(parts[0], parts[1] - 1, parts[2])
}

function formatDate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function getMonthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function formatShortDate(date) {
  return `${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}`
}

Page({
  data: {
    expectedRevenue: 'CNY 0.00',
    pendingPayments: 'CNY 0.00',
    collectedFees: 'CNY 0.00',
    trendMode: 'month',
    periodOffset: 0,
    periodLabel: '',
    canNextPeriod: false,
    trend: [],
    transactions: []
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    const students = storage.getStudents()
    const records = storage.getRecords()
    const studentMap = students.reduce((map, student) => {
      map[student.id] = student
      return map
    }, {})
    const purchased = students.reduce((sum, student) => {
      return sum + Number(student.totalLessons || 0) * storage.getLessonPrice(student)
    }, 0)
    const collected = records.reduce((sum, record) => {
      return sum + storage.getLessonPrice(studentMap[record.studentId])
    }, 0)
    const pending = Math.max(0, purchased - collected)

    const transactions = records
      .slice()
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
      .slice(0, 10)
      .map(record => {
        const student = studentMap[record.studentId]
        const amount = storage.getLessonPrice(student)
        const date = record.date || formatDate(new Date(record.createdAt || Date.now()))
        return {
          id: record.id,
          name: student ? student.name : 'Deleted Student',
          initial: student ? student.name[0] : 'D',
          title: `Lesson ${record.lessonNumber || ''}`.trim(),
          amountText: `+${formatCny(amount)}`,
          amountTone: 'green',
          time: date
        }
      })

    this.setData({
      expectedRevenue: formatCny(purchased),
      pendingPayments: formatCny(pending),
      collectedFees: formatCny(collected),
      transactions
    }, () => this.refreshTrend())
  },

  refreshTrend() {
    const records = storage.getRecords()
    const students = storage.getStudents()
    const studentMap = students.reduce((map, student) => {
      map[student.id] = student
      return map
    }, {})
    const today = new Date()
    const values = []
    let periodLabel = ''

    if (this.data.trendMode === 'week') {
      const endDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() + this.data.periodOffset * 7)
      const startDate = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate() - 6)
      periodLabel = `${formatShortDate(startDate)} - ${formatShortDate(endDate)}`

      for (let i = 6; i >= 0; i -= 1) {
        const date = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate() - i)
        const dateKey = formatDate(date)
        const amount = records
          .filter(record => record.date === dateKey)
          .reduce((sum, record) => sum + storage.getLessonPrice(studentMap[record.studentId]), 0)
        values.push({
          label: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][date.getDay()],
          amount
        })
      }
    } else {
      const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
      const endMonth = new Date(today.getFullYear(), today.getMonth() + this.data.periodOffset * 6, 1)
      const startMonth = new Date(endMonth.getFullYear(), endMonth.getMonth() - 5, 1)
      periodLabel = startMonth.getFullYear() === endMonth.getFullYear()
        ? `${monthNames[startMonth.getMonth()]} - ${monthNames[endMonth.getMonth()]} ${endMonth.getFullYear()}`
        : `${monthNames[startMonth.getMonth()]} ${startMonth.getFullYear()} - ${monthNames[endMonth.getMonth()]} ${endMonth.getFullYear()}`

      for (let i = 5; i >= 0; i -= 1) {
        const date = new Date(endMonth.getFullYear(), endMonth.getMonth() - i, 1)
        const key = getMonthKey(date)
        const amount = records
          .filter(record => getMonthKey(parseDate(record.date)) === key)
          .reduce((sum, record) => sum + storage.getLessonPrice(studentMap[record.studentId]), 0)
        values.push({
          label: monthNames[date.getMonth()],
          amount
        })
      }
    }

    const maxAmount = Math.max(...values.map(item => item.amount), 1)
    const trend = values.map(item => ({
      ...item,
      amountText: formatCny(item.amount),
      height: item.amount > 0 ? Math.max(28, Math.round((item.amount / maxAmount) * 220)) : 8
    }))

    this.setData({
      periodLabel,
      canNextPeriod: this.data.periodOffset < 0,
      trend
    })
  },

  onTrendModeTap(e) {
    const mode = e.currentTarget.dataset.mode
    if (mode === this.data.trendMode) return
    this.setData({ trendMode: mode, periodOffset: 0 }, () => this.refreshTrend())
  },

  onPrevPeriod() {
    this.setData({ periodOffset: this.data.periodOffset - 1 }, () => this.refreshTrend())
  },

  onNextPeriod() {
    if (this.data.periodOffset >= 0) return
    this.setData({ periodOffset: this.data.periodOffset + 1 }, () => this.refreshTrend())
  }
})
