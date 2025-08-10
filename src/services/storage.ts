import { extname } from "path";
import { randomBytes } from "crypto";
import * as dotenv from "dotenv";
import {
  PutObjectCommand,
  ListObjectsV2Command,
  S3Client,
  DeleteObjectCommand,
  PutBucketVersioningCommand,
  GetObjectCommand, ListObjectVersionsCommand, CopyObjectCommand
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { Logger } from "../common/utils";

export class StorageService {
  private readonly logger = Logger.child({ label: StorageService.name });
  private readonly client: S3Client;
  private readonly bucket: string;

  public constructor() {
    dotenv.config();
    this.client = new S3Client({
      endpoint: process.env["S3_ENDPOINT"],
      credentials: {
        accessKeyId: process.env["S3_ACCESS_KEY_ID"]!,
        secretAccessKey: process.env["S3_SECRET_ACCESS_KEY"]!
      },
      region: process.env["S3_REGION"],
      forcePathStyle: true
    });

    this.bucket = process.env["S3_BUCKET_NAME"]!;
  }

  public async getAll() {
    try {
      const command = new ListObjectsV2Command({
        Bucket: this.bucket
      });

      return await this.client.send(command);
    } catch (error) {
      this.logger.error("Failed to retrieve files list from S3", error);
      throw error;
    }
  }

  public async upload(file: Express.Multer.File) {
    try {
      const extension = extname(file.originalname);
      const fileName = randomBytes(16).toString("hex") + extension;

      const metadata = {
        originalFilename: file.originalname,
        userId: "123456789"
      };

      const command = new PutObjectCommand({
        Bucket: this.bucket,
        Key: fileName,
        Body: file.buffer,
        ContentType: file.mimetype,
        Metadata: metadata
      });

      await this.client.send(command);

      const getObjectCommand = new GetObjectCommand({
        Bucket: this.bucket,
        Key: fileName
      });

      const url = await getSignedUrl(this.client, getObjectCommand, {
        expiresIn: 60
      });

      return { fileName, url };
    } catch (error) {
      this.logger.error("Failed to uploaded file to S3", error);
      throw error;
    }
  }

  public async delete(key: string) {
    try {
      const command = new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key
      });

      return await this.client.send(command);
    } catch (error) {
      this.logger.error("Failed to delete file from S3", error);
      throw error;
    }
  }

  public async download(key: string) {
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucket,
        Key: key
      });

      return await this.client.send(command);
    } catch (error) {
      this.logger.error("Failed to download file from S3", error);
      throw error;
    }
  }

  public async enableVersioning() {
    try {
      const command = new PutBucketVersioningCommand({
        Bucket: this.bucket,
        VersioningConfiguration: {
          Status: "Enabled"
        }
      });

      return await this.client.send(command);
    } catch (error) {
      this.logger.error("Failed to enable versioning in bucket", error);
      throw error;
    }
  }

  public async getVersionsByKey(key: string) {
    try {
      const command = new ListObjectVersionsCommand({
        Bucket: this.bucket,
        Prefix: key
      });

      const response = await this.client.send(command);

      return response.Versions?.filter(v => v.Key === key);
    } catch (error) {
      this.logger.error("Failed to get versions list", error);
      throw error;
    }
  }

  public async restoreVersion(key: string, versionId: string) {
    try {
      const command = new CopyObjectCommand({
        Bucket: this.bucket,
        Key: key,
        CopySource: `${this.bucket}/${key}?versionId=${versionId}`
      });

      await this.client.send(command);
    } catch (error) {
      this.logger.error("Failed to restore file version", error);
      throw error;
    }
  }
}