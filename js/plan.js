// Jory's plan, Body Tune Up, 24 Nov 2026. Content is fixed: do not add or change exercises, reps or limits.
export const INHALE = 4;
export const EXHALE = 6;

export const PLAN = [
  {
    name: "Pendulum swings", short: "Pendulum", dose: "30 s each way", freq: "About 5 times a day (up to 10, or as many as you want)",
    how: "Lean forward, let the right arm hang loose and swing it in small circles: 30 seconds one direction, 30 seconds the other.",
    keep: "Let the right arm hang loose. Small circles.",
    segs: [
      { kind: "setup", anim: "pendulum", label: "Get into position", say: "Pendulum swings. Lean forward, and let your right arm hang loose." },
      { kind: "timed", anim: "pendulum", label: "Small circles, one direction", seconds: 30, dir: 1, say: "Begin. Small, loose circles in one direction. Thirty seconds." },
      { kind: "timed", anim: "pendulum", label: "Small circles, other direction", seconds: 30, dir: -1, say: "Now switch. Circles the other way. Thirty seconds." },
    ],
  },
  {
    name: "Stick raises", short: "Stick raises", dose: "1 set of 8", freq: "Twice a day",
    how: "Hold a stick or umbrella with both hands; the left arm does most of the lifting. Straighten your back. Never higher than shoulder height. Stop if tired.",
    keep: "Straighten your back. Never higher than shoulder height. Stop if you get tired.",
    segs: [
      { kind: "setup", anim: "stick", label: "Get into position", say: "Stick raises. Hold a stick or an umbrella with both hands. Straighten your back. Your left arm does most of the work. Never lift higher than shoulder height." },
      { kind: "reps", anim: "stick", label: "Lift slowly, then lower", reps: 8, spr: 6, say: "Eight slow reps. Lift with the left arm leading, then lower. Stop if you get tired." },
    ],
  },
  {
    name: "Stick external rotation", short: "Rotation", dose: "8 reps", freq: "Once a day",
    how: "Elbow close to the side (it doesn’t have to touch). Push the stick with the left hand so the right forearm turns outward. Keep it loose. Can also be done lying on the back.",
    keep: "Right elbow close to your side. Keep it loose.",
    segs: [
      { kind: "setup", anim: "rotate", label: "Get into position", say: "Stick external rotation. Hold the stick with your right elbow close to your side. It doesn't have to touch. You can also do this lying on your back." },
      { kind: "reps", anim: "rotate", label: "Push out with the left hand, then back", reps: 8, spr: 6, say: "Eight reps. Push the stick with your left hand, so your right forearm turns outward. Keep it loose." },
    ],
  },
  {
    name: "Wall spider walk", short: "Wall walk", dose: "To just above shoulder height, then stop", freq: "Once or twice a day",
    how: "Walk the fingers up the wall to just a little higher than the shoulder, then stop, even if you could go further. Don’t push.",
    keep: "Stop just above shoulder height, even if you could go higher.",
    segs: [
      { kind: "setup", anim: "wall", label: "Get into position", say: "Wall spider walk. Stand at the wall, and put the fingers of your right hand on it." },
      { kind: "open", anim: "wall", label: "Walk up and down, then stop", say: "Walk your fingers slowly up the wall, to just a little higher than your shoulder. Then stop, even if you could go further. Don't push. Walk back down. Tap Next when you're done." },
    ],
  },
  {
    name: "Ball circles at shoulder height", short: "Ball circles", dose: "15–20 each way", freq: "Once a day or every other day",
    how: "Ball against the wall at shoulder height, not higher. Elbow straight. 15–20 small circles, then the other direction. For shoulder-blade control.",
    keep: "Shoulder height, not higher. Elbow straight.",
    segs: [
      { kind: "setup", anim: "ball", label: "Get into position", say: "Ball circles. Hold a ball against the wall at shoulder height, not higher. Keep your elbow straight. This is for shoulder blade control." },
      { kind: "reps", anim: "ball", label: "Small circles, one direction", reps: 20, minReps: 15, spr: 2, dir: 1, say: "Begin. Fifteen to twenty small circles." },
      { kind: "reps", anim: "ball", label: "Small circles, other direction", reps: 20, minReps: 15, spr: 2, dir: -1, say: "Now the other direction. Fifteen to twenty circles." },
    ],
  },
  {
    name: "Rib breathing", short: "Rib breathing", dose: "A few slow breaths", freq: "Whenever you want",
    how: "Lie on the back, knees bent, hands on the lower ribs. Breathe into the fingertips and wrists so the ribs push outward. Optional: both arms to the ceiling, no higher than shoulder width, for 2 breaths.",
    keep: "Whenever you want.",
    segs: [
      { kind: "setup", anim: "breath", label: "Lie down", say: "Rib breathing. Lie on your back with your knees bent, and put your hands on your lower ribs." },
      { kind: "breath", anim: "breath", label: "Breathe into your ribs", cycles: 9, say: "Breathe into your fingertips and wrists, so your ribs push outward." },
      { kind: "breath", anim: "breathArms", label: "Optional: both arms to the ceiling", cycles: 2, say: "Optional. Take both arms to the ceiling, no higher than shoulder width, for two breaths. Or tap Next to finish." },
    ],
  },
];

