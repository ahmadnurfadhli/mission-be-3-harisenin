const db = require('../config/db');

// Helper to generate unique invoice number
const generateInvoiceNumber = () => {
  const date = new Date();
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const randomStr = Math.floor(1000 + Math.random() * 9000);
  return `INV-${yyyy}${mm}${dd}-${randomStr}`;
};

// GET all orders with user, course, and payment details
const getAllOrders = async (req, res) => {
  try {
    const { user_id, status } = req.query;

    let query = `
      SELECT 
        o.order_id,
        o.invoice_number,
        o.user_id,
        u.fullname AS user_fullname,
        u.email AS user_email,
        o.course_id,
        c.title AS course_title,
        c.thumbnail_url AS course_thumbnail,
        o.course_price,
        o.admin_fee,
        o.total_amount,
        o.status,
        o.expired_at,
        o.created_at,
        p.payment_id,
        p.payment_type,
        p.payment_channel,
        p.va_number,
        p.amount_paid,
        p.payment_status,
        p.paid_at
      FROM \`order\` o
      JOIN user u ON o.user_id = u.id
      JOIN course c ON o.course_id = c.course_id
      LEFT JOIN payment p ON o.order_id = p.order_id
      WHERE 1=1
    `;

    const params = [];

    if (user_id) {
      query += ` AND o.user_id = ?`;
      params.push(user_id);
    }

    if (status) {
      query += ` AND o.status = ?`;
      params.push(status);
    }

    query += ` ORDER BY o.created_at DESC`;

    const [orders] = await db.query(query, params);

    return res.status(200).json({
      status: 'success',
      message: 'Orders fetched successfully',
      total: orders.length,
      data: orders
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to fetch orders',
      error: error.message
    });
  }
};

// GET order by ID with details
const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    const [orders] = await db.query(`
      SELECT 
        o.order_id,
        o.invoice_number,
        o.user_id,
        u.fullname AS user_fullname,
        u.email AS user_email,
        u.phone_number AS user_phone,
        o.course_id,
        c.title AS course_title,
        c.thumbnail_url AS course_thumbnail,
        o.course_price,
        o.admin_fee,
        o.total_amount,
        o.status,
        o.expired_at,
        o.created_at,
        p.payment_id,
        p.payment_type,
        p.payment_channel,
        p.va_number,
        p.amount_paid,
        p.payment_status,
        p.paid_at
      FROM \`order\` o
      JOIN user u ON o.user_id = u.id
      JOIN course c ON o.course_id = c.course_id
      LEFT JOIN payment p ON o.order_id = p.order_id
      WHERE o.order_id = ?;
    `, [id]);

    if (orders.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Order with ID ${id} not found`,
        data: null
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Order detail fetched successfully',
      data: orders[0]
    });
  } catch (error) {
    console.error('Error fetching order by ID:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to fetch order detail',
      error: error.message
    });
  }
};

// POST create new order
const createOrder = async (req, res) => {
  try {
    const { user_id, course_id, payment_type, payment_channel } = req.body;

    if (!user_id || !course_id) {
      return res.status(400).json({
        status: 'error',
        message: 'user_id and course_id are required',
        data: null
      });
    }

    // Verify user exists
    const [users] = await db.query('SELECT id FROM user WHERE id = ?', [user_id]);
    if (users.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: `User with ID ${user_id} does not exist`,
        data: null
      });
    }

    // Verify course exists and fetch price
    const [courses] = await db.query('SELECT course_id, price, discount_price FROM course WHERE course_id = ?', [course_id]);
    if (courses.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: `Course with ID ${course_id} does not exist`,
        data: null
      });
    }

    const course = courses[0];
    const coursePrice = Number(course.discount_price !== null ? course.discount_price : course.price);
    const adminFee = 5000.00;
    const totalAmount = coursePrice + adminFee;
    const invoiceNumber = generateInvoiceNumber();

    // Insert order
    const [orderResult] = await db.query(`
      INSERT INTO \`order\` (
        invoice_number,
        user_id,
        course_id,
        course_price,
        admin_fee,
        total_amount,
        status,
        expired_at
      ) VALUES (?, ?, ?, ?, ?, ?, 'pending', DATE_ADD(NOW(), INTERVAL 1 DAY));
    `, [
      invoiceNumber,
      user_id,
      course_id,
      coursePrice,
      adminFee,
      totalAmount
    ]);

    const orderId = orderResult.insertId;

    // Optional: create payment record if payment method supplied
    if (payment_type && payment_channel) {
      const vaNumber = payment_type === 'bank_transfer' ? `88${Date.now().toString().slice(-10)}` : null;

      await db.query(`
        INSERT INTO payment (
          order_id,
          payment_type,
          payment_channel,
          va_number,
          amount_paid,
          payment_status,
          paid_at
        ) VALUES (?, ?, ?, ?, ?, 'pending', NULL);
      `, [
        orderId,
        payment_type,
        payment_channel,
        vaNumber,
        totalAmount
      ]);
    }

    // Fetch created order with all details
    const [newOrder] = await db.query(`
      SELECT 
        o.order_id,
        o.invoice_number,
        o.user_id,
        o.course_id,
        o.course_price,
        o.admin_fee,
        o.total_amount,
        o.status,
        o.expired_at,
        o.created_at,
        p.payment_id,
        p.payment_type,
        p.payment_channel,
        p.va_number,
        p.payment_status
      FROM \`order\` o
      LEFT JOIN payment p ON o.order_id = p.order_id
      WHERE o.order_id = ?;
    `, [orderId]);

    return res.status(201).json({
      status: 'success',
      message: 'Order created successfully',
      data: newOrder[0]
    });
  } catch (error) {
    console.error('Error creating order:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to create order',
      error: error.message
    });
  }
};

