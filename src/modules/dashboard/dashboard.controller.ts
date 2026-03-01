import { Request, Response } from 'express';
import asyncHandler from '../../utils/asyncHandler';
import { prisma } from '../../config/db';
import { successResponse, errorResponse } from '../../utils/responseFormatter';

export const getDashboardSummary = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user.id;

    const latestReport = await prisma.resume.findFirst({
        where: { userId, isCurrent: true },
        include: {
            reports: {
                orderBy: { createdAt: 'desc' },
                take: 1
            },
            user: {
                select: { fullName: true, targetRole: true }
            }
        }
    });

    if (!latestReport || latestReport.reports.length === 0) {
        return errorResponse(res, 404, 'No resume analysis found');
    }

    const analysis = latestReport.reports[0];

    successResponse(res, 200, 'Dashboard summary fetched', {
        resumeData: {
            candidateName: latestReport.user.fullName,
            targetRole: latestReport.user.targetRole,
            fileName: latestReport.fileName,
            fileUrl: latestReport.fileUrl,
            uploadedAt: latestReport.uploadedAt,
        },
        analysis: {
            score: analysis.overallScore,
            potentialCategory: analysis.potentialCategory,
            matchRate: analysis.matchRate,
            skillsFound: analysis.skillsFound,
            proficiency: analysis.proficiency,
            appliedFixes: analysis.appliedFixes,
            impactSummary: analysis.impactSummary,
            nextSteps: analysis.nextSteps,
            competencyMap: analysis.competencyMap,
            recruiterTip: analysis.recruiterTip,
        }
    });
});
