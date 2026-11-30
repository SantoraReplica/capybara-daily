// Jory's plan, Body Tune Up, 24 Nov 2026. Content is fixed: do not add or change exercises, reps or limits.
export const INHALE = 4;
export const EXHALE = 6;

export const PLAN = [
  {
    name: "Pendulum swings", short: "Pendulum", dose: "30 s each way", freq: "As often as you like, about 5 times a day",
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
    how: "Hold a stick or umbrella with both hands; the left arm does most of the lifting. Never higher than shoulder height. Stop if tired.",
    keep: "Never higher than shoulder height. Stop if you get tired.",
    segs: [
      { kind: "setup", anim: "stick", label: "Get into position", say: "Stick raises. Hold a stick or an umbrella with both hands. Your left arm does most of the work. Never lift higher than shoulder height." },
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
    name: "Wall spider walk", short: "Wall walk", dose: "A few slow walks", freq: "Daily",
    how: "Walk the fingers up the wall to just a little higher than the shoulder, then stop, even if you could go further. Don’t push.",
    keep: "Stop just above shoulder height, even if you could go higher.",
    segs: [
      { kind: "setup", anim: "wall", label: "Get into position", say: "Wall spider walk. Stand at the wall, and put the fingers of your right hand on it." },
      { kind: "open", anim: "wall", label: "A few slow walks, up and down", say: "Walk your fingers slowly up the wall, to just a little higher than your shoulder. Then stop, even if you could go further. Don't push. Walk back down. Tap Next when you're done." },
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
    name: "Rib breathing", short: "Rib breathing", dose: "About 2 min", freq: "Daily cool-down; counts as breathwork",
    how: "Lie on the back, knees bent, hands on the lower ribs. Breathe into the fingertips and wrists so the ribs push outward. Optional: arms toward the ceiling, no higher than shoulder height, for 2 breaths.",
    keep: "This counts as today’s breathwork.",
    segs: [
      { kind: "setup", anim: "breath", label: "Lie down", say: "Rib breathing, to cool down. Lie on your back with your knees bent, and put your hands on your lower ribs." },
      { kind: "breath", anim: "breath", label: "Breathe into your ribs", cycles: 9, say: "Breathe into your fingertips and wrists, so your ribs push outward." },
      { kind: "breath", anim: "breathArms", label: "Optional: arms toward the ceiling", cycles: 2, say: "Optional. Raise your arms toward the ceiling, no higher than shoulder height, for two breaths. Or tap Next to finish." },
    ],
  },
];

export const RULES = [
  "A little pressure is fine. Sharp pain is not: stop.",
  "Nothing above shoulder height until Jory clears it (week 4–5).",
  "Keep the support on otherwise, and sleep in it until week 4.",
  "Sharp new pain, numbness, swelling or fever: contact Jory or a doctor.",
];
export const SAFETY_SAY = "Before we start. A little pressure is fine. Sharp pain is not, so stop. Nothing above shoulder height until Jory clears it. Keep your support on otherwise, and sleep in it until week four. If you get sharp new pain, numbness, swelling or fever, contact Jory or a doctor.";
export const DONE_SAY = "Well done. That's the session finished. The rib breathing counts as today's breathwork.";

// Recorded clips (Kristen, ElevenLabs) in /audio/<key>.mp3, one per exercise step.
export const SEG_CLIP = [["p0", "p1", "p2"], ["s0", "s1"], ["r0", "r1"], ["w0", "w1"], ["b0", "b1", "b2"], ["br0", "br1", "br2"]];

// Clip lengths in seconds (measured with ffprobe). Used to time each step around the voice.
export const CLIP_SECS = {"b0": 10.68, "b1": 3.87, "b2": 4.21, "bin": 1.31, "bout": 1.65, "br0": 8.12, "br1": 5.15, "br2": 9.87, "carry": 1.23, "done": 6.11, "in": 0.84, "n1": 0.84, "n10": 0.76, "n15": 4.13, "n2": 0.84, "n20": 0.99, "n3": 0.91, "n4": 0.99, "n5": 0.99, "n6": 0.99, "n7": 0.99, "n8": 1.88, "next": 1.96, "out": 0.91, "p0": 5.56, "p1": 6.03, "p2": 4.21, "r0": 10.68, "r1": 7.63, "s0": 11.08, "s1": 7.71, "safety": 21.71, "ten": 1.57, "w0": 6.35, "w1": 13.87};

// Every spoken line maps to a clip. Lines without a clip fall back to the device voice.
export const SAY_CLIP = {
  [SAFETY_SAY]: "safety", [DONE_SAY]: "done",
  "1": "n1", "2": "n2", "3": "n3", "4": "n4", "5": "n5", "6": "n6", "7": "n7", "8. Last one.": "n8",
  "10": "n10", "15. Up to 5 more, if it feels comfortable.": "n15", "20": "n20",
  "Breathe in": "bin", "And out": "bout", "In": "in", "Out": "out",
  "Ten seconds.": "ten", "Carry on.": "carry", "Good. Next: ": "next",
};
PLAN.forEach((e, i) => e.segs.forEach((s, j) => { SAY_CLIP[s.say] = SEG_CLIP[i][j]; }));
