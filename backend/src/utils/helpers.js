/**
 * Calculate letter grade from percentage
 */
function calculateGrade(marksObtained, totalMarks) {
  const pct = (marksObtained / totalMarks) * 100;
  if (pct >= 90) return 'A+';
  if (pct >= 80) return 'A';
  if (pct >= 70) return 'B+';
  if (pct >= 60) return 'B';
  if (pct >= 50) return 'C';
  if (pct >= 40) return 'D';
  return 'F';
}

/**
 * Generate unique receipt number
 */
function generateReceiptNumber() {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `RCP-${ts}-${rand}`;
}

/**
 * Paginate helper — returns { offset, limit, page, pageSize }
 */
function paginate(query) {
  const page = Math.max(1, parseInt(query.page) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(query.pageSize) || 20));
  return { offset: (page - 1) * pageSize, limit: pageSize, page, pageSize };
}

module.exports = { calculateGrade, generateReceiptNumber, paginate };
