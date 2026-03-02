export interface BusinessCard {
  id: string;
  name: string;
  title: string;
  company: string;
  phone: string;
  email: string;
  website: string;
  address: string;
  otherInfo: string;
  tags: string[];
  originalImage: Blob;
  croppedImage: Blob;
  createdAt: Date;
  updatedAt: Date;
}
