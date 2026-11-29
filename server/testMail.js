import "dotenv/config";
import { sendMail } from "./services/mailer.js";

console.log("user:", process.env.EMAIL_USER);
console.log("pass length:", process.env.EMAIL_PASS?.length);

sendMail(process.env.EMAIL_USER, "StudyRoom test", "<p>It works!</p>")
  .then(() => console.log("sent"))
  .catch((e) => console.log("failed:", e.message));