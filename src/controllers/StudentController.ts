import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middlewares/authMiddleware';

const prisma = new PrismaClient();

export class StudentController {
  async getAulasHoje(req: AuthRequest, res: Response) {
    const studentId = req.user?.id;

    try {
      const enrollments = await prisma.enrollment.findMany({
        where: { student_id: studentId },
        include: {
          class: {
            include: {
              professor: { select: { name: true } }
            }
          }
        }
      });

      const aulas = enrollments.map(e => ({
        id: e.class.id,
        subject: e.class.subject,
        professor: e.class.professor.name,
        time: e.class.schedule_time,
        latitude: e.class.latitude,
        longitude: e.class.longitude,
        radiusMeters: e.class.radius_meters
      }));

      return res.json(aulas);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao buscar aulas de hoje' });
    }
  }

  async getDashboard(req: AuthRequest, res: Response) {
    const studentId = req.user?.id;

    try {
      const enrollments = await prisma.enrollment.findMany({
        where: { student_id: studentId },
        include: { class: true }
      });

      const stats = await Promise.all(enrollments.map(async (e) => {
        // Lógica simplificada: Total de aulas dadas = 20 (fixo para o MVP, ideal seria contar dias desde o inicio do semestre)
        const totalAulasDadas = 20; 
        
        const presencas = await prisma.attendance.count({
          where: {
            student_id: studentId,
            class_id: e.class.id,
            status: 'PRESENTE'
          }
        });

        const percentage = Math.round((presencas / totalAulasDadas) * 100);
        
        let status = 'Aprovado';
        if (percentage < 75 && percentage >= 60) status = 'Em Risco';
        else if (percentage < 60) status = 'Reprovado';

        return {
          id: e.class.id,
          subject: e.class.subject,
          attendancePercentage: percentage,
          status
        };
      }));

      return res.json(stats);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao buscar dashboard' });
    }
  }

  async getHistorico(req: AuthRequest, res: Response) {
    const studentId = req.user?.id;

    try {
      const attendances = await prisma.attendance.findMany({
        where: { student_id: studentId },
        orderBy: { date: 'desc' },
        include: { class: true },
        take: 50 // Limite para paginação
      });

      const historico = attendances.map(a => ({
        id: a.id,
        subject: a.class.subject,
        date: a.date.toISOString().split('T')[0],
        time: a.check_in_time.toISOString().split('T')[1].substring(0, 5)
      }));

      return res.json(historico);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao buscar histórico' });
    }
  }
}
