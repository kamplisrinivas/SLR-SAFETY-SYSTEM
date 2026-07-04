const analyticsService = require('./analytics.service');

// =====================
// DASHBOARD SUMMARY
// =====================
const getDashboardSummary = async (req, res) => {
  try {
    const data = await analyticsService.getDashboardSummary();

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.error('DASHBOARD ERROR:', err);

    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to fetch dashboard summary',
    });
  }
};

// =====================
// DEPARTMENT ANALYTICS
// =====================
const getDepartmentAnalytics = async (req, res) => {
  try {
    const data = await analyticsService.getDepartmentAnalytics();

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.error('DEPARTMENT ANALYTICS ERROR:', err);

    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to fetch department analytics',
    });
  }
};

// =====================
// SEVERITY ANALYTICS
// =====================
const getSeverityAnalytics = async (req, res) => {
  try {
    const data = await analyticsService.getSeverityAnalytics();

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.error('SEVERITY ANALYTICS ERROR:', err);

    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to fetch severity analytics',
    });
  }
};

// =====================
// STATUS ANALYTICS
// =====================
const getStatusAnalytics = async (req, res) => {
  try {
    const data = await analyticsService.getStatusAnalytics();

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.error('STATUS ANALYTICS ERROR:', err);

    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to fetch status analytics',
    });
  }
};

module.exports = {
  getDashboardSummary,
  getDepartmentAnalytics,
  getSeverityAnalytics,
  getStatusAnalytics,
};