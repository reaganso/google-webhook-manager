import logger from '../utils/logger';
import axios from 'axios';

import AWS from 'aws-sdk';

import { secureStorageGet, secureStorageSet } from '../utils/secure-storage';

interface S3ConfigParams {}

const s3Config = async (
  body: S3ConfigParams,
  userId: string,
  accountId: string
): Promise<boolean> => {
  try {
    await secureStorageSet(`${accountId}-s3`, body);
    return true;
  } catch (err) {
    logger.error((err as Error).message);
    return false;
  }
};

// should bucket be by board? should store each board Id and then delete on uninstall
const uploadToS3 = async (
  assetUrl: string,
  userId: string,
  accountId: string,
  updateId: string,
  boardId: string,
  assetName: string
): Promise<boolean> => {
  try {
    const getS3Config = await secureStorageGet(`${accountId}-s3`);

    if (!getS3Config) {
      throw new Error('No S3 config found');
    }

    // Upload to S3 logic here
    const s3Config = JSON.parse(getS3Config as string);
    const s3 = new AWS.S3({
      accessKeyId: s3Config.accessKey,
      secretAccessKey: s3Config.secretKey,
      region: s3Config.region,
    });

    const response = await axios({
      method: 'get',
      url: assetUrl,
      responseType: 'stream',
    });

    const params = {
      Bucket: s3Config.bucketName,
      Key: `${boardId}/${updateId}/${assetName}`,
      Body: response.data,
    };

    await s3.upload(params).promise();

    return true;
  } catch (err) {
    logger.error((err as Error).message);
    return false;
  }
};

// delete the file from s3 empty the folder first or else it will not delete

const deleteFromS3 = async (
  userId: string,
  accountId: string,
  boardId: string,
  updateId: string
): Promise<boolean> => {
  try {
    const getS3Config = await secureStorageGet(`${accountId}-s3`);

    if (!getS3Config) {
      throw new Error('No S3 config found');
    }

    const s3Config = JSON.parse(getS3Config as string);

    const s3 = new AWS.S3({
      accessKeyId: s3Config.accessKey,
      secretAccessKey: s3Config.secretKey,
      region: s3Config.region,
    });

    const listParams = {
      Bucket: s3Config.bucketName,
      Prefix: `${boardId}/${updateId}/`,
    };

    const listedObjects = await s3.listObjectsV2(listParams).promise();

    if (!listedObjects.Contents || listedObjects.Contents.length === 0) {
    } else {
      const deleteParams = {
        Bucket: s3Config.bucketName,
        Delete: {
          Objects: listedObjects.Contents.filter(
            ({ Key }) => Key !== undefined
          ).map(({ Key }) => ({ Key: Key as string })),
          Quiet: true,
        },
      };

      const deletionResults = await s3.deleteObjects(deleteParams).promise();
    }

    return true;
  } catch (err) {
    logger.error(`Error in deleteFromS3: ${err.message}`);
    return false;
  }
};

const getS3Config = async (accountId: string): Promise<boolean> => {
  try {
    const s3Config = await secureStorageGet(`${accountId}-s3`);

    return s3Config ? true : false;
  } catch (err) {
    logger.error((err as Error).message);
    return false;
  }
};

export { s3Config, uploadToS3, deleteFromS3, getS3Config };
