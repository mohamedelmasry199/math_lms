import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import studentsRouter from "./students";
import gradesRouter from "./grades";
import lessonsRouter from "./lessons";
import plansRouter from "./plans";
import subscriptionsRouter from "./subscriptions";
import paymentsRouter from "./payments";
import attendanceRouter from "./attendance";
import examsRouter from "./exams";
import homeworkRouter from "./homework";
import leadsRouter from "./leads";
import featureFlagsRouter from "./feature_flags";
import announcementsRouter from "./announcements";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/users", usersRouter);
router.use("/students", studentsRouter);
router.use("/grades", gradesRouter);
router.use("/lessons", lessonsRouter);
router.use("/plans", plansRouter);
router.use("/subscriptions", subscriptionsRouter);
router.use("/payments", paymentsRouter);
router.use("/attendance", attendanceRouter);
router.use("/exams", examsRouter);
router.use("/exam-results", examsRouter);
router.use("/homework", homeworkRouter);
router.use("/leads", leadsRouter);
router.use("/feature-flags", featureFlagsRouter);
router.use("/announcements", announcementsRouter);
router.use("/dashboard", dashboardRouter);

export default router;
