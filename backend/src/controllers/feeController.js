const { Fee, Payment, Student, User } = require('../models');
const { generateReceiptNumber, paginate } = require('../utils/helpers');
const { ACADEMIC_YEAR } = require('../utils/constants');

/**
 * GET /api/fees
 */
exports.getAll = async (req, res, next) => {
  try {
    const { offset, limit, page, pageSize } = paginate(req.query);
    const where = {};
    if (req.query.status) where.status = req.query.status;

    const { count, rows } = await Fee.findAndCountAll({
      where,
      include: [
        {
          model: Student, as: 'student',
          include: [{ model: User, as: 'user', attributes: ['first_name', 'last_name'] }],
        },
        { model: Payment, as: 'payments' },
      ],
      offset,
      limit,
      order: [['due_date', 'ASC']],
    });

    res.json({
      fees: rows,
      pagination: { total: count, page, pageSize, totalPages: Math.ceil(count / pageSize) },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/fees  (Admin)
 */
exports.create = async (req, res, next) => {
  try {
    const { student_id, academic_year, semester, description, total_amount, due_date } = req.body;

    const student = await Student.findByPk(student_id);
    if (!student) return res.status(404).json({ error: 'Student not found.' });

    const parsedAmount = Number(total_amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({ error: 'total_amount must be a valid positive number.' });
    }

    const fee = await Fee.create({
      student_id,
      academic_year: academic_year || ACADEMIC_YEAR,
      semester,
      description,
      total_amount: parsedAmount,
      due_date,
    });

    res.status(201).json({ message: 'Fee record created.', fee });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/fees/student/:studentId
 */
exports.getByStudent = async (req, res, next) => {
  try {
    // Students can only view own fees
    if (req.user.role === 'student') {
      const ownStudent = await Student.findOne({ where: { user_id: req.user.id } });
      if (!ownStudent || ownStudent.id !== parseInt(req.params.studentId)) {
        return res.status(403).json({ error: 'Access denied.' });
      }
    }

    const fees = await Fee.findAll({
      where: { student_id: req.params.studentId },
      include: [{ model: Payment, as: 'payments' }],
      order: [['due_date', 'DESC']],
    });

    // Compute totals
    let totalDue = 0;
    let totalPaid = 0;
    fees.forEach((f) => {
      totalDue += f.total_amount;
      f.payments.forEach((p) => { totalPaid += p.amount; });
    });

    res.json({ fees, summary: { totalDue, totalPaid, balance: totalDue - totalPaid } });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/fees/:id/pay  (Admin)
 * Body: { amount, payment_method, transaction_id? }
 */
exports.recordPayment = async (req, res, next) => {
  try {
    const fee = await Fee.findByPk(req.params.id, {
      include: [{ model: Payment, as: 'payments' }],
    });
    if (!fee) return res.status(404).json({ error: 'Fee record not found.' });

    const { amount, payment_method, transaction_id } = req.body;
    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({ error: 'Valid amount is required.' });
    }

    const alreadyPaid = fee.payments.reduce((sum, p) => sum + p.amount, 0);
    if (alreadyPaid + parsedAmount > fee.total_amount) {
      return res.status(400).json({ error: 'Payment exceeds outstanding balance.' });
    }

    const payment = await Payment.create({
      fee_id: fee.id,
      amount: parsedAmount,
      payment_date: new Date(),
      payment_method: payment_method || 'cash',
      transaction_id: transaction_id || null,
      receipt_number: generateReceiptNumber(),
    });

    // Update fee status
    const totalPaid = alreadyPaid + parsedAmount;
    let status = 'partial';
    if (totalPaid >= fee.total_amount) status = 'paid';
    await fee.update({ status });

    res.status(201).json({ message: 'Payment recorded.', payment, fee_status: status });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/fees/report  (Admin)
 */
exports.report = async (req, res, next) => {
  try {
    const fees = await Fee.findAll({
      include: [
        {
          model: Student, as: 'student',
          include: [{ model: User, as: 'user', attributes: ['first_name', 'last_name'] }],
        },
        { model: Payment, as: 'payments' },
      ],
    });

    let totalDue = 0;
    let totalCollected = 0;
    const statusCounts = { pending: 0, partial: 0, paid: 0, overdue: 0 };

    fees.forEach((f) => {
      totalDue += f.total_amount;
      f.payments.forEach((p) => { totalCollected += p.amount; });
      statusCounts[f.status] = (statusCounts[f.status] || 0) + 1;
    });

    res.json({
      summary: { totalDue, totalCollected, outstanding: totalDue - totalCollected, statusCounts },
      totalRecords: fees.length,
    });
  } catch (error) {
    next(error);
  }
};
