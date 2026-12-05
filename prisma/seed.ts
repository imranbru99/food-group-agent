import bcrypt from "bcryptjs";
import { JOB_TYPE } from "../src/lib/constants";
import { prisma } from "../src/lib/db";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";

const posts = [
  {
    slug: "five-marks-before-you-clear",
    title: "Five marks before you clear the table",
    excerpt: "A day in Empty Plate is five yes-or-no marks. The drawing fills a segment or leaves it empty.",
    authorName: "Ada Voss",
    publishedAt: new Date("2026-11-12T12:00:00.000Z"),
    content: `A day on Empty Plate starts after the meal, not before it. You do not build a menu in the app. You look at what was already on the table and answer five questions. Was a vegetable part of the day? Fruit? Grain? Protein? Dairy? Each answer is yes or no.

The drawing is a plate cut into five equal segments. Yes fills the segment. No leaves it empty. The segments stay the same size on purpose. Empty Plate does not weigh food, count bites, or turn the day into a score.

## A fixed order

Clockwise from the top, the segments are vegetable, fruit, grain, protein, and dairy. A stew can mark more than one. Greens and beans in the same pot can be vegetable and protein. Toast beside eggs can be grain and protein. You mark the groups that were there.

When you are ready, queue GROUP_GAP. The job reads the five marks and files the ones that are no, using those exact names. If none are no, it files a single sentence: Every group was marked.`,
  },
  {
    slug: "empty-segment-is-a-mark",
    title: "An empty segment is a mark",
    excerpt: "Marking no names the group. It does not score the day or fill the wedge for you.",
    authorName: "Nia Calder",
    publishedAt: new Date("2026-11-18T12:00:00.000Z"),
    content: `Marking no is the other honest answer. An empty segment is still a mark. Thursday can leave fruit and dairy empty while vegetable, grain, and protein are filled. The filing then lists fruit, dairy. It does not suggest a replacement, rank the day, or scold the cook.

Households use the empty wedge as a memory. The fruit bowl never came out. The milk stayed in the door. Those are observations about one day. They are not a grade, and they are not a plan for the next meal.

## Change a mark, then file again

If you tap the wrong answer, edit the day and queue GROUP_GAP again. The job files the marks that are saved. It does not keep a hidden copy of the answer you meant to choose. The aside is the place for a plain sentence about what was on the table. It is optional, and it is not scored.`,
  },
  {
    slug: "when-every-group-was-marked",
    title: "When every group was marked",
    excerpt: "A full plate files one sentence and the same closing line as a plate with empty segments.",
    authorName: "Ada Voss",
    publishedAt: new Date("2026-11-24T12:00:00.000Z"),
    content: `Some days every segment is filled. Vegetable, fruit, grain, protein, and dairy are all yes. GROUP_GAP does not congratulate you and it does not start a streak. It files the sentence Every group was marked.

The same closing line is attached to a full plate and to a plate with empty segments. This is a food log, not a deficiency test. Discuss it with a clinician. That line is the boundary of the product. The filing is something you can print or download and take into a conversation. Empty Plate does not interpret the marks.

## The desk switch

gapEnabled is the switch on the settings page. While it is on, you can queue GROUP_GAP and run the jobs. While it is off, a new job refuses to file and tells you the flag is false. Days already filed stay readable. Turning the flag off does not erase Thursday.`,
  },
  {
    slug: "the-page-you-can-take-with-you",
    title: "The page you can take with you",
    excerpt: "Print the filing or download a CSV. The words stay plain so a conversation can start from the day itself.",
    authorName: "Leo Park",
    publishedAt: new Date("2026-12-01T12:00:00.000Z"),
    content: `The filing page is meant to leave the house. Print it, or download the CSV of your days. A household account receives its own rows. Staff and admins who hold the export permission receive every row on the table.

The CSV repeats the five answers, the filed line, and the clinician line. It does not add a column for a score, because the plate does not have one.

## Who can touch the desk

Staff can read days, correct a mark, and run the queue. Staff cannot delete a user, and staff cannot edit roles. Those two actions stay with an admin, including in the server action that would otherwise save a role. The STAFF role cannot be given users.delete or roles.write.

Bring the page as a log. Say what was on the table. Let the clinician lead the conversation. Empty Plate will not turn a no into advice.`,
  },
];

