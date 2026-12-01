import { Queue, Worker } from "bullmq";
import { redisConnection, defaultQueueConfig } from "../config/queue.js";
import logger from "../config/logger.js";
import { sendEmail } from "../config/mailer.js";

export const emailQueueName = "email-queue";

export const emailQueue = new Queue(emailQueueName, {
  connection: redisConnection,
  defaultJobOptions: defaultQueueConfig,
});

// * Workers
export const handler = new Worker(
  emailQueueName,
  async (job) => {
    const data = job.data;
    // * Await every send so failures reject the job and trigger BullMQ retries
    await Promise.all(
      data?.map((item) => sendEmail(item.toEmail, item.subject, item.body)),
    );
  },
  { connection: redisConnection },
);

// * Worker listerners

handler.on("completed", (job) => {
  logger.info({ job: job, message: "Job completed" });
  console.log(`the job ${job.id} is completed`);
});

handler.on("failed", (job) => {
  console.log(`the job ${job.id} is failed`);
});
