const prisma = require('../../config/db');

// =====================
// DASHBOARD SUMMARY
// =====================
const getDashboardSummary = async () => {
  const totalReports = await prisma.nearMiss.count();

  const openReports = await prisma.nearMiss.count({
    where: { status: 'SUBMITTED' },
  });

  const underReview = await prisma.nearMiss.count({
    where: { status: 'UNDER_REVIEW' },
  });

  const closedReports = await prisma.nearMiss.count({
    where: { status: 'CLOSED' },
  });

  return {
    totalReports,
    openReports,
    underReview,
    closedReports,
  };
};

// =====================
// DEPARTMENT ANALYTICS
// =====================
const getDepartmentAnalytics = async () => {
  const data = await prisma.nearMiss.findMany({
    include: {
      department: true,
    },
  });

  const result = {};

  for (const item of data) {
    const deptName = item.department?.name || 'Unknown';
    result[deptName] = (result[deptName] || 0) + 1;
  }

  return Object.entries(result).map(([department, count]) => ({
    department,
    count,
  }));
};

// =====================
// SEVERITY ANALYTICS
// =====================
const getSeverityAnalytics = async () => {
  const data = await prisma.nearMiss.groupBy({
    by: ['severity'],
    _count: { severity: true },
  });

  return data.map((item) => ({
    severity: item.severity,
    count: item._count.severity,
  }));
};

// =====================
// STATUS ANALYTICS
// =====================
const getStatusAnalytics = async () => {
  const data = await prisma.nearMiss.groupBy({
    by: ['status'],
    _count: { status: true },
  });

  return data.map((item) => ({
    status: item.status,
    count: item._count.status,
  }));
};

module.exports = {
  getDashboardSummary,
  getDepartmentAnalytics,
  getSeverityAnalytics,
  getStatusAnalytics,
};