import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middlewares/authMiddleware';

const prisma = new PrismaClient();

export class ProfessorController {
  async getTurmas(req: AuthRequest, res: Response) {
    const professorId = req.user?.id;

    try {
      const classes = await prisma.class.findMany({
        where: { professor_id: professorId }
      });

      const turmas = classes.map(c => ({
        id: c.id,
        subject: c.subject,
        time: c.schedule_time
      }));

      return res.json(turmas);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao buscar turmas' });
    }
  }

  async getPresencasTurma(req: AuthRequest, res: Response) {
    const classId = req.params.id;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    try {
      const attendances = await prisma.attendance.findMany({
        where: {
          class_id: classId,
          date: today,
          status: 'PRESENTE'
        },
        include: {
          student: true
        }
      });

      const presentes = attendances.map(a => ({
        id: a.student.id,
        name: a.student.name,
        ra: a.student.ra || 'N/A',
        time: a.check_in_time.toISOString().split('T')[1].substring(0, 5)
      }));

      return res.json(presentes);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao buscar presenças da turma' });
    }
  }
}
