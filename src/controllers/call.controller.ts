import { Request, Response, NextFunction } from 'express';
import prisma from '../utils/prisma';
import { sendSuccess, sendError } from '../utils/helpers';
import { AuthRequest } from '../types';

export const getCalls = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const isAdmin = req.user?.role === 'ADMIN';
    const where = isAdmin ? {} : { userId: req.user?.userId };

    const calls = await prisma.call.findMany({
      where,
      include: { 
          contact: true,
          user: { select: { firstName: true, lastName: true } },
          notes: true
      },
      orderBy: { createdAt: 'desc' }
    });
    return sendSuccess(res, calls);
  } catch (error) {
    next(error);
  }
};

export const createCall = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) return sendError(res, 'Unauthorized', 401);
    
    const { contactId, status, duration, note } = req.body;

    const call = await prisma.call.create({
      data: {
        contactId,
        userId: req.user.userId,
        status,
        duration,
        ...(note ? {
            notes: {
                create: {
                    content: note,
                    userId: req.user.userId,
                    contactId: contactId
                }
            }
        } : {})
      },
      include: { notes: true }
    });
    
    return sendSuccess(res, call, 'Call logged successfully', 201);
  } catch (error) {
    next(error);
  }
};

export const updateCallStatus = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status, duration, followUpAt } = req.body;

    const call = await prisma.call.update({
      where: { id },
      data: { status, duration, followUpAt },
    });
    return sendSuccess(res, call, 'Call status updated');
  } catch (error) {
    next(error);
  }
};