export const RULES = [
  "A little pressure is fine.",
  "Nothing above shoulder height until Jory clears it (week 4–5).",
  "First 3 weeks keep the support on; sleep in it for the first 4 weeks.",
  "If the shoulder gets tired, back off and rest.",
  "Coach safety note: sharp pain is not — stop. Sharp new pain, numbness, swelling or fever: contact Jory or a doctor.",
];
export const SAFETY_SAY = "Before we start. A little pressure is fine. Nothing above shoulder height until Jory clears it. First 3 weeks keep the support on; sleep in it for the first 4 weeks. If the shoulder gets tired, back off and rest. Coach safety note: sharp pain is not, so stop. If you get sharp new pain, numbness, swelling or fever, contact Jory or a doctor.";
export const DONE_SAY = "Well done. That's the session finished.";

// Recorded clips (Kristen, ElevenLabs) in /audio/<key>.mp3, one per exercise step.
export const SEG_CLIP = [["p0", "p1", "p2"], ["s0", "s1"], ["r0", "r1"], ["w0", "w1"], ["b0", "b1", "b2"], ["br0", "br1", "br2"]];

// Clip lengths in seconds (measured with ffprobe). Used to time each step around the voice.
export const CLIP_SECS = {"b0": 10.68, "b1": 3.87, "b2": 4.21, "bin": 1.31, "bout": 1.65, "br0": 8.12, "br1": 5.15, "br2": 9.87, "carry": 1.23, "done": 6.11, "in": 0.84, "n1": 0.84, "n10": 0.76, "n15": 4.13, "n2": 0.84, "n20": 0.99, "n3": 0.91, "n4": 0.99, "n5": 0.99, "n6": 0.99, "n7": 0.99, "n8": 1.88, "next": 1.96, "out": 0.91, "p0": 5.56, "p1": 6.03, "p2": 4.21, "r0": 10.68, "r1": 7.63, "s0": 11.08, "s1": 7.71, "safety": 21.71, "ten": 1.57, "w0": 6.35, "w1": 13.87};

// Spoken lines whose recorded clip still matches the on-screen text.
// Changed lines are left unmapped and fall back to the device voice.
export const SAY_CLIP = {
  "1": "n1", "2": "n2", "3": "n3", "4": "n4", "5": "n5", "6": "n6", "7": "n7", "8. Last one.": "n8",
  "10": "n10", "15. Up to 5 more, if it feels comfortable.": "n15", "20": "n20",
  "Breathe in": "bin", "And out": "bout", "In": "in", "Out": "out",
  "Ten seconds.": "ten", "Carry on.": "carry", "Good. Next: ": "next",
};

// Keys whose mp3 no longer matches the new wording (disabled; device voice is used instead).
export const DISABLED_CLIPS = ["safety", "done", "s0", "br0", "br2"];

PLAN.forEach((e, i) => e.segs.forEach((s, j) => {
  const k = SEG_CLIP[i][j];
  if (!DISABLED_CLIPS.includes(k)) SAY_CLIP[s.say] = k;
}));
