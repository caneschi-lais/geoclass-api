import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { AttendanceController } from '../controllers/AttendanceController';
import { StudentController } from '../controllers/StudentController';
import { ProfessorController } from '../controllers/ProfessorController';
import { CoordinatorController } from '../controllers/CoordinatorController';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();
const authController = new AuthController();
const attendanceController = new AttendanceController();
const studentController = new StudentController();
const professorController = new ProfessorController();
const coordinatorController = new CoordinatorController();

// Rotas Públicas
router.post('/login', authController.login);

// Rotas Privadas (Protegidas por JWT)
router.use(authMiddleware);

// --- Rotas do Aluno ---
router.post('/aluno/presenca', attendanceController.registrarPresenca);
router.get('/aluno/aulas/hoje', studentController.getAulasHoje);
router.get('/aluno/dashboard', studentController.getDashboard);
router.get('/aluno/historico', studentController.getHistorico);

// --- Rotas do Professor ---
router.get('/professor/turmas', professorController.getTurmas);
router.get('/professor/turma/:id/presencas', professorController.getPresencasTurma);

// --- Rotas do Coordenador ---
router.get('/coordenador/analytics', coordinatorController.getAnalytics);

export default router;
