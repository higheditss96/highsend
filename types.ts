
export enum BackgroundType {
  NONE = 'none',
  AUDIO = 'audio',
  VIDEO = 'video',
}

export interface BackgroundSettings {
  type: BackgroundType;
  src: string | null;
}

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  url: string; // Blob URL for preview
  expiryTimestamp: number;
}
