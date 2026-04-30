import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middlewares/authMiddleware';

const prisma = new PrismaClient();

export class CoordinatorController {
  async getAnalytics(req: AuthRequest, res: Response) {
    try {
      // Agregações básicas
      const totalStudents = await prisma.user.count({ where: { role: 'ALUNO' } });
      const activeClasses = await prisma.class.count({ where: { active: true } });

      // Lógica simplificada de alunos em risco (Ideal = via Query SQL complexa)
      // Buscando todos os alunos e suas presenças para o mock
      const students = await prisma.user.findMany({
        where: { role: 'ALUNO' },
        include: {
          enrollments: true,
          attendances: { where: { status: 'PRESENTE' } }
        }
      });

      const totalAulasDadasGeral = 20; // Valor fixo para MVP
      const atRisk: Array<{ id: string, name: string, ra: string, attendancePercentage: number }> = [];

      students.forEach(student => {
        if (student.enrollments.length === 0) return;
        
        const presencas = student.attendances.length;
        // Média de presença considerando todas as turmas que o aluno está matriculado
        const totalAulasEsperadas = student.enrollments.length * totalAulasDadasGeral;
        const percentage = Math.round((presencas / totalAulasEsperadas) * 100);

        if (percentage < 75) {
          atRisk.push({
            id: student.id,
            name: student.name,
            ra: student.ra || 'N/A',
            attendancePercentage: percentage
          });
        }
      });

      // Ordenar os alunos mais faltosos primeiro
      atRisk.sort((a, b) => a.attendancePercentage - b.attendancePercentage);

      return res.json({
        analytics: { totalStudents, activeClasses },
        atRisk
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao buscar analytics do coordenador' });
    }
  }
}
