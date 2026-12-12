export type FeedbackTopic = "feature" | "bug";
export type FeedbackDevice = "phone" | "pc";

export type FeedbackRecord = {
  id: string;
  topic: FeedbackTopic;
  name: string;
  message: string;
  page: string;
  section: string;
  heroContext: string;
  device: FeedbackDevice;
  deviceHash: string;
  createdAt: number;
  read: boolean;
};
