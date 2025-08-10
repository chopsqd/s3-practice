import type { Request, Response } from "express";
import { StorageService } from "../services";

export class StorageController {
  private readonly storageService = new StorageService();

  public async upload(req: Request, res: Response) {
    try {
      const file = req.file;

      if (!file) {
        return res.status(400).json({ message: "No file provided" });
      }

      const uploadedFile = await this.storageService.upload(file);

      return res.status(200).json(uploadedFile);
    } catch (error) {
      return res.status(500).json({ message: "Failed to upload file" });
    }
  }

  public async getAll(req: Request, res: Response) {
    try {
      const files = await this.storageService.getAll();

      return res.status(200).json(files);
    } catch (error) {
      return res.status(500).json({ message: "Failed to retrieve files" });
    }
  }

  public async delete(req: Request, res: Response) {
    try {
      const { key } = req.body;

      if (!key) {
        return res.status(400).json({ message: "No key provided" });
      }

      await this.storageService.delete(key);

      return res.status(200).json({ message: "File deleted successfully" });
    } catch (error) {
      return res.status(500).json({ message: "Failed to delete file" });
    }
  }

  public async download(req: Request, res: Response) {
    try {
      const { key } = req.params;

      if (!key) {
        return res.status(400).json({ message: "No key provided" });
      }

      const file = await this.storageService.download(key);

      res.setHeader("Content-Type", file.ContentType ?? "application/octet-stream");
      res.setHeader("Content-Length", file.ContentLength?.toString() ?? "");
      res.setHeader("Content-Disposition", `attachment; filename=${key}`);

      return (file.Body as NodeJS.ReadableStream).pipe(res);
    } catch (error) {
      return res.status(500).json({ message: "Failed to download file" });
    }
  }

  public async enableVersioning(req: Request, res: Response) {
    try {
      await this.storageService.enableVersioning();

      return res.status(200).json({ message: "Versioning enabled successfully" });
    } catch (error) {
      return res.status(500).json({ message: "Failed to enable versioning" });
    }
  }

  public async getVersionsByKey(req: Request, res: Response) {
    try {
      const { key } = req.body;

      if (!key) {
        return res.status(400).json({ message: "No key provided" });
      }

      const versions = await this.storageService.getVersionsByKey(key as string);

      return res.status(200).json(versions);
    } catch (error) {
      return res.status(500).json({ message: "Failed to get versions" });
    }
  }

  public async restoreVersion(req: Request, res: Response) {
    try {
      const { key, versionId } = req.body;

      if (!key || !versionId) {
        return res.status(400).json({ message: "No key or versionId provided" });
      }

      await this.storageService.restoreVersion(key, versionId);

      return res.status(200).json({ message: "Version restored successfully" });
    } catch (error) {
      return res.status(500).json({ message: "Failed to restore version" });
    }
  }
}