import { Response, NextFunction } from 'express';
import prisma from '../utils/prisma';
import { sendSuccess } from '../utils/helpers';
import { AuthRequest } from '../types';

export const getCallAnalytics = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const statusBreakdown = await prisma.call.groupBy({
        by: ['status'],
        _count: { _all: true }
    });

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const calls = await prisma.call.findMany({
        where: { createdAt: { gte: sevenDaysAgo } },
        select: { createdAt: true, status: true }
    });

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const last7Days: { date: string, total: number, completed: number }[] = [];

    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        d.setDate(d.getDate() - i);
        
        const dayCalls = calls.filter(call => {
            const callDate = new Date(call.createdAt);
            return callDate.getDate() === d.getDate() && 
                   callDate.getMonth() === d.getMonth() && 
                   callDate.getFullYear() === d.getFullYear();
        });

        const completedCount = dayCalls.filter(c => (c as any).status === 'COMPLETED').length;

        last7Days.push({ 
            date: d.toISOString(), 
            total: dayCalls.length,
            completed: completedCount
        });
    }

    return sendSuccess(res, {
        statusBreakdown: statusBreakdown.map(s => ({ status: s.status, count: s._count._all })),
        callsByDay: last7Days
    });
  } catch (error) {
    next(error);
  }
};