async function main() {
  await prisma.notification.deleteMany();
  await prisma.job.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.dayMark.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.user.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.permission.deleteMany();

  await prisma.permission.createMany({
    data: PERMISSIONS.map((permission) => ({ ...permission })),
  });
  const permissionRows = await prisma.permission.findMany();
  const byKey = new Map(permissionRows.map((row) => [row.key, row.id]));

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Owns the clay table, including gapEnabled, user deletion, and role permissions.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "Reads every day, runs GROUP_GAP, and cannot delete users or edit roles.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Marks their own days and downloads their own CSV.",
    },
  });

  const allKeys = PERMISSIONS.map((permission) => permission.key);
  const staffKeys = allKeys.filter((key) => !STAFF_EXCLUDED.includes(key));
  async function grant(roleId: string, keys: string[]) {
    await prisma.rolePermission.createMany({
      data: keys.map((key) => ({ roleId, permissionId: byKey.get(key)! })),
    });
  }
  await grant(adminRole.id, allKeys);
  await grant(staffRole.id, staffKeys);
  await grant(userRole.id, [...USER_PERMISSIONS]);

  const password = {
    admin: await bcrypt.hash("Admin12345!", 10),
    staff: await bcrypt.hash("Staff12345!", 10),
    user: await bcrypt.hash("User12345!", 10),
  };

  const ada = await prisma.user.create({
    data: {
      name: "Ada Voss",
      email: "admin@emptyplate.test",
      passwordHash: password.admin,
      phone: "555-0101",
      address: "1 Kiln Yard",
      tableNote: "Keeps gapEnabled and the role list for the clay table.",
      roleId: adminRole.id,
    },
  });
  await prisma.user.create({
    data: {
      name: "Leo Park",
      email: "staff@emptyplate.test",
      passwordHash: password.staff,
      phone: "555-0144",
      address: "8 Hopper Lane",
      tableNote: "Reads filings for the household desk. Cannot delete users or edit roles.",
      roleId: staffRole.id,
    },
  });
  const nia = await prisma.user.create({
    data: {
      name: "Nia Calder",
      email: "user@emptyplate.test",
      passwordHash: password.user,
      phone: "555-0172",
      address: "14 Kiln Street, Apt 2",
      tableNote: "Marks her own plate after supper.",
      roleId: userRole.id,
    },
  });

  const thursday = await prisma.dayMark.create({
    data: {
      userId: nia.id,
      label: "Thursday clay plate",
      markedOn: new Date("2026-12-03T12:00:00.000Z"),
      vegetable: true,
      fruit: false,
      grain: true,
      protein: true,
      dairy: false,
      aside: "Stew with greens, rice, and beans were on the table. The fruit bowl stayed in the kitchen. Milk and cheese stayed in the door.",
      status: "queued",
    },
  });
  const friday = await prisma.dayMark.create({
    data: {
      userId: nia.id,
      label: "Friday full plate",
      markedOn: new Date("2026-12-04T12:00:00.000Z"),
      vegetable: true,
      fruit: true,
      grain: true,
      protein: true,
      dairy: true,
      aside: "Greens, an apple, toast, eggs, and milk were all on the table.",
      status: "queued",
    },
  });

  await prisma.job.createMany({
    data: [thursday, friday].map((day) => ({
      type: JOB_TYPE,
      payload: JSON.stringify({ dayId: day.id }),
      status: "pending",
      runAt: new Date("2026-12-05T12:00:00.000Z"),
      dayMarkId: day.id,
      createdById: nia.id,
    })),
  });

  await prisma.blogPost.createMany({
    data: posts.map((post) => ({ ...post, published: true })),
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Rowan Hale",
        role: "Weekday cook",
        quote: "I used to argue with myself about what supper included. Now I mark the five groups and the empty segments are just empty.",
        sortOrder: 1,
      },
      {
        name: "Priya Sen",
        role: "Parent",
        quote: "One day was full. Another left two segments open. We take the filing to the clinic and talk about the day, not a score.",
        sortOrder: 2,
      },
      {
        name: "Chris Adeyemi",
        role: "Household desk",
        quote: "I can read the plates for the people I support. I cannot delete their accounts or rewrite who holds a role.",
        sortOrder: 3,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Solo plate",
        price: "$0",
        period: "month",
        description: "One person, five marks a day, and a CSV of your own days.",
        features: "Yes or no on five groups\nGROUP_GAP filing\nYour own CSV\nJournal and a print page",
        highlighted: false,
        sortOrder: 1,
      },
      {
        name: "Household desk",
        price: "$12",
        period: "month",
        description: "Staff can read every plate on the table. No card is charged on this site.",
        features: "Shared day list\nQueue and run GROUP_GAP\nNotices when a gap is filed\nAsk the desk to open a seat",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Clinic copy",
        price: "$0",
        period: "visit",
        description: "Print the filing and take it with you. Empty Plate does not book the visit.",
        features: "Printable filing\nThe clinician line on every filing\nNo checkout\nYou choose what to share",
        highlighted: false,
        sortOrder: 3,
      },
    ],
  });

  await prisma.mediaAsset.create({
    data: {
      name: "Five-segment plate",
      path: "/plate.svg",
      mime: "image/svg+xml",
      note: "Terracotta rim with sage, wheat, and clay segments. This row names a drawing already on the site. It is not an upload.",
    },
  });

  const settings = [
    ["companyName", "Empty Plate"],
    ["supportEmail", "desk@emptyplate.test"],
    ["tableName", "Clay table"],
    ["gapEnabled", "true"],
  ] as const;
  await prisma.setting.createMany({ data: settings.map(([key, value]) => ({ key, value })) });

  await prisma.contactMessage.create({
    data: {
      name: "Helena Brooks",
      email: "helena@brookstable.test",
      subject: "What does a no mean?",
      message:
        "If I mark fruit as no, does the filing just say fruit? I want a log I can show my clinician, and I want to be sure an empty segment stays an empty segment.",
      userId: null,
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: ada.id,
      action: "seed",
      entity: "Setting",
      detail: "Seeded the clay table. gapEnabled=true. Thursday is missing fruit and dairy. Friday marks every group yes.",
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
