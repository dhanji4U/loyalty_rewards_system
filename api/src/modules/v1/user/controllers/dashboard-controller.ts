import { Request, Response } from "express";
import { decryption } from "@middleware/header-middleware.js";
import { DashboardModel } from "../models/dashboard-model.js";

export const getCounts = async (req: Request, res: Response) => {
    const request: any = await decryption(req);

    return DashboardModel.getCounts(request, res);
};

export const getSettings = async (req: Request, res: Response) => {
    const request: any = await decryption(req);

    return DashboardModel.getSettings(request, res);
};

export const editSettings = async (req: Request, res: Response) => {
    const request: any = await decryption(req);

    return DashboardModel.editSettings(request, res);
};