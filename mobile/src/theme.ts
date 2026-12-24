/** The same colours as the website's globals.css. */
export const colors = {
  white: "#ffffff",
  canvas: "#f3f4f2",
  surface: "#ffffff",
  ink: "#161b1a",
  inkSoft: "#2c3432",
  soft: "#57605d",
  line: "#e2e5e1",
  lineStrong: "#b9c0bb",
  cream: "#fdeaac",
  creamLine: "#ecd593",
  brass: "#f5b51b",
  paid: "#14683c",
  paidTint: "#e3f2e9",
  owed: "#b3261e",
  owedTint: "#fbe9e7",
};

/** White that turns light yellow: the main button, notices and badges. */
export const creamBox = { experimental_backgroundImage: "linear-gradient(135deg, #ffffff, #fdeaac)", backgroundColor: colors.cream, borderWidth: 1, borderColor: colors.creamLine } as const;

export const radius = { small: 8, normal: 12, large: 16 };
