import { createUploadthing, type FileRouter } from "uploadthing/next";

const f = createUploadthing();

// FileRouter for your app, can contain multiple FileRoutes
export const ourFileRouter = {
  avatarUploader: f({ image: { maxFileSize: "16MB", maxFileCount: 1 } })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("Avatar upload complete for url:", file.url);
      return { url: file.url };
    }),
  galleryUploader: f({ image: { maxFileSize: "16MB", maxFileCount: 6 } })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("Gallery upload complete for url:", file.url);
      return { url: file.url };
    }),
  attachmentUploader: f({ image: { maxFileSize: "16MB", maxFileCount: 1 }, pdf: { maxFileSize: "16MB", maxFileCount: 1 } })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("Attachment upload complete for url:", file.url);
      return { url: file.url };
    }),
  partnerChatUploader: f({ 
    image: { maxFileSize: "16MB", maxFileCount: 1 }, 
    pdf: { maxFileSize: "32MB", maxFileCount: 1 },
    "application/msword": { maxFileSize: "32MB", maxFileCount: 1 },
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": { maxFileSize: "32MB", maxFileCount: 1 },
  })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("Partner chat file upload complete:", file.url);
      return { url: file.url, name: file.name };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
