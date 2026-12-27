import {
	DeleteObjectsCommand,
	GetObjectCommand,
	ListObjectsV2Command,
	PutObjectCommand,
	S3Client,
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import type { StoredObject } from '#lib/server/storage-sweep.js'
import {
	AWS_ACCESS_KEY_ID,
	AWS_ENDPOINT_URL_S3,
	AWS_REGION,
	AWS_SECRET_ACCESS_KEY,
	S3_BUCKET,
} from '$app/env/private'

const DOWNLOAD_TTL_SECONDS = 5 * 60
const DELETE_BATCH_SIZE = 1000

let client: S3Client | null = null

function useS3(): S3Client {
	if (client) return client
	const accessKeyId = AWS_ACCESS_KEY_ID
	const secretAccessKey = AWS_SECRET_ACCESS_KEY
	if (!(accessKeyId && secretAccessKey)) {
		throw new Error('S3 credentials are not configured')
	}
	client = new S3Client({
		region: AWS_REGION,
		endpoint: AWS_ENDPOINT_URL_S3,
		forcePathStyle: true,
		credentials: { accessKeyId, secretAccessKey },
	})
	return client
}

function bucket(): string {
	const name = S3_BUCKET
	if (!name) throw new Error('S3_BUCKET is not configured')
	return name
}

export async function putObject(
	key: string,
	body: Buffer,
	contentType: string,
): Promise<void> {
	await useS3().send(
		new PutObjectCommand({
			Bucket: bucket(),
			Key: key,
			Body: body,
			ContentType: contentType,
		}),
	)
}

export async function deleteObjects(keys: string[]): Promise<void> {
	for (let i = 0; i < keys.length; i += DELETE_BATCH_SIZE) {
		await useS3().send(
			new DeleteObjectsCommand({
				Bucket: bucket(),
				Delete: {
					Objects: keys.slice(i, i + DELETE_BATCH_SIZE).map((Key) => ({ Key })),
				},
			}),
		)
	}
}

/** Best-effort cleanup; failed deletes are left for the storage sweep. */
export async function deleteObjectsQuietly(keys: string[]): Promise<void> {
	try {
		await deleteObjects(keys)
	} catch (error) {
		// biome-ignore lint/suspicious/noConsole: cleanup failures belong in server logs
		console.warn('[storage] failed to delete objects', error)
	}
}

export async function presignDownload(key: string): Promise<string> {
	return getSignedUrl(
		useS3(),
		new GetObjectCommand({ Bucket: bucket(), Key: key }),
		{ expiresIn: DOWNLOAD_TTL_SECONDS },
	)
}

export async function listObjects(): Promise<StoredObject[]> {
	const objects: StoredObject[] = []
	let token: string | undefined
	do {
		const page = await useS3().send(
			new ListObjectsV2Command({
				Bucket: bucket(),
				ContinuationToken: token,
			}),
		)
		for (const item of page.Contents ?? []) {
			if (item.Key && item.LastModified) {
				objects.push({ key: item.Key, uploadedAt: item.LastModified })
			}
		}
		token = page.IsTruncated ? page.NextContinuationToken : undefined
	} while (token)
	return objects
}
