import axios from "axios";
import { getTopNotifications } from "./logic.js";
import { Log, setToken } from "../logging_middleware/logger.js";

const TOKEN = "";
const NOTIF_API = "https://jsonplaceholder.typicode.com/posts";

setToken(TOKEN);

const PLACEMENT_MESSAGES = [
  "Google SWE internship applications open for 2026 batch",
  "TCS NQT registration deadline extended to May 20",
  "Infosys campus placement drive scheduled for May 15",
  "Amazon SDE role — applications close May 18",
  "Microsoft Explore Program open for pre-final year students",
  "Wipro Elite campus placement test on May 12",
  "Deloitte campus recruitment — register before May 14",
  "Cognizant GenC drive — 500 seats available",
  "HCL Tech on-campus hiring for 2026 batch",
  "Accenture ASE hiring — apply now on careers portal",
  "IBM campus placement drive announced for May 25",
  "Capgemini hiring freshers — last date May 16",
  "Oracle India placement test on May 19",
  "Adobe campus hiring — shortlisting begins May 11",
  "Salesforce internship drive for final year students",
  "SAP Labs placement for 2026 passouts announced",
  "Zoho Corporation campus recruitment now open",
  "PhonePe fresher hiring — apply before May 21",
  "ISRO internship program applications now open",
  "Razorpay SDE-1 campus drive — slots filling fast",
];

const RESULT_MESSAGES = [
  "Mid-semester exam results published — check student portal",
  "End-semester results for CS301 are now available",
  "Lab assessment grades updated for all sections",
  "Project evaluation results for Semester 6 declared",
  "Internship assessment marks uploaded to portal",
  "Quiz 3 results for Data Structures & Algorithms released",
  "Semester 4 backlog exam results declared",
  "Research paper peer-review scores published",
  "Final year project marks submitted by faculty",
  "End-term result for Mathematics III released",
  "DBMS practical exam results are out",
  "Operating Systems internal assessment marks uploaded",
  "Semester 2 revaluation results declared",
  "Soft skills assessment results available on portal",
  "Network Security quiz results published",
  "AI & ML project evaluation marks out",
  "Semester 6 CGPA updated on the student dashboard",
  "Competitive programming contest results announced",
  "Semester 3 supplementary exam results released",
  "Technical aptitude test scores uploaded",
  "Communication skills test results are out",
  "Data Science mini-project marks submitted",
  "Elective subject CT1 results published",
  "Cloud Computing lab marks updated",
  "English proficiency test results declared",
  "Semester 5 result correction window now open",
  "Hackathon internal round scores released",
  "Winter semester results finalized and published",
  "Mock placement test results uploaded to portal",
  "Semester 1 arrear exam results now available",
];

const EVENT_MESSAGES = [
  "Tech Fest 2026 registrations open — last date May 12",
  "Farewell ceremony for 2026 batch scheduled on May 20",
  "Smart India Hackathon internal round — register now",
  "Annual sports meet scheduled for May 17",
  "Alumni meet 2026 — register by May 15",
  "Guest lecture on AI Ethics by Dr. Ramesh Sharma — May 9",
  "Cultural night: Expressions 2026 on May 23",
  "Workshop on Full Stack Development — May 10 & 11",
  "National Robotics Championship — team entries open",
  "Blood donation camp on campus — May 13",
  "Entrepreneurship summit registrations now live",
  "Library extended hours during exam season",
  "Inter-department coding contest on May 16",
  "Career counselling session for 3rd year students",
  "Yoga and wellness workshop — May 8 morning",
  "Research symposium for final year projects — May 24",
  "NSS tree plantation drive on May 14",
  "Online quiz competition: TechQuiz 2026",
  "Freshers orientation session — May 7",
  "Photography contest — submit entries by May 11",
  "Seminar on Cyber Security trends — May 18",
  "Dance auditions for cultural team open",
  "Film festival screening in main auditorium — May 21",
  "Environment awareness walk on campus — May 5",
  "Mathematics olympiad preparation session",
  "Guest talk: Women in STEM — May 19",
  "Canteen renovation — temporary meal counters active",
  "Campus WiFi upgrade scheduled for May 6",
  "Annual prize distribution ceremony — May 28",
  "College magazine submissions open until May 10",
  "Coding bootcamp by senior students — free registration",
  "Sports complex open for evening practice from May 7",
  "Debate competition on national science day",
  "Peer mentoring program applications now open",
  "Alumni talk: Life after graduation — May 22",
  "Project expo registration deadline: May 13",
  "IEEE student chapter meeting — May 9",
  "GDSC workshop on Google Cloud — May 15",
  "Mental health awareness session by counsellor",
  "Convocation rehearsal for 2026 batch — May 25",
  "Hostel room allotment portal opens May 8",
  "Anti-ragging pledge drive on campus",
  "Campus cleanup initiative — volunteers needed",
  "Science quiz inter-college competition",
  "Drama club auditions open this week",
  "Placement preparation webinar — resume writing",
  "Cricket tournament quarterfinals — May 16",
  "Shuttle service schedule updated for exam season",
  "Fee payment portal maintenance on May 6 night",
  "Student council elections — nomination forms open",
];

const resolveType = (userId) => {
  if (userId <= 2) return "Placement";
  if (userId <= 5) return "Result";
  return "Event";
};

const resolveMessage = (type, postId) => {
  const map = { Placement: PLACEMENT_MESSAGES, Result: RESULT_MESSAGES, Event: EVENT_MESSAGES };
  const list = map[type];
  return list[(postId - 1) % list.length];
};

const resolveTimestamp = (postId, userId) => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - (postId * 8 + userId * 3));
  return d.toISOString().replace("T", " ").slice(0, 19);
};

const mapPost = (post) => {
  const type = resolveType(post.userId);
  return {
    ID:        `notif-${post.id}`,
    Type:      type,
    Message:   resolveMessage(type, post.id),
    Timestamp: resolveTimestamp(post.id, post.userId),
  };
};

const run = async () => {
  try {
    await Log("backend", "info", "service", "Starting notification fetch");

    const res  = await axios.get(NOTIF_API);
    const data = res.data.map(mapPost);

    await Log("backend", "info", "service", `Fetched ${data.length} notifications`);

    const top10 = getTopNotifications(data, 10);

    await Log("backend", "debug", "utils", `Min-Heap complete — top ${top10.length} selected`);

    console.log("\n──── TOP 10 PRIORITY NOTIFICATIONS ────\n");
    top10.forEach((n, i) => {
      console.log(`#${i + 1}  [${n.Type.padEnd(9)}]  ${n.Message}`);
      console.log(`       ID: ${n.ID}  |  ${n.Timestamp}\n`);
    });
  } catch (err) {
    await Log("backend", "error", "service", `Fetch failed: ${err.message}`);
    console.error("Error:", err.message);
  }
};

run();