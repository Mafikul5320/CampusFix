import { apiRequest } from "@/lib/api";

interface UploadImagesResult {
  urls: string[];
}

export const uploadClientService = {
  async uploadImages(files: File[]): Promise<string[]> {
    if (files.length === 0) return [];

    const formData = new FormData();
    files.forEach((file) => {
      formData.append("images", file);
    });

    const res = await apiRequest<UploadImagesResult>(
      "/api/v1/upload",
      {
        method: "POST",
        body: formData,
      },
      "Failed to upload image(s)"
    );

    return res.data?.urls ?? [];
  },
};
