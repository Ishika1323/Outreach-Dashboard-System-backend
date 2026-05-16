import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../utils/prisma';
import { sendSuccess, sendError } from '../utils/helpers';
import logger from '../utils/logger';

export const getUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });
    return sendSuccess(res, users);
  } catch (error) {
    logger.error('Get users error:', error);
    next(error);
  }
};

export const createUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password, firstName, lastName, role } = req.body;

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return sendError(res, 'Email already exists', 400);
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { email, password: hashedPassword, firstName, lastName, role },
    });

    const { password: _, ...userWithoutPassword } = user;
    return sendSuccess(res, userWithoutPassword, 'User created successfully', 201);
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { firstName, lastName, role, isActive } = req.body;

    const user = await prisma.user.update({
      where: { id },
      data: { firstName, lastName, role, isActive },
    });

    const { password: _, ...userWithoutPassword } = user;
    return sendSuccess(res, userWithoutPassword, 'User updated successfully');
  } catch (error) {
    next(error);
  }
};
