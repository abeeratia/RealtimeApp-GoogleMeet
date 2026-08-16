import { Request, Response, NextFunction } from 'express';
import { meetingService } from '../services/MeetingService';
import { ApiResponse } from '@google-meat/shared';

export class MeetingController {
  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const meeting = await meetingService.createMeeting(req.user!.id, req.body);
      const response: ApiResponse<typeof meeting> = {
        success: true,
        data: meeting,
        message: 'Meeting created successfully',
      };
      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const meeting = await meetingService.getMeetingById(req.params.id);
      const response: ApiResponse<typeof meeting> = {
        success: true,
        data: meeting,
        message: 'Meeting retrieved successfully',
      };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  static async getMine(req: Request, res: Response, next: NextFunction) {
    try {
      const meetings = await meetingService.getMyMeetings(req.user!.id);
      const response: ApiResponse<typeof meetings> = {
        success: true,
        data: meetings,
        message: 'Meetings retrieved successfully',
      };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const meeting = await meetingService.updateMeeting(req.user!.id, req.params.id, req.body);
      const response: ApiResponse<typeof meeting> = {
        success: true,
        data: meeting,
        message: 'Meeting updated successfully',
      };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await meetingService.deleteMeeting(req.user!.id, req.params.id);
      const response: ApiResponse<null> = {
        success: true,
        data: null,
        message: 'Meeting deleted successfully',
      };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }
}