// POST process payment for an order and auto-enroll user
const processPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { payment_type, payment_channel } = req.body;

    // Verify order exists
    const [orders] = await db.query('SELECT * FROM `order` WHERE order_id = ?', [id]);
    if (orders.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Order with ID ${id} not found`,
        data: null
      });
    }

    const order = orders[0];

    if (order.status === 'success') {
      return res.status(400).json({
        status: 'error',
        message: 'Order has already been paid and completed',
        data: null
      });
    }

    // Update order status to success
    await db.query('UPDATE `order` SET status = ? WHERE order_id = ?', ['success', id]);

    // Check if payment row exists
    const [existingPayment] = await db.query('SELECT payment_id FROM payment WHERE order_id = ?', [id]);

    if (existingPayment.length > 0) {
      await db.query(`
        UPDATE payment SET
          payment_type = COALESCE(?, payment_type),
          payment_channel = COALESCE(?, payment_channel),
          payment_status = 'success',
          paid_at = NOW()
        WHERE order_id = ?;
      `, [payment_type || null, payment_channel || null, id]);
    } else {
      await db.query(`
        INSERT INTO payment (
          order_id,
          payment_type,
          payment_channel,
          amount_paid,
          payment_status,
          paid_at
        ) VALUES (?, ?, ?, ?, 'success', NOW());
      `, [
        id,
        payment_type || 'bank_transfer',
        payment_channel || 'BCA_VA',
        order.total_amount
      ]);
    }

    // Auto-enroll user into user_course if not already enrolled
    const [existingEnrollment] = await db.query(`
      SELECT user_course_id FROM user_course
      WHERE user_id = ? AND course_id = ?;
    `, [order.user_id, order.course_id]);

    if (existingEnrollment.length === 0) {
      await db.query(`
        INSERT INTO user_course (
          user_id,
          course_id,
          completed_modules,
          progress_percentage,
          status,
          certificate_url
        ) VALUES (?, ?, 0, 0, 'in_progress', NULL);
      `, [order.user_id, order.course_id]);
    }

    // Fetch updated order & payment data
    const [updatedOrder] = await db.query(`
      SELECT 
        o.order_id,
        o.invoice_number,
        o.user_id,
        o.course_id,
        o.course_price,
        o.admin_fee,
        o.total_amount,
        o.status,
        p.payment_id,
        p.payment_type,
        p.payment_channel,
        p.va_number,
        p.amount_paid,
        p.payment_status,
        p.paid_at
      FROM \`order\` o
      JOIN payment p ON o.order_id = p.order_id
      WHERE o.order_id = ?;
    `, [id]);

    return res.status(200).json({
      status: 'success',
      message: 'Payment processed successfully and user enrolled into course',
      data: updatedOrder[0]
    });
  } catch (error) {
    console.error('Error processing payment:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to process payment',
      error: error.message
    });
  }
};

// PUT update order status
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        status: 'error',
        message: 'Status is required (e.g. pending, success, cancelled, expired)',
        data: null
      });
    }

    const [existing] = await db.query('SELECT * FROM `order` WHERE order_id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Order with ID ${id} not found`,
        data: null
      });
    }

    await db.query('UPDATE `order` SET status = ? WHERE order_id = ?', [status, id]);

    const [updated] = await db.query('SELECT * FROM `order` WHERE order_id = ?', [id]);

    return res.status(200).json({
      status: 'success',
      message: 'Order status updated successfully',
      data: updated[0]
    });
  } catch (error) {
    console.error('Error updating order status:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to update order status',
      error: error.message
    });
  }
};

// DELETE order
const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const [existing] = await db.query('SELECT order_id FROM `order` WHERE order_id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Order with ID ${id} not found`,
        data: null
      });
    }

    await db.query('DELETE FROM `order` WHERE order_id = ?', [id]);

    return res.status(200).json({
      status: 'success',
      message: 'Order deleted successfully',
      data: { order_id: parseInt(id, 10) }
    });
  } catch (error) {
    console.error('Error deleting order:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to delete order',
      error: error.message
    });
  }
};

module.exports = {
  getAllOrders,
  getOrderById,
  createOrder,
  processPayment,
  updateOrderStatus,
  deleteOrder
};
