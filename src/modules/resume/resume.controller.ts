import { Request, Response } from 'express';
import asyncHandler from '../../utils/asyncHandler';
import { prisma } from '../../config/db';
import { uploadToCloudinary } from '../../config/cloudinary';
import { extractTextFromPDF, processResumeAnalysis } from './gemini.processor';
import { successResponse, errorResponse } from '../../utils/responseFormatter';

export const uploadResume = asyncHandler(async (req: Request, res: Response) => {
    if (!req.file) {
        return errorResponse(res, 400, 'Please upload a file');
    }

    const userId = req.user.id;
    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
        return errorResponse(res, 404, 'User not found');
    }

    const fileUrl = await uploadToCloudinary(req.file.buffer, 'applywizz_resumes');
    const resumeText = await extractTextFromPDF(req.file.buffer);
    const aiAnalysis = await processResumeAnalysis(resumeText, user.targetRole);

    await prisma.resume.updateMany({
        where: { userId, isCurrent: true },
        data: { isCurrent: false },
    });

    const resume = await prisma.resume.create({
        data: {
            userId,
            fileName: req.file.originalname,
            fileUrl,
            isCurrent: true,
        }
    });

    const report = await prisma.analysisReport.create({
        data: {
            resumeId: resume.id,
            userId: userId,
            overallScore: aiAnalysis.score,
            potentialCategory: aiAnalysis.potential,
            matchRate: aiAnalysis.matchRate,
            skillsFound: aiAnalysis.skillsFound,
            proficiency: aiAnalysis.proficiency,
            appliedFixes: aiAnalysis.fixes,
            impactSummary: aiAnalysis.impactSummary,
            nextSteps: aiAnalysis.nextSteps,
            competencyMap: aiAnalysis.competencyMap,
            recruiterTip: aiAnalysis.recruiterTip,
        }
    });

    successResponse(res, 201, 'Resume uploaded and analyzed successfully', {
        resumeData: {
            id: resume.id,
            fileName: resume.fileName,
            fileUrl: resume.fileUrl,
            uploadedAt: resume.uploadedAt,
        },
        analysis: aiAnalysis
    });
});
