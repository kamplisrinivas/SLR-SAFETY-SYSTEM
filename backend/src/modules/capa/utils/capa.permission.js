const rolePermissions = {

  REPORTER: [
    "CREATE",
    "READ_OWN"
  ],

  DEPARTMENT_MEMBER: [
    "READ_ASSIGNED",
    "UPDATE_PROGRESS",
    "UPLOAD_EVIDENCE"
  ],

  HOD: [
    "READ_DEPARTMENT",
    "APPROVE",
    "REJECT",
    "CLOSE",
    "ESCALATE"
  ],

  SAFETY_AUDITOR: [
    "READ_ALL",
    "VERIFY",
    "REOPEN",
    "COMMENT"
  ],

  SAFETY_ADMIN: [
    "FULL_ACCESS",
    "OVERRIDE",
    "ESCALATE",
    "DELETE",
    "CONFIGURE"
  ],

  MANAGEMENT: [
    "READ_DASHBOARD",
    "READ_REPORTS",
    "READ_ANALYTICS"
  ]
};

// --------------------------------
// CHECK PERMISSION
// --------------------------------
const hasPermission = (
  role,
  permission
) => {

  return (
    rolePermissions[role] || []
  ).includes(permission);
};

module.exports = {
  rolePermissions,
  hasPermission
};