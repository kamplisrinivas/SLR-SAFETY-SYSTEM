require('dotenv').config();

require('./modules/capa/escalation.cron');

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const prisma = require('./config/db');
const path = require('path');

const authRoutes = require('./modules/auth/auth.routes');
const nearMissRoutes = require('./modules/nearMiss/nearMiss.routes');
const auditRoutes = require('./modules/audit/audit.routes');
const capaRoutes = require('./modules/capa/capa.routes');
const findingRoutes = require('./modules/finding/finding.routes');
const analyticsRoutes = require('./modules/analytics/analytics.routes');
const auditFindingRoutes = require('./modules/auditFinding/auditFinding.routes');
const departmentRoutes = require('./modules/department/department.routes');
const locationRoutes = require("./modules/location/location.routes");
const trainingRoutes =require("./modules/training/training.routes");
const sectionRoutes = require('./modules/section/section.routes');
const auditInspectionRoutes = require('./modules/auditInspection/auditInspection.routes');
const employeeRoutes = require("./modules/employees/employee.routes");
const activityLogRoutes = require("./modules/activity-log/activity-log.routes");
const setUserFromToken = require("./middleware/auth.setUser.middleware");
const trainingMaster = require("./modules/trainingMaster/trainingMaster.routes")
const divisionRoutes =
require("./modules/division/divisionRoutes");

const horizontalDeploymentRoutes = require(
  "./modules/horizontalDeployment/horizontalDeployment.routes"
);


const app = express();

app.disable('etag');   // ✅ stops Express from returning 304 based on ETags

app.use(
  cors({
    origin: [
      "http://localhost:5174",
      "http://192.168.1.19:5174",
      "http://localhost:8081",
      "http://192.168.1.19:8081",
    ],
    credentials: true,
  })
);

app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
  })
);

app.use(morgan('dev'));
app.use(express.json());
app.use(setUserFromToken);

app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  next();
});

app.get('/', async (req, res) => {

    res.json({
        success: true,
        message: 'SLR Safety Backend Running'
    });

});

app.use('/api/auth', authRoutes);
app.use('/api/near-miss', nearMissRoutes);
app.use('/api/audits', auditRoutes);
app.use('/api/capa', capaRoutes);
app.use('/api/findings', findingRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/audit-findings', auditFindingRoutes);
app.use('/api/departments', require('./modules/department/department.routes'));
app.use("/api/training-master", require("./modules/trainingMaster/trainingMaster.routes"));
app.use('/api/locations', locationRoutes);
app.use("/api/training", trainingRoutes);
app.use('/api/sections', sectionRoutes);
app.use('/api/audit-inspection', auditInspectionRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/activity-logs", activityLogRoutes);
app.use(setUserFromToken);

app.use(
"/api/divisions",
divisionRoutes
);

app.use(
  "/uploads",
  express.static(path.join(__dirname, "../uploads"), {
    setHeaders: (res) => {
      res.setHeader(
        "Cross-Origin-Resource-Policy",
        "cross-origin"
      );
      res.setHeader(
        "Access-Control-Allow-Origin",
        "*"
      );
    },
  })
);

app.use(
  "/api/notifications",
  require("./modules/notification/notification.routes")
);

app.use(
  "/api/horizontal-deployment",
  horizontalDeploymentRoutes
);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});