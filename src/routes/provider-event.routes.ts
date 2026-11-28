import { Router } from "express";
import { receiveProviderEvent } from "@/controllers/provider-event.controller.js";

export const providerEventRoutes = Router();
providerEventRoutes.post("/", receiveProviderEvent);
