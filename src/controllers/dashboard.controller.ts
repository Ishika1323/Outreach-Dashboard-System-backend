import { Response, NextFunction } from 'express';
import prisma from '../utils/prisma';
import { sendSuccess } from '../utils/helpers';
import { AuthRequest } from '../types';

export const getAdminDashboard = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const totalCalls = await prisma.call.count();
    const completedCalls = await prisma.call.count({ where: { status: 'COMPLETED' } });
    const registeredCount = await prisma.contact.count({ where: { status: 'REGISTERED' } });
    const totalContacts = await prisma.contact.count();
    const activeUsers = await prisma.user.count({ where: { isActive: true } });
    const pendingFollowUps = await prisma.call.count({ where: { status: 'FOLLOW_UP' } });
    
    const recentActivity = await prisma.activityLog.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { firstName: true, lastName: true } } }
    });

    const recentCalls = await prisma.call.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
            contact: { select: { id: true, firstName: true, lastName: true, company: true } },
            user: { select: { id: true, firstName: true, lastName: true } }
        }
    });

    const teamPerformance = await prisma.user.findMany({
        where: { role: 'AGENT' },
        select: {
            id: true,
            firstName: true,
            lastName: true,
            _count: {
                select: { calls: true }
            }
        },
        orderBy: {
            calls: {
                _count: 'desc'
            }
        }
    });

    // Map the Prisma count to the expected format
    const formattedTeamPerformance = teamPerformance.map(agent => ({
        id: agent.id,
        firstName: agent.firstName,
        lastName: agent.lastName,
        callCount: agent._count.calls
    }));

    return sendSuccess(res, {
        stats: {
            totalCalls,
            completedCalls,
            activeUsers,
            pendingFollowUps,
            conversionRate: totalContacts > 0 ? Math.round((registeredCount / totalContacts) * 100) : 0
        },
        recentActivity,
        teamPerformance: formattedTeamPerformance,
        recentCalls
    });
  } catch (error) {
    next(error);
  }
};

export const getAgentDashboard = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) return res.status(401).send();
    
    const userId = req.user.userId;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const totalCalls = await prisma.call.count({ where: { userId } });
    const todayCalls = await prisma.call.count({ 
        where: { userId, createdAt: { gte: today } } 
    });
    
    const recentCalls = await prisma.call.findMany({
        where: { userId },
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { contact: { select: { firstName: true, lastName: true } } }
    });

    const followUps = await prisma.call.findMany({
        where: { userId, status: 'FOLLOW_UP' },
        include: { contact: { select: { firstName: true, lastName: true } } },
        orderBy: { followUpAt: 'asc' }
    });

    return sendSuccess(res, {
        stats: {
            totalCalls,
            todayCalls,
            dailyTarget: 50,
            todayCompleted: todayCalls
        },
        recentCalls,
        followUps
    });
  } catch (error) {
    next(error);
  }
};
