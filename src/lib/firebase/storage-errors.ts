type StorageErrorShape = {
  code?: number | string;
  message?: string;
  errors?: Array<{ reason?: string; message?: string }>;
};

export class StorageBucketNotReadyError extends Error {
  readonly bucketName: string;
  readonly projectId: string;

  constructor(projectId: string, bucketName: string) {
    super(
      `Firebase Storage bucket "${bucketName}" was not found for project "${projectId}". ` +
        'Enable Storage in Firebase Console (Build → Storage → Get started), then set ' +
        'FIREBASE_STORAGE_BUCKET in .env to the bucket name shown there.',
    );
    this.name = 'StorageBucketNotReadyError';
    this.projectId = projectId;
    this.bucketName = bucketName;
  }
}

export function isBucketNotFoundError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const err = error as StorageErrorShape;
  if (err.code === 404) return true;
  if (err.errors?.some((item) => item.reason === 'notFound')) return true;
  const message = typeof err.message === 'string' ? err.message.toLowerCase() : '';
  return message.includes('bucket does not exist') || message.includes('specified bucket does not exist');
}

export function formatStorageError(error: unknown, bucketName: string, projectId: string): string {
  if (error instanceof StorageBucketNotReadyError) return error.message;

  if (isBucketNotFoundError(error)) {
    return (
      `Firebase Storage bucket "${bucketName}" does not exist. ` +
      `Open the Firebase Console for project "${projectId}", go to Build → Storage, click Get started ` +
      'to provision a bucket, then add FIREBASE_STORAGE_BUCKET=<your-bucket-name> to .env and restart the dev server.'
    );
  }

  const message = error instanceof Error ? error.message : String(error);
  if (message.includes('billing account') && message.includes('disabled')) {
    return (
      'Google Cloud billing is not enabled for this Firebase project. ' +
      'Enable billing in Firebase Console → Project settings → Usage and billing, then enable Storage.'
    );
  }

  return message || 'Firebase Storage operation failed.';
}
