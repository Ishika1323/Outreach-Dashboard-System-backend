import { Request, Response, NextFunction } from 'express';
import prisma from '../utils/prisma';
import { sendSuccess, sendError } from '../utils/helpers';
import { AuthRequest } from '../types';
import * as XLSX from 'xlsx';
import fs from 'fs';

export const getContacts = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const isAdmin = req.user?.role === 'ADMIN';
    const where = isAdmin ? {} : { assignedToId: req.user?.userId };

    const contacts = await prisma.contact.findMany({
      where,
      include: { assignedTo: { select: { firstName: true, lastName: true } } },
      orderBy: { createdAt: 'desc' }
    });
    return sendSuccess(res, contacts);
  } catch (error) {
    next(error);
  }
};

export const createContact = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const contact = await prisma.contact.create({
      data: req.body,
    });
    return sendSuccess(res, contact, 'Contact created', 201);
  } catch (error) {
    next(error);
  }
};

export const updateContact = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status, school, ...otherData } = req.body;
    
    const contact = await prisma.contact.update({
      where: { id },
      data: { status, school, ...otherData },
    });

    if (status && req.user) {
        await prisma.activityLog.create({
            data: {
                userId: req.user.userId,
                action: 'STATUS_UPDATE',
                entity: 'Contact',
                entityId: id,
                description: `Updated status of ${contact.firstName} to ${status}`
            }
        });
    }

    return sendSuccess(res, contact, 'Contact updated');
  } catch (error) {
    next(error);
  }
};

export const deleteContact = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        await prisma.contact.delete({ where: { id }});
        return sendSuccess(res, null, 'Contact deleted');
    } catch (error) {
        next(error);
    }
}

export const uploadContacts = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        if (!req.file) {
            return sendError(res, 'No file uploaded', 400);
        }

        const { agentId } = req.body;
        if (!agentId) {
            return sendError(res, 'Agent ID is required', 400);
        }

        const workbook = XLSX.readFile(req.file.path);
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const rawData: any[] = XLSX.utils.sheet_to_json(worksheet);

        const contactsData = rawData.map((row: any) => ({
            firstName: String(row.FirstName || row['First Name'] || row.firstName || 'Lead'),
            lastName: String(row.LastName || row['Last Name'] || row.lastName || ''),
            email: row.Email || row.email || null,
            phone: String(row.Phone || row['Phone Number'] || row.phone || ''),
            company: row.Company || row.company || null,
            school: row.School || row.school || row['School Name'] || null,
            assignedToId: agentId,
            tags: row.Tags ? row.Tags.split(',').map((t: string) => t.trim()) : [],
        }));

        await prisma.contact.createMany({
            data: contactsData,
            skipDuplicates: true,
        });

        // Clean up file
        fs.unlinkSync(req.file.path);

        return sendSuccess(res, { count: contactsData.length }, `Successfully uploaded ${contactsData.length} contacts`);
    } catch (error) {
        if (req.file) fs.unlinkSync(req.file.path);
        next(error);
    }
};
