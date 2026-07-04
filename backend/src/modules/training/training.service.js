const prisma = require("../../config/db");

const createTraining = async (data, userId) => {
  if (!data.trainingMasterId) {
    throw new Error("trainingMasterId is required");
  }
  if (!data.departmentIds || data.departmentIds.length === 0) {
    throw new Error("At least one department required");
  }

  const training = await prisma.$transaction(async (tx) => {
  const scheduleCode = `TRN-${Date.now()}`; // ADD THIS LINE

  const schedule = await tx.trainingSchedule.create({
    data: {
      scheduleCode, // ADD THIS FIELD
      trainingMasterId: data.trainingMasterId,
      trainingDate: new Date(data.trainingDate),
      venue: data.venue || null,
      trainerName: data.trainerName || null,
      remarks: data.remarks || null, // ADDED
      createdById: userId,
      departments: {
        create: (data.departmentIds || []).map((departmentId) => ({
          departmentId,
        })),
      },
    },
    include: {
      trainingMaster: true,
      departments: { include: { department: true } },
    },
  });


    // FIXED: pull from Employee, not User
    const employees = await tx.employee.findMany({
      where: { departmentId: { in: data.departmentIds || [] } },
    });

    // Seed attendance rows so the UI has something to toggle
    if (employees.length) {
      await tx.trainingAttendance.createMany({
        data: employees.map((emp) => ({
          trainingScheduleId: schedule.id,
          employeeId: emp.id,
          markedById: userId,
          applicable: false,
          attended: false,
        })),
        skipDuplicates: true,
      });
    }

    return schedule;
  });

  return training;
};

const getAllTrainings = async () => {
  const schedules = await prisma.trainingSchedule.findMany({
    include: {
      trainingMaster: true,
      departments: { include: { department: true } },
      attendances: { include: { employee: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  // FIXED: flatten shape to match what Training.jsx expects
  // (program.title, program.department as strings)
  return schedules.map((s) => ({
    id: s.id,
    title: s.trainingMaster?.trainingTitle || "Untitled",
    department: s.departments.map((d) => d.department.name).join(", "),
    departmentIds: s.departments.map((d) => d.departmentId),
    trainingDate: s.trainingDate,
    venue: s.venue,
    trainerName: s.trainerName,
    remarks: s.remarks, // ADDED
    status: s.status,
  }));
};

const bulkSaveAttendance = async (records, userId) => {
  // records: [{ employeeId, trainingProgramId, applicable, attended }]
  const results = await prisma.$transaction(
    records.map((r) =>
      prisma.trainingAttendance.upsert({
        where: {
          trainingScheduleId_employeeId: {
            trainingScheduleId: r.trainingProgramId,
            employeeId: r.employeeId,
          },
        },
        update: {
          applicable: !!r.applicable,
          attended: !!r.attended,
          markedById: userId,
          markedAt: new Date(),
        },
        create: {
          trainingScheduleId: r.trainingProgramId,
          employeeId: r.employeeId,
          applicable: !!r.applicable,
          attended: !!r.attended,
          markedById: userId,
        },
      })
    )
  );
  return results;
};

const getTrainingReport = async (scheduleId) => {
  const data = await prisma.trainingAttendance.findMany({
    where: { trainingScheduleId: scheduleId },
    include: { employee: { include: { department: true } } },
  });

  const applicable = data.filter((d) => d.applicable).length;
  const attended = data.filter((d) => d.attended).length;

  return {
    total: data.length,
    applicable,
    attended,
    absent: applicable - attended,
    attendance: data,
  };
};

// ADDED: per-employee attendance percentage across every training program
// they've been marked applicable for. percentage = attended / applicable * 100.
const getEmployeeTrainingStats = async () => {
  const records = await prisma.trainingAttendance.findMany({
    include: { employee: { include: { department: true } } },
  });

  const statsMap = {};

  records.forEach((r) => {
    if (!r.employee) return; // skip orphaned records defensively

    if (!statsMap[r.employeeId]) {
      statsMap[r.employeeId] = {
        employeeId: r.employeeId,
        employeeName: r.employee.name,
        employeeCode: r.employee.employeeId,
        department: r.employee.department?.name || "-",
        applicableCount: 0,
        attendedCount: 0,
      };
    }

    // Only count programs the employee was actually applicable for -
    // this keeps the percentage meaningful (attendance out of what applied to them)
    if (r.applicable) {
      statsMap[r.employeeId].applicableCount += 1;
      if (r.attended) {
        statsMap[r.employeeId].attendedCount += 1;
      }
    }
  });

  return Object.values(statsMap)
    .map((s) => ({
      ...s,
      percentage:
        s.applicableCount > 0
          ? Math.round((s.attendedCount / s.applicableCount) * 100)
          : 0,
    }))
    .sort((a, b) => b.percentage - a.percentage);
};

const markAttendance = async (scheduleId, data, userId) => {
  return prisma.trainingAttendance.upsert({
    where: {
      trainingScheduleId_employeeId: {
        trainingScheduleId: scheduleId,
        employeeId: data.employeeId,
      },
    },
    update: {
      applicable: !!data.applicable,
      attended: !!data.attended,
      remarks: data.remarks || null,
      markedById: userId,
      markedAt: new Date(),
    },
    create: {
      trainingScheduleId: scheduleId,
      employeeId: data.employeeId,
      applicable: !!data.applicable,
      attended: !!data.attended,
      remarks: data.remarks || null,
      markedById: userId,
    },
  });
};

module.exports = {
  createTraining,
  getAllTrainings,
  markAttendance, // ADDED
  bulkSaveAttendance,
  getEmployeeTrainingStats,
  getTrainingReport,
};